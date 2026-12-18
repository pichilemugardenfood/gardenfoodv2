import { ESPECIES } from "@/lib/agronomy/especies";
import type { Acceso, Campana, Fundador, Periodo, Plan, PlanDePago } from "./tipos";

/**
 * Lo mínimo, por si la base no responde: nunca se abre de más por un error.
 * No es la definición del plan gratuito (esa está en `gf_planes`).
 */
export const ACCESO_MINIMO: Acceso = {
  plan: "gratuito",
  limiteEspecies: 3,
  limiteHuertos: 1,
  especies: "faciles",
  diasCalendario: 14,
  logrosLibres: 3,
  analitica: false,
  anuncios: true,
  yemaCompleto: false,
  clima: false,
  campanaId: null,
};

export const PLANES_DE_PAGO: PlanDePago[] = ["basico", "intermedio", "full"];

/** El único plan con precio fundador. */
export const PLAN_FUNDADOR: PlanDePago = "full";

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

/**
 * Lo que se muestra como precio «al mes»: en anual, el total repartido en 12
 * meses (redondeado a la decena). El total real se ve al pagar.
 */
export function precioAlMes(plan: Pick<Plan, "precioMensual" | "precioAnual">, periodo: Periodo): number {
  return periodo === "yearly" ? Math.round(plan.precioAnual / 120) * 10 : plan.precioMensual;
}

/** Cuántas mensualidades cuesta el plan anual (12 si no hay ahorro). */
export function mesesQuePagaElAnual(plan: Pick<Plan, "precioMensual" | "precioAnual">): number {
  if (plan.precioMensual <= 0) return 12;
  return Math.min(12, Math.round(plan.precioAnual / plan.precioMensual));
}

/** Cabe uno más: `null` es sin límite. */
export const cabeOtro = (actuales: number, limite: number | null) => limite === null || actuales < limite;

/** «1 huerto», «3 huertos», «Huertos ilimitados». */
export function textoCupo(limite: number | null, singular: string, plural: string): string {
  if (limite === null) return `${plural[0].toUpperCase()}${plural.slice(1)} ilimitados`;
  return `${limite} ${limite === 1 ? singular : plural}`;
}

/** Cupo de especies del plan Gratis con la campaña aplicada; el de los demás planes, tal cual. */
export function especiesDelPlan(plan: Pick<Plan, "clave" | "limiteEspecies">, campana: Pick<Campana, "especiesGratis"> | null): number | null {
  if (plan.clave === "gratuito" && campana !== null && plan.limiteEspecies !== null) {
    return Math.max(plan.limiteEspecies, campana.especiesGratis);
  }
  return plan.limiteEspecies;
}

/** La primera línea de lo que incluye un plan: sus cupos, tal como rigen hoy. */
export function cuposDe(plan: Plan, campana: Campana | null): string[] {
  const especies = especiesDelPlan(plan, campana);
  const faciles = plan.especies === "faciles" ? (especies === 1 ? " fácil" : " fáciles") : "";
  const lineaEspecies =
    especies === null
      ? `Todas las especies${faciles}, sin tope de árboles`
      : `${plan.dePago ? "Hasta " : ""}${especies} ${especies === 1 ? "especie" : "especies"}${faciles} a elección, sin tope de árboles`;
  return [lineaEspecies, plan.limiteHuertos === null ? "Huertos ilimitados" : plan.limiteHuertos === 1 ? "1 huerto" : `Hasta ${plan.limiteHuertos} huertos`];
}

/** Lo que decide qué especies puede elegir y abrir una persona. */
export interface CupoEspecies {
  /** Especies distintas que puede elegir; null = sin tope. */
  limite: number | null;
  /** Las que ya eligió (dbKey). */
  elegidas: readonly string[];
  /** Su plan solo admite especies de dificultad «Fácil». */
  soloFaciles: boolean;
}

export const SIN_TOPE_DE_ESPECIES: CupoEspecies = { limite: null, elegidas: [], soloFaciles: false };

/**
 * Por qué una especie está cerrada para la persona, o null si está abierta.
 * Una ya elegida siempre está abierta (también si su plan bajó). Si no:
 * «dificultad» si su plan es de especies fáciles y esta no lo es; «cupo» si ya
 * eligió todas las que permite su plan.
 */
export function bloqueoDeEspecie(dbKey: string, cupo: CupoEspecies): "dificultad" | "cupo" | null {
  if (cupo.elegidas.includes(dbKey)) return null;
  if (cupo.soloFaciles && ESPECIES.find((e) => e.dbKey === dbKey)?.dificultad !== "Fácil") return "dificultad";
  if (cupo.limite !== null && cupo.elegidas.length >= cupo.limite) return "cupo";
  return null;
}

