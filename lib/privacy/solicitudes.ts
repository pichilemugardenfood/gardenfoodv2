/** Solicitudes de derechos (Ley 21.719): tipos, estados y plazos. Sin acceso a la base. */

export const TIPOS_SOLICITUD = ["acceso", "rectificacion", "supresion", "oposicion", "portabilidad", "bloqueo"] as const;
export type TipoSolicitud = (typeof TIPOS_SOLICITUD)[number];

export const NOMBRE_TIPO: Record<TipoSolicitud, string> = {
  acceso: "Saber qué datos tienen de mí",
  rectificacion: "Corregir un dato",
  supresion: "Borrar datos puntuales",
  oposicion: "Oponerme a un uso de mis datos",
  portabilidad: "Recibir mis datos para llevarlos a otro servicio",
  bloqueo: "Bloquear temporalmente el uso de mis datos",
};

export type EstadoSolicitud = "recibida" | "en_proceso" | "aceptada" | "rechazada";

export const NOMBRE_ESTADO: Record<EstadoSolicitud, string> = {
  recibida: "Recibida",
  en_proceso: "En revisión",
  aceptada: "Aceptada",
  rechazada: "Rechazada",
};

export const esTipo = (v: string): v is TipoSolicitud => (TIPOS_SOLICITUD as readonly string[]).includes(v);
export const estaAbierta = (estado: string) => estado === "recibida" || estado === "en_proceso";

const DIA_MS = 24 * 60 * 60 * 1000;
export const PLAZO_DIAS = 30;

const diaEnChile = new Intl.DateTimeFormat("en-US", { timeZone: "America/Santiago", weekday: "short" });
const esFinDeSemana = (d: Date) => ["Sat", "Sun"].includes(diaEnChile.format(d));

/**
 * Fecha límite para responder: 30 días corridos; el bloqueo, 2 días hábiles.
 * No descuenta feriados: si hay uno en medio, el plazo mostrado vence antes que
 * el legal, nunca después.
 */
export function venceEl(tipo: TipoSolicitud, recibida: Date): Date {
  if (tipo !== "bloqueo") return new Date(recibida.getTime() + PLAZO_DIAS * DIA_MS);
  let d = recibida;
  for (let habiles = 0; habiles < 2; ) {
    d = new Date(d.getTime() + DIA_MS);
    if (!esFinDeSemana(d)) habiles++;
  }
  return d;
}

/** Única prórroga permitida: hasta 30 días corridos más. El bloqueo no se prorroga. */
export function prorroga(s: { tipo: string; estado: string; vence_at: string; prorrogada_at: string | null }): Date | null {
  if (s.tipo === "bloqueo" || s.prorrogada_at || !estaAbierta(s.estado)) return null;
  return new Date(Date.parse(s.vence_at) + PLAZO_DIAS * DIA_MS);
}

export const fechaCorta = (iso: string) =>
  new Date(iso).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Santiago" });
