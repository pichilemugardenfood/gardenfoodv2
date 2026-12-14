import type { TipoTarea } from "@/types";

/**
 * Bitácora de actividades: qué pasó con cada tarea de la agenda.
 *
 * Los cuatro resultados los decide la base (`v_bitacora_actividades`), para
 * que la persona y el administrador vean lo mismo:
 *  - hecha: la agendó y la hizo.
 *  - no_hecha: la agendó, el día ya pasó y no la marcó como hecha.
 *  - por_hacer: la agendó para hoy o más adelante.
 *  - no_agendada: la agenda se la sugirió ese mes y no la agendó.
 */
export const RESULTADOS = ["hecha", "no_hecha", "por_hacer", "no_agendada"] as const;
export type Resultado = (typeof RESULTADOS)[number];

export interface Actividad {
  /** Primer día del mes, AAAA-MM-01. */
  mes: string;
  /** Día agendado; null en las que no se agendaron. */
  fecha: string | null;
  origenId: string | null;
  especie: string | null;
  tipo: TipoTarea;
  texto: string;
  /** Salió de una sugerencia de la agenda (si no, la escribió la persona). */
  sugerida: boolean;
  resultado: Resultado;
}

export interface ResumenBitacora {
  hechas: number;
  noHechas: number;
  porHacer: number;
  noAgendadas: number;
  /** De lo agendado que ya venció, cuánto se hizo (0 a 100). null si aún no vence nada. */
  cumplimiento: number | null;
}

export function resumir(actividades: Pick<Actividad, "resultado">[]): ResumenBitacora {
  const cuenta = (r: Resultado) => actividades.filter((a) => a.resultado === r).length;
  const hechas = cuenta("hecha");
  const noHechas = cuenta("no_hecha");
  const vencidas = hechas + noHechas;
  return {
    hechas,
    noHechas,
    porHacer: cuenta("por_hacer"),
    noAgendadas: cuenta("no_agendada"),
    cumplimiento: vencidas ? Math.round((hechas / vencidas) * 100) : null,
  };
}

/** Las de un resultado, en orden: por día y, sin día, por especie. */
export function deResultado<T extends Pick<Actividad, "resultado" | "fecha" | "especie">>(actividades: T[], resultado: Resultado): T[] {
  return actividades
    .filter((a) => a.resultado === resultado)
    .sort((a, b) => (a.fecha ?? "").localeCompare(b.fecha ?? "") || (a.especie ?? "").localeCompare(b.especie ?? ""));
}

/** `AAAA-MM-01` del mes de una fecha `AAAA-MM-DD` o de un `AAAA-MM`. */
export const primerDia = (fecha: string) => `${fecha.slice(0, 7)}-01`;

/** Suma meses a un `AAAA-MM`. */
export function sumarMeses(mes: string, n: number): string {
  const [a, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

const aFecha = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d));
};
const aISO = (d: Date) => d.toISOString().slice(0, 10);

export const esLunes = (hoy: string) => aFecha(hoy).getUTCDay() === 1;

/** Lunes y domingo de la semana de una fecha `AAAA-MM-DD`. */
export function semanaDe(hoy: string): { lunes: string; domingo: string } {
  const d = aFecha(hoy);
  const desdeLunes = (d.getUTCDay() + 6) % 7;
  const lunes = new Date(d.getTime() - desdeLunes * 86_400_000);
  return { lunes: aISO(lunes), domingo: aISO(new Date(lunes.getTime() + 6 * 86_400_000)) };
}

/**
 * El aviso de comienzo de semana: solo los lunes, y solo si la persona no
 * tiene nada agendado de lunes a domingo y la agenda tiene algo que sugerirle.
 * El resto de los días no aparece.
 */
export function tocaAvisoDeLunes(hoy: string, tareasDeLaSemana: number, sugerencias: number): boolean {
  return esLunes(hoy) && tareasDeLaSemana === 0 && sugerencias > 0;
}

/** El huerto de una sugerencia va en su identificador: `Especie-tipo@huerto`. */
export function huertoDeOrigen(origenId: string): string | null {
  const i = origenId.lastIndexOf("@");
  const id = i >= 0 ? origenId.slice(i + 1) : "";
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ? id : null;
}
