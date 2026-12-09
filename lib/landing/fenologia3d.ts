import type { MarcaMes } from "@/lib/landing/tira";

/**
 * Modelo fenológico del árbol 3D de la portada.
 *
 * No inventa fechas: parte de la misma tira de 12 meses que el sobre (poda,
 * flor y cosecha, que vienen de la base) y de ahí calcula, para cualquier día
 * del año, cuánta flor, hoja y fruto tiene el árbol. Es lógica pura, sin
 * Three.js, para poder probarla.
 *
 * Todo se mide en «días desde el inicio de la floración» (t), que es el reloj
 * del árbol: la flor abre en t≈0, la hoja sale después, el fruto cuaja al
 * caer el pétalo. Así el mismo modelo sirve para una especie que florezca en
 * otro mes.
 */

export const INICIO_MES = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334] as const;
export const DIAS_ANIO = 365;

/** Latitud de referencia para el sol: zona central de Chile. */
export const LATITUD = -34.4;

export type VentanasFenologia = {
  /** Día del año (0–364) en que empieza a abrir la flor. */
  florInicio: number;
  florDias: number;
  cosechaInicio: number;
  cosechaFin: number;
  /** Día central de la poda de invierno. */
  podaCentro: number;
};

/** Suavizado 0→1 entre `a` y `b` (Hermite). */
export function suave(a: number, b: number, x: number): number {
  if (a === b) return x < a ? 0 : 1;
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
}

/** Días transcurridos desde `ref` hasta `dia`, dando la vuelta al año. */
export function tras(dia: number, ref: number): number {
  return (((dia - ref) % DIAS_ANIO) + DIAS_ANIO) % DIAS_ANIO;
}

/** Primer mes y largo de la racha de meses marcados (con vuelta de año). */
function racha(meses: MarcaMes[], clave: keyof MarcaMes): { inicio: number; largo: number } | null {
  const marcados = meses.map((m) => m[clave]);
  if (!marcados.some(Boolean)) return null;
  if (marcados.every(Boolean)) return { inicio: 0, largo: 12 };
  const inicio = marcados.findIndex((v, i) => v && !marcados[(i + 11) % 12]);
  let largo = 0;
  while (largo < 12 && marcados[(inicio + largo) % 12]) largo++;
  return { inicio, largo };
}

/**
 * Ventanas del año a partir de la tira. Si a la especie le falta un dato se
 * usa el del duraznero en la zona central, que es el árbol de la portada.
 */
export function ventanasDe(meses: MarcaMes[]): VentanasFenologia {
  const flor = racha(meses, "flor") ?? { inicio: 8, largo: 1 };
  const cosecha = racha(meses, "cosecha") ?? { inicio: 11, largo: 3 };
  const poda = racha(meses, "poda") ?? { inicio: 5, largo: 2 };
  const cosechaInicio = (INICIO_MES[cosecha.inicio] + 8) % DIAS_ANIO;
  return {
    florInicio: INICIO_MES[flor.inicio],
    florDias: flor.largo * 30 - 6,
    cosechaInicio,
    cosechaFin: (cosechaInicio + cosecha.largo * 30 - 16) % DIAS_ANIO,
    // La poda se hace hacia el final de su ventana, con el árbol en pleno reposo.
    podaCentro: (INICIO_MES[poda.inicio] + poda.largo * 15 + 10) % DIAS_ANIO,
  };
}

/** Hitos del año en el reloj del árbol (días desde que abre la flor). */
export type Hitos = {
  /** Largo de la floración. */
  B: number;
  tOtono: number;
  tCaida: number;
  tCosecha0: number;
  tCosecha1: number;
  tPoda: number;
};

export function hitosDe(v: VentanasFenologia): Hitos {
  const tCosecha0 = tras(v.cosechaInicio, v.florInicio);
  let tCosecha1 = tras(v.cosechaFin, v.florInicio);
  if (tCosecha1 <= tCosecha0) tCosecha1 = tCosecha0 + 30;
  return {
    B: v.florDias,
    // Mediados de abril: la hoja empieza a amarillear; un mes después cae.
    tOtono: tras(100, v.florInicio),
    tCaida: tras(128, v.florInicio),
    tCosecha0,
    tCosecha1,
    tPoda: tras(v.podaCentro, v.florInicio),
  };
}

/** Estado general del árbol en un día. Cada valor va de 0 a 1. */
export type EstadoArbol = {
  /** Días desde el inicio de la floración. */
  t: number;
  /** Yema hinchada, antes de abrir. */
  yema: number;
  /** Flor abierta y todavía en la rama. */
  flor: number;
  /** Hoja desplegada (sin contar la caída, que es hoja por hoja). */
  hoja: number;
  /** Viraje de la hoja a amarillo y ocre. */
  otono: number;
  /** Fruto cuajado. */
  cuaja: number;
  /** Raleo: los frutos sobrantes ya se sacaron. */
  raleo: number;
  /** Tamaño del fruto. */
  tamano: number;
  /** Color de madurez del fruto. */
  color: number;
  /** Largo de las ramillas que se podan: 0 recién cortadas, 1 completas. */
  ramilla: number;
  /** Ramilla nueva, todavía verde. */
  tierna: number;
  /** Pétalos y hojas en el suelo. */
  petalosSuelo: number;
  hojasSuelo: number;
};

