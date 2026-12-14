import { hoyLocal, type Ahora, type DiaPronostico, type HoraClima, type Pronostico } from "./alertas";

/**
 * Conversión del pronóstico de MET Norway (Locationforecast 2.0) al formato de
 * la app. Es puro, sin red: el fetch vive en `pronostico.ts`.
 *
 * Qué trae MET Norway para Chile y qué no:
 *  - Sí: temperatura, sensación térmica, humedad, viento, nubosidad, lluvia en
 *    mm e índice UV de cielo despejado. Por hora los primeros ~2,5 días y cada
 *    6 horas hasta el día 9.
 *  - No: probabilidad de lluvia (solo la publica para los países nórdicos),
 *    evapotranspiración ni salida y puesta del sol. La probabilidad queda en
 *    `null` y la app decide con los mm; la ET₀ se estima con Hargreaves y el
 *    sol se calcula con la fórmula astronómica.
 */

export interface RespuestaMet {
  properties?: {
    timeseries?: {
      time: string;
      data: {
        instant?: { details?: Record<string, number | undefined> };
        next_1_hours?: Periodo;
        next_6_hours?: Periodo;
        next_12_hours?: Periodo;
      };
    }[];
  };
}
interface Periodo {
  summary?: { symbol_code?: string };
  details?: Record<string, number | undefined>;
}

const TZ = "America/Santiago";
const DIAS = 7;
const RAD = Math.PI / 180;

const partesLocales = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

/** Fecha y hora de Chile de un instante: `{ fecha: "AAAA-MM-DD", hora: "HH", minuto: "mm" }`. */
export function enChile(instante: Date): { fecha: string; hora: string; minuto: string } {
  const p = Object.fromEntries(partesLocales.formatToParts(instante).map((x) => [x.type, x.value]));
  return { fecha: `${p.year}-${p.month}-${p.day}`, hora: p.hour, minuto: p.minute };
}

/**
 * Símbolo de MET Norway → código WMO, que es lo que entiende `condiciones.ts`.
 * El símbolo trae sufijo de día o noche («clearsky_day») y variantes con
 * tormenta («rainshowersandthunder_day»).
 */
const SIMBOLO: [RegExp, number][] = [
  [/thunder/, 95],
  [/^heavysnowshowers/, 86],
  [/^(light)?snowshowers/, 85],
  [/^heavysnow/, 75],
  [/^lightsnow/, 71],
  [/^snow/, 73],
  // Aguanieve (lluvia y nieve mezcladas): no es lluvia helada, que es la que
  // se congela al tocar el suelo.
  [/^heavysleetshowers/, 84],
  [/^(light)?sleetshowers/, 83],
  [/^heavysleet/, 69],
  [/^(light)?sleet/, 68],
  [/^heavyrainshowers/, 82],
  [/^lightrainshowers/, 80],
  [/^rainshowers/, 81],
  [/^heavyrain/, 65],
  [/^lightrain/, 61],
  [/^rain/, 63],
  [/^fog/, 45],
  [/^cloudy/, 3],
  [/^partlycloudy/, 2],
  [/^fair/, 1],
  [/^clearsky/, 0],
];

export function codigoWmo(simbolo: string | null | undefined): number | null {
  if (!simbolo) return null;
  for (const [patron, codigo] of SIMBOLO) if (patron.test(simbolo)) return codigo;
  return null;
}

/** Qué tan «malo» es un código, para elegir el que resume un día con lluvia. */
const gravedad = (codigo: number | null) => (codigo == null ? -1 : codigo === 45 ? 3.5 : codigo);

const diaDelAno = (fecha: string) => {
  const [a, m, d] = fecha.split("-").map(Number);
  return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(a, 0, 0)) / 86_400_000);
};

/**
 * ET₀ en mm/día con Hargreaves-Samani (FAO-56, ec. 52): la alternativa
 * aceptada cuando no hay radiación, humedad ni viento medidos. Usa la amplitud
 * térmica del día y la radiación que llega al tope de la atmósfera, que solo
 * depende de la latitud y la fecha.
 */
