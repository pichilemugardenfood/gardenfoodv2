const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const aFecha = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d));
};

/** Hoy en Chile, AAAA-MM-DD, sin importar la zona horaria del teléfono. */
export function hoyEnChile(ahora: Date = new Date()): string {
  const partes = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(ahora);
  const p = (t: string) => partes.find((x) => x.type === t)?.value ?? "";
  return `${p("year")}-${p("month")}-${p("day")}`;
}

export function sumarDias(iso: string, n: number): string {
  return new Date(aFecha(iso).getTime() + n * 86_400_000).toISOString().slice(0, 10);
}

export const diaDe = (iso: string) => DIAS[aFecha(iso).getUTCDay()];

/** «hoy», «mañana», «el viernes 2», «el 14 de enero». */
export function cuando(iso: string, hoy: string): string {
  const faltan = Math.round((aFecha(iso).getTime() - aFecha(hoy).getTime()) / 86_400_000);
  if (faltan === 0) return "hoy";
  if (faltan === 1) return "mañana";
  if (faltan === -1) return "ayer";
  const d = aFecha(iso);
  if (faltan > 1 && faltan < 7) return `el ${diaDe(iso)} ${d.getUTCDate()}`;
  return `el ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
}

/** Los próximos días que se pueden elegir, sin pasar del límite del plan. */
export function diasParaElegir(hoy: string, hasta: string | null, cuantos = 14): string[] {
  return Array.from({ length: cuantos }, (_, i) => sumarDias(hoy, i)).filter((d) => !hasta || d <= hasta);
}
