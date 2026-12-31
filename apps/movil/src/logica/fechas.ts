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

/** «3 de mayo de 2024». */
export function fechaLarga(iso: string): string {
  const d = aFecha(iso);
  return `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
}

/** «mayo de 2024», para donde no cabe el día. */
export const fechaCorta = (iso: string) => fechaLarga(iso).replace(/^\d+ de /, "");

/** Cuánto tiempo pasó, en grande: «hoy», «hace 5 días», «hace 3 meses», «hace 2 años y 7 meses». */
export function haceCuanto(iso: string, hoy: string): string {
  const [a, b] = [aFecha(iso), aFecha(hoy)];
  const dias = Math.round((b.getTime() - a.getTime()) / 86_400_000);
  if (dias <= 0) return "hoy";
  if (dias === 1) return "ayer";
  const meses = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth() - (b.getUTCDate() < a.getUTCDate() ? 1 : 0);
  if (meses < 1) return `hace ${dias} días`;
  const [an, me] = [Math.floor(meses / 12), meses % 12];
  const mes = `${me} ${me === 1 ? "mes" : "meses"}`;
  if (an === 0) return `hace ${mes}`;
  const ano = `${an} ${an === 1 ? "año" : "años"}`;
  // Con varios años encima, los meses ya no dicen nada.
  return an >= 5 || me === 0 ? `hace ${ano}` : `hace ${ano} y ${mes}`;
}

export const NOMBRES_DE_MES = MESES;
export const diasDelMes = (ano: number, mes: number) => new Date(Date.UTC(ano, mes, 0)).getUTCDate();
export const isoDe = (ano: number, mes: number, dia: number) => `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

/** Los próximos días que se pueden elegir, sin pasar del límite del plan. */
export function diasParaElegir(hoy: string, hasta: string | null, cuantos = 14): string[] {
  return Array.from({ length: cuantos }, (_, i) => sumarDias(hoy, i)).filter((d) => !hasta || d <= hasta);
}