export function et0Hargreaves(tmin: number, tmax: number, lat: number, fecha: string): number {
  const j = diaDelAno(fecha);
  const phi = lat * RAD;
  const dr = 1 + 0.033 * Math.cos((2 * Math.PI * j) / 365);
  const delta = 0.409 * Math.sin((2 * Math.PI * j) / 365 - 1.39);
  const ws = Math.acos(Math.max(-1, Math.min(1, -Math.tan(phi) * Math.tan(delta))));
  const ra = ((24 * 60) / Math.PI) * 0.082 * dr * (ws * Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.sin(ws));
  const et0 = 0.0023 * ((tmax + tmin) / 2 + 17.8) * Math.sqrt(Math.max(0, tmax - tmin)) * ra * 0.408;
  return Math.round(Math.max(0, et0) * 10) / 10;
}

/**
 * Salida y puesta del sol (`AAAA-MM-DDTHH:mm`, hora de Chile) para una fecha
 * local. Fórmula astronómica estándar, con error de un par de minutos: sobra
 * para decir cuánta luz tiene el día. `null` donde el sol no sale o no se pone.
 */
export function solDelDia(lat: number, lng: number, fecha: string): { amanecer: string; atardecer: string } | null {
  const n = diaDelAno(fecha);
  const b = (2 * Math.PI * (n - 81)) / 364;
  const ecuacionDelTiempo = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const delta = 23.44 * RAD * Math.sin((2 * Math.PI * (284 + n)) / 365);
  const phi = lat * RAD;
  const cosOmega = (Math.sin(-0.833 * RAD) - Math.sin(phi) * Math.sin(delta)) / (Math.cos(phi) * Math.cos(delta));
  if (cosOmega < -1 || cosOmega > 1) return null;
  const omega = Math.acos(cosOmega) / RAD;
  const mediodiaUtc = 720 - 4 * lng - ecuacionDelTiempo;
  const [a, m, d] = fecha.split("-").map(Number);
  const local = (minutosUtc: number) => {
    const p = enChile(new Date(Date.UTC(a, m - 1, d, 0, Math.round(minutosUtc))));
    return `${fecha}T${p.hora}:${p.minuto}`;
  };
  return { amanecer: local(mediodiaUtc - 4 * omega), atardecer: local(mediodiaUtc + 4 * omega) };
}

const kmh = (ms: number | undefined) => (typeof ms === "number" ? Math.round(ms * 3.6 * 10) / 10 : null);
const redondo = (n: number) => Math.round(n * 10) / 10;