/** Si puede plantar esa especie: ya la eligió, o es de su plan y le queda cupo. */
export const puedeElegirEspecie = (dbKey: string, cupo: CupoEspecies) => bloqueoDeEspecie(dbKey, cupo) === null;

/**
 * Si puede abrir la ficha de una especie: la misma regla que para elegirla.
 * Mientras no completa su cupo lee todas las de su plan, para decidir.
 */
export const fichaAbierta = puedeElegirEspecie;

/** Desde qué plan se abre una especie cerrada, para el aviso. */
export const planQueAbre = (bloqueo: "dificultad" | "cupo") => (bloqueo === "dificultad" ? "Intermedio" : "un plan mayor");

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

/** «15% de descuento durante el primer año», o «15% de descuento para siempre» si meses es null. */
export function textoDescuento(pct: number, meses: number | null): string {
  if (meses === null) return `${pct}% de descuento para siempre`;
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

/** Cupos fundador si la base no dice otro número. */
export const CUPOS_FUNDADOR = 50;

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
 * la persona está en la lista. Sin plazo (`descuentoMeses` null), el descuento
 * no vence: `descuentoHasta` queda null.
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
    descuentoHasta: fundador.descuentoMeses === null ? null : sumarMesesAFecha(hoy, fundador.descuentoMeses),
  };
}

/** Lo que se puede escribir en el aviso de campaña y por qué se reemplaza. */
export const VARIABLES_DEL_AVISO = [
  { clave: "{especies}", que: "especies del plan Gratis durante la campaña" },
  { clave: "{descuento}", que: "el descuento fundador, por ejemplo «15% de descuento para siempre»" },
  { clave: "{cupos}", que: "cuántas personas pueden ser fundadoras, por ejemplo «50»" },
  { clave: "{hasta}", que: "hasta cuándo dura, por ejemplo «hasta el 31 de enero de 2027»" },
] as const;

/** El aviso que se usa cuando el admin no escribió uno. */
export const AVISO_ESTANDAR =
  "Es una oferta de lanzamiento, no parte fija del plan: mientras dura, el plan Gratis sube a {especies} especies. Al terminar conservas las que hayas elegido.";
/** Lo que se agrega al aviso estándar mientras la lista fundador está abierta. */
export const AVISO_ESTANDAR_FUNDADOR =
  " Los planes pagados abren pronto: las primeras {cupos} personas que se anoten como fundadoras tendrán el plan Full con {descuento}. No se te cobra nada ahora.";

type DatosAviso = Pick<Campana, "hasta" | "especiesGratis" | "descuentoPct" | "descuentoMeses" | "aviso"> & Partial<Pick<Campana, "cuposFundador">>;

/**
 * El texto del aviso de campaña en Planes: el que escribió el admin o el
 * estándar, con las variables reemplazadas por los datos vigentes.
 */
export function avisoDeCampana(campana: DatosAviso, listaAbierta: boolean): string {
  const base = campana.aviso?.trim() || AVISO_ESTANDAR + (listaAbierta ? AVISO_ESTANDAR_FUNDADOR : "");
  const hasta = campana.hasta ? `hasta el ${fechaEnPalabras(campana.hasta)}` : "por tiempo limitado";
  return base
    .replaceAll("{especies}", String(campana.especiesGratis))
    .replaceAll("{descuento}", textoDescuento(campana.descuentoPct, campana.descuentoMeses))
    .replaceAll("{hasta}", hasta)
    .replaceAll("{cupos}", String(campana.cuposFundador ?? CUPOS_FUNDADOR));
}

/**
 * Lo que la campaña le suma al plan Gratis, en frases. Va aparte de la lista
 * del plan para que se vea qué es fijo y qué dura solo mientras hay campaña.
 */
export function mejorasDeCampana(plan: Plan, campana: Campana | null): string[] {
  if (plan.clave !== "gratuito" || campana === null) return [];
  const mejoras: string[] = [];
  if (plan.limiteEspecies !== null && campana.especiesGratis > plan.limiteEspecies) {
    mejoras.push(`${campana.especiesGratis} especies en vez de ${plan.limiteEspecies}`);
  }
  if (campana.yemaCompleto && !plan.yemaCompleto) mejoras.push("Yema completo: los 3 niveles");
  return mejoras;
}
