import { DIAS_ANIO, tras, type VentanasFenologia } from "@/lib/landing/fenologia3d";

/**
 * El recorrido filmado de la portada: seis paradas del año del frutal y un
 * clip entre cada parada y la siguiente (el último vuelve a la primera).
 *
 * El video no decide las fechas. Cada parada se ancla a un día del año que
 * sale de las ventanas de la base (poda, flor, cosecha), y el scroll, que ya
 * es un día, se traduce a «qué clip y en qué punto».
 */

export const PARADAS = ["poda", "yema", "flor", "cuaja", "cosecha", "otono"] as const;
export type Parada = (typeof PARADAS)[number];

/** Día 128 (principios de mayo): cae la hoja. El mismo hito que usa `hitosDe`. */
const DIA_CAIDA_HOJA = 128;

/**
 * Días desde la poda en que ocurre cada parada, en orden creciente.
 * La poda es el cero: es donde empieza y termina la cinta.
 */
export function anclasDe(v: VentanasFenologia): number[] {
  const desdePoda = (dia: number) => tras(((dia % DIAS_ANIO) + DIAS_ANIO) % DIAS_ANIO, v.podaCentro);
  const plenaFlor = v.florInicio + v.florDias / 2;
  const cosechaMedia = v.cosechaInicio + tras(v.cosechaFin, v.cosechaInicio) / 2;
  const crudas = [
    0,
    desdePoda(v.florInicio - 22), // yema hinchada, tres semanas antes de abrir
    desdePoda(plenaFlor),
    desdePoda(plenaFlor + 45), // fruto cuajado, momento del raleo
    desdePoda(cosechaMedia),
    desdePoda(DIA_CAIDA_HOJA),
  ];
  // Una especie con fechas raras no puede desordenar la cinta: cada parada
  // queda al menos diez días después de la anterior y antes del cierre.
  const anclas: number[] = [];
  crudas.forEach((d, i) => {
    const minimo = i === 0 ? 0 : anclas[i - 1] + 10;
    const maximo = DIAS_ANIO - 10 * (crudas.length - i);
    anclas.push(Math.min(maximo, Math.max(minimo, d)));
  });
  return anclas;
}

export type PuntoVideo = {
  /** Índice del clip, 0–5: va de la parada `clip` a la siguiente. */
  clip: number;
  /** Avance dentro del clip, 0–1. */
  t: number;
};

/** Día del año (puede pasar de 365: el recorrido dura un año entero) → punto de la cinta. */
export function puntoDeVideo(dia: number, v: VentanasFenologia, anclas = anclasDe(v)): PuntoVideo {
  const d = tras(((dia % DIAS_ANIO) + DIAS_ANIO) % DIAS_ANIO, v.podaCentro);
  let clip = anclas.length - 1;
  for (let i = 0; i < anclas.length - 1; i++) {
    if (d < anclas[i + 1]) {
      clip = i;
      break;
    }
  }
  const desde = anclas[clip];
  const hasta = clip === anclas.length - 1 ? DIAS_ANIO : anclas[clip + 1];
  return { clip, t: Math.min(1, Math.max(0, (d - desde) / (hasta - desde))) };
}

/**
 * Ritmo de cada clip. La cinta no reparte el cambio de estación de forma
 * pareja: en el clip de la cosecha al otoño la hoja amarillea en el primer
 * segundo, cuando en el calendario faltan tres meses. Cada curva dice a qué
 * punto del clip corresponde cada punto del tramo de fechas: pares
 * [avance en fechas, avance en el clip], de 0 a 1 y en orden.
 *
 * Es propio de estos archivos: al regenerar un clip hay que revisar su curva.
 */
export const RITMO: Record<number, [number, number][]> = {
  // Cosecha → otoño: verde y con fruta hasta fines de marzo; el amarillo llega en abril.
  4: [
    [0.72, 0.1],
    [0.9, 0.55],
  ],
};

/** Avance en fechas (0–1) → avance dentro del clip (0–1), según su curva. */
export function ritmoDe(clip: number, t: number): number {
  const puntos: [number, number][] = [[0, 0], ...(RITMO[clip] ?? []), [1, 1]];
  for (let i = 1; i < puntos.length; i++) {
    const [x0, y0] = puntos[i - 1];
    const [x1, y1] = puntos[i];
    if (t <= x1) return y0 + ((t - x0) / (x1 - x0)) * (y1 - y0);
  }
  return 1;
}
