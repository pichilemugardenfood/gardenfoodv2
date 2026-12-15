import type { Acceso, Campana, Fundador, Periodo, Plan, PlanDePago } from "./tipos";

/**
 * Lo mínimo, por si la base no responde: nunca se abre de más por un error.
 * No es la definición del plan gratuito (esa está en `gf_planes`).
 */
export const ACCESO_MINIMO: Acceso = {
  plan: "gratuito",
  limiteArboles: 1,
  limiteHuertos: 1,
  especies: "faciles",
  diasCalendario: 14,
  logrosLibres: 3,
  analitica: false,
  anuncios: true,
  yemaCompleto: false,
  campanaId: null,
};

export const PLANES_DE_PAGO: PlanDePago[] = ["basico", "intermedio", "full"];

export function esPlanDePago(plan: string | null | undefined): plan is PlanDePago {
  return !!plan && (PLANES_DE_PAGO as string[]).includes(plan);
}

export const formatoCLP = (n: number) => `$${Math.round(n).toLocaleString("es-CL")}`;

export const precioDe = (plan: Pick<Plan, "precioMensual" | "precioAnual">, periodo: Periodo) =>
  periodo === "yearly" ? plan.precioAnual : plan.precioMensual;

/** Precio con el descuento fundador, redondeado hacia abajo a la decena. */
export function precioFundador(precio: number, descuentoPct: number): number {
  return Math.floor((precio * (100 - descuentoPct)) / 1000) * 10;
}

/** Cuántas mensualidades cuesta el plan anual (12 si no hay ahorro). */
export function mesesQuePagaElAnual(plan: Pick<Plan, "precioMensual" | "precioAnual">): number {
  if (plan.precioMensual <= 0) return 12;
  return Math.min(12, Math.round(plan.precioAnual / plan.precioMensual));
}

/** Cabe uno más: `null` es sin límite. */
export const cabeOtro = (actuales: number, limite: number | null) => limite === null || actuales < limite;

/** «1 árbol», «3 árboles», «Árboles ilimitados». */
export function textoCupo(limite: number | null, singular: string, plural: string): string {
  if (limite === null) return `${plural[0].toUpperCase()}${plural.slice(1)} ilimitados`;
  return `${limite} ${limite === 1 ? singular : plural}`;
}

/** La primera línea de lo que incluye un plan: sus cupos y especies, tal como rigen hoy. */
export function cuposDe(plan: Plan, campana: Campana | null): string[] {
  const conCampana = plan.clave === "gratuito" && campana !== null;
  const arboles = conCampana && plan.limiteArboles !== null ? Math.max(plan.limiteArboles, campana.arbolesGratis) : plan.limiteArboles;
  const todas = plan.especies === "todas" || (conCampana && campana.especiesTodas);
  const lineaArboles =
    arboles === null
      ? "Árboles ilimitados"
      : `${arboles === 1 ? "1 árbol" : `${plan.dePago ? "Hasta " : ""}${arboles} árboles`}${todas ? "" : arboles === 1 ? " de una especie fácil" : " de especies fáciles"}`;
  return [lineaArboles, plan.limiteHuertos === null ? "Huertos ilimitados" : plan.limiteHuertos === 1 ? "1 huerto" : `Hasta ${plan.limiteHuertos} huertos`];
}

const DIA = 86_400_000;
const aFecha = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return Date.UTC(a, m - 1, d);
};

/**
 * Último día de la agenda que el plan deja ver y agendar (`AAAA-MM-DD`), o
 * null si ve toda la temporada. «14 días» cuenta hoy: de hoy a hoy + 13.
 */
export function ultimoDiaDeAgenda(hoy: string, diasCalendario: number | null): string | null {
  if (diasCalendario === null) return null;
  return new Date(aFecha(hoy) + (diasCalendario - 1) * DIA).toISOString().slice(0, 10);
}

export const diaFueraDeAgenda = (fecha: string, ultimo: string | null) => ultimo !== null && fecha > ultimo;

/** Días que le quedan a la campaña contando hoy; null si no tiene término. */
export function diasQueQuedan(hoy: string, hasta: string | null): number | null {
  if (!hasta) return null;
  return Math.max(0, Math.round((aFecha(hasta) - aFecha(hoy)) / DIA) + 1);
}

/** «15% de descuento durante 12 meses». */
export function textoDescuento(pct: number, meses: number): string {
  const plazo = meses % 12 === 0 ? (meses === 12 ? "el primer año" : `los primeros ${meses / 12} años`) : `los primeros ${meses} meses`;
  return `${pct}% de descuento durante ${plazo}`;
}

/** Nombre visible de cada plan, para mensajes. El de /pricing sale de la base. */
export const NOMBRE_PLAN: Record<string, string> = {
  gratuito: "Gratis",
  basico: "Básico",
  intermedio: "Intermedio",
  full: "Full",
  admin: "Administrador",
};

/** Cuánto menos se paga al año con el plan anual, en % (el menor entre los planes dados). */
export function ahorroAnualPct(planes: Pick<Plan, "precioMensual" | "precioAnual">[]): number {
  const ahorros = planes.filter((p) => p.precioMensual > 0).map((p) => Math.floor((1 - p.precioAnual / (p.precioMensual * 12)) * 100));
  return ahorros.length ? Math.max(0, Math.min(...ahorros)) : 0;
}

/** AAAA-MM-DD más N meses (si el día no existe en ese mes, el último del mes). */
export function sumarMesesAFecha(fecha: string, meses: number): string {
  const [a, m, d] = fecha.split("-").map(Number);
  const total = m - 1 + meses;
  const anio = a + Math.floor(total / 12);
  const mes = ((total % 12) + 12) % 12;
  const dia = Math.min(d, new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate());
  return `${anio}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

/** «15 de diciembre de 2027». */
export function fechaEnPalabras(fecha: string): string {
  return new Date(`${fecha}T12:00:00Z`).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * Lo que se cobra al contratar: precio de lista, o con el descuento fundador si
 * la persona está en la lista y todavía no lo usó.
 */
export function cobroDe(
  precioLista: number,
  fundador: Pick<Fundador, "descuentoPct" | "descuentoMeses"> | null,
  hoy: string,
): { monto: number; precioLista: number; descuentoPct: number | null; descuentoHasta: string | null } {
  if (!fundador || fundador.descuentoPct <= 0) return { monto: precioLista, precioLista, descuentoPct: null, descuentoHasta: null };
  return {
    monto: precioFundador(precioLista, fundador.descuentoPct),
    precioLista,
    descuentoPct: fundador.descuentoPct,
    descuentoHasta: sumarMesesAFecha(hoy, fundador.descuentoMeses),
  };
}