export function estadoArbol(dia: number, v: VentanasFenologia, h: Hitos = hitosDe(v)): EstadoArbol {
  const t = tras(dia, v.florInicio);
  // El año del árbol tiene dos mitades: crecimiento (flor, hoja, fruto) y
  // cierre (otoño, caída, poda). `crece` evita que un tramo pise al otro.
  const crece = t < 200;
  const { B } = h;

  const abre = crece ? suave(-2, 12, t) : 0;
  const caePetalo = crece ? suave(B - 8, B + 12, t) : 1;
  const hinchada = crece ? (t < 14 ? 1 : 0) : suave(DIAS_ANIO - 30, DIAS_ANIO - 5, t);

  return {
    t,
    yema: hinchada * (1 - abre),
    flor: abre * (1 - caePetalo),
    hoja: crece ? suave(12, 60, t) : 1,
    otono: crece ? 0 : suave(h.tOtono, h.tOtono + 40, t),
    cuaja: suave(B - 4, B + 14, t),
    raleo: suave(B + 34, B + 48, t),
    tamano: 0.12 + 0.88 * suave(B, h.tCosecha0 + 10, t),
    color: suave(h.tCosecha0 - 30, h.tCosecha0 + 12, t),
    ramilla: crece ? suave(18, 120, t) : 1 - suave(h.tPoda - 6, h.tPoda + 6, t),
    tierna: crece ? 1 - suave(90, 190, t) : 0,
    petalosSuelo: crece ? suave(B - 8, B + 10, t) * (1 - suave(B + 30, B + 60, t)) : 0,
    hojasSuelo: crece ? 0 : suave(h.tCaida + 5, h.tCaida + 34, t) * (1 - suave(h.tCaida + 45, h.tCaida + 75, t)),
  };
}

/** Cuánto ha caído una hoja (0 en la rama, 1 caída); `azar` escalona la caída. */
export function caidaDeHoja(t: number, h: Hitos, azar: number): number {
  if (t < 200) return 0;
  const inicio = h.tCaida + azar * 20;
  return suave(inicio, inicio + 14, t);
}

/** Si un fruto sigue en el árbol; la cosecha se reparte por toda su ventana. */
export function frutoEnArbol(t: number, h: Hitos, azar: number): number {
  const corte = h.tCosecha0 + azar * (h.tCosecha1 - h.tCosecha0);
  return 1 - suave(corte - 2, corte + 2, t);
}

export type Sol = {
  /** Altura sobre el horizonte, en grados. */
  elevacion: number;
  /** Vector hacia el sol: x al este, y arriba, z al norte. */
  direccion: [number, number, number];
};

const RAD = Math.PI / 180;

/**
 * Posición del sol a media mañana (10:30 solar) para un día del año.
 * Declinación por la fórmula de Cooper. En el hemisferio sur el sol pasa por
 * el norte: alto en diciembre (sombras cortas) y bajo en junio (largas).
 */
export function solDe(dia: number, latitud = LATITUD, horaSolar = 10.5): Sol {
  const decl = -23.44 * Math.cos((2 * Math.PI * (dia + 11)) / DIAS_ANIO) * RAD;
  const lat = latitud * RAD;
  const H = (horaSolar - 12) * 15 * RAD;
  const sinAlt = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(H);
  const alt = Math.asin(sinAlt);
  const este = -Math.cos(decl) * Math.sin(H);
  const norte = Math.sin(decl) * Math.cos(lat) - Math.cos(decl) * Math.sin(lat) * Math.cos(H);
  return { elevacion: alt / RAD, direccion: [este, sinAlt, norte] };
}

/** Qué tan verde está el pasto: verde con las lluvias de invierno, seco en verano. */
export function verdorPasto(dia: number): number {
  const onda = 0.5 + 0.5 * Math.cos((2 * Math.PI * (dia - 200)) / DIAS_ANIO);
  return suave(0.25, 0.75, onda);
}

/** Semana del año (1–52) para el contador de la portada. */
export function semanaDe(dia: number): number {
  return Math.min(52, Math.floor(tras(dia, 0) / 7) + 1);
}

export function estacionDe(mes: number): "Verano" | "Otoño" | "Invierno" | "Primavera" {
  if (mes === 11 || mes <= 1) return "Verano";
  if (mes <= 4) return "Otoño";
  if (mes <= 7) return "Invierno";
  return "Primavera";
}

/** Día del año (0–364) de una fecha. */
export function diaDelAnio(fecha: Date): number {
  return Math.min(DIAS_ANIO - 1, INICIO_MES[fecha.getMonth()] + fecha.getDate() - 1);
}

/**
 * Intensidad de riego (0–1) a partir del texto del calendario: «Cada 3-4
 * días» riega más seguido que «Cada 10-14 días»; «Mínimo» o «Suspender», casi nada.
 */
export function intensidadRiego(texto: string | null | undefined): number {
  if (!texto) return 0.1;
  const dias = /cada\s+(\d+)/i.exec(texto);
  if (dias) return Math.min(1, Math.max(0.2, 1.15 - Number(dias[1]) / 12));
  if (/reducir/i.test(texto)) return 0.45;
  return 0.1;
}