export function pronosticoDesdeMet(json: RespuestaMet, lat: number, lng: number, ahora: Date = new Date()): Pronostico | null {
  const serie = (json.properties?.timeseries ?? []).filter((e) => typeof e.data?.instant?.details?.air_temperature === "number");
  if (!serie.length) return null;

  interface Acumulado {
    temps: number[];
    mm: number;
    viento: number | null;
    uv: number | null;
    primeraHora: number;
    ultimaHora: number;
    codigos: { hora: number; codigo: number | null }[];
  }
  const porDia = new Map<string, Acumulado>();
  const hoy = hoyLocal(ahora);
  const acumulado = (fecha: string, hora: number): Acumulado => {
    let a = porDia.get(fecha);
    if (!a) porDia.set(fecha, (a = { temps: [], mm: 0, viento: null, uv: null, primeraHora: hora, ultimaHora: hora, codigos: [] }));
    return a;
  };

  for (const e of serie) {
    const cuando = new Date(e.time);
    const { fecha, hora } = enChile(cuando);
    if (fecha < hoy) continue;
    const d = e.data.instant!.details!;
    // Por hora mientras exista; después, el tramo de 6 horas.
    const periodo = e.data.next_1_hours ?? e.data.next_6_hours;
    const dia = acumulado(fecha, Number(hora));
    dia.temps.push(d.air_temperature!);
    const mm = periodo?.details?.precipitation_amount ?? 0;
    if (e.data.next_1_hours || !e.data.next_6_hours) {
      dia.mm += mm;
    } else {
      // Tramo de 6 horas. Si cruza la medianoche de Chile (el de las 21:00
      // llega hasta las 03:00), su lluvia se reparte entre los dos días en
      // proporción a las horas que cae en cada uno: MET Norway no dice en qué
      // hora llovió, y cargarla entera al día en que empieza la corría de
      // fecha. Sus extremos de temperatura solo se usan si el tramo cabe
      // entero en el día: no se sabe de qué lado de la medianoche ocurrieron.
      const fechas = Array.from({ length: 6 }, (_, k) => enChile(new Date(cuando.getTime() + k * 3_600_000)).fecha);
      for (const f of fechas) if (mm > 0 && f >= hoy) acumulado(f, 0).mm += mm / 6;
      if (fechas.every((f) => f === fecha)) {
        const { air_temperature_max: mx, air_temperature_min: mn } = e.data.next_6_hours.details ?? {};
        if (typeof mx === "number") dia.temps.push(mx);
        if (typeof mn === "number") dia.temps.push(mn);
      }
    }
    const v = kmh(d.wind_speed);
    if (v != null) dia.viento = Math.max(dia.viento ?? 0, v);
    // El UV máximo solo se conoce si hay datos por hora cerca del mediodía:
    // en el tramo de 6 horas las lecturas caen de noche o temprano y darían 0.
    const uv = d.ultraviolet_index_clear_sky;
    const h = Number(hora);
    if (typeof uv === "number" && e.data.next_1_hours && h >= 11 && h <= 16) dia.uv = Math.max(dia.uv ?? 0, uv);
    dia.ultimaHora = Number(hora);
    dia.codigos.push({ hora: Number(hora), codigo: codigoWmo(periodo?.summary?.symbol_code ?? e.data.next_12_hours?.summary?.symbol_code) });
  }

  const dias: DiaPronostico[] = [...porDia.entries()].filter(([, a]) => a.temps.length > 0).slice(0, DIAS).map(([fecha, a]) => {
    const max = redondo(Math.max(...a.temps));
    const min = redondo(Math.min(...a.temps));
    const mmLluvia = redondo(a.mm);
    // El día se resume con el tiempo del mediodía; si llueve, con lo peor del día.
    const conCodigo = a.codigos.filter((c) => c.codigo != null);
    const delMediodia = [...conCodigo].sort((x, y) => Math.abs(x.hora - 13) - Math.abs(y.hora - 13))[0]?.codigo ?? null;
    const peor = conCodigo.reduce<number | null>((p, c) => (gravedad(c.codigo) > gravedad(p) ? c.codigo : p), null);
    // Hoy solo queda lo que falta del día: si ya pasó la mañana, la amplitud
    // térmica está cortada y la ET₀ saldría baja. Mejor sin dato que con uno malo.
    const diaCompleto = a.primeraHora <= 9 && a.ultimaHora >= 15;
    const sol = solDelDia(lat, lng, fecha);
    return {
      fecha,
      max,
      min,
      probLluvia: null,
      codigo: mmLluvia >= 1 ? peor : delMediodia,
      mmLluvia,
      et0: diaCompleto ? et0Hargreaves(min, max, lat, fecha) : null,
      viento: a.viento,
      uv: a.uv == null ? null : redondo(a.uv),
      amanecer: sol?.amanecer ?? null,
      atardecer: sol?.atardecer ?? null,
    };
  });
  if (!dias.length) return null;

  // «Ahora» es la última entrada que ya empezó (o la primera, si todas son futuras).
  const vigente = [...serie].reverse().find((e) => new Date(e.time).getTime() <= ahora.getTime()) ?? serie[0];
  const dv = vigente.data.instant!.details!;
  const actual: Ahora = {
    temp: dv.air_temperature!,
    sensacion: dv.apparent_air_temperature ?? null,
    humedad: typeof dv.relative_humidity === "number" ? Math.round(dv.relative_humidity) : null,
    viento: kmh(dv.wind_speed),
    lluvia: vigente.data.next_1_hours?.details?.precipitation_amount ?? null,
    codigo: codigoWmo((vigente.data.next_1_hours ?? vigente.data.next_6_hours)?.summary?.symbol_code),
  };

  const horas: HoraClima[] = serie
    .filter((e) => e.data.next_1_hours && new Date(e.time).getTime() >= ahora.getTime() - 3_600_000)
    .slice(0, 24)
    .map((e) => {
      const { fecha, hora } = enChile(new Date(e.time));
      return {
        hora: `${fecha}T${hora}`,
        temp: e.data.instant!.details!.air_temperature!,
        probLluvia: null,
        mmLluvia: e.data.next_1_hours!.details?.precipitation_amount ?? 0,
        codigo: codigoWmo(e.data.next_1_hours!.summary?.symbol_code),
      };
    });

  return { dias, lugar: `${lat},${lng}`, actual, horas };
}
