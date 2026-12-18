/** Planes de AgroFrutal. La definición vive en la base (`gf_planes`). */
export type ClavePlan = "gratuito" | "basico" | "intermedio" | "full" | "admin";
export type PlanDePago = "basico" | "intermedio" | "full";
export type Periodo = "monthly" | "yearly";

/** Una fila de `gf_planes`. Un límite en null es «sin límite». */
export interface Plan {
  clave: ClavePlan;
  orden: number;
  nombre: string;
  paraQuien: string;
  dePago: boolean;
  precioMensual: number;
  precioAnual: number;
  /** Especies distintas que se pueden elegir; los árboles no tienen tope. */
  limiteEspecies: number | null;
  limiteHuertos: number | null;
  /** faciles: solo especies de dificultad «Fácil». */
  especies: "faciles" | "todas";
  diasCalendario: number | null;
  logrosLibres: number | null;
  analitica: boolean;
  anuncios: boolean;
  yemaCompleto: boolean;
  clima: boolean;
  incluye: string[];
  proximamente: string[];
}

/** La campaña que rige hoy (`v_campana_vigente`). */
export interface Campana {
  id: string;
  nombre: string;
  desde: string;
  /** Último día; null si dura hasta que se apague a mano. */
  hasta: string | null;
  /** Especies del plan Gratis mientras dura. */
  especiesGratis: number;
  yemaCompleto: boolean;
  descuentoPct: number;
  /** Meses que dura el descuento fundador; null = para siempre. */
  descuentoMeses: number | null;
  /** Personas que pueden ser fundadoras, en total. */
  cuposFundador: number;
  /** Texto del aviso en Planes escrito por el admin; null = el estándar. */
  aviso: string | null;
}

/**
 * Lo que una persona puede hacer hoy: su plan con la campaña vigente ya
 * aplicada. Lo calcula la base (`gf_mi_acceso`), que es la misma regla que usan
 * los triggers de cupo.
 */
export interface Acceso {
  plan: ClavePlan;
  limiteEspecies: number | null;
  limiteHuertos: number | null;
  /** faciles: solo especies de dificultad «Fácil». */
  especies: "faciles" | "todas";
  diasCalendario: number | null;
  logrosLibres: number | null;
  analitica: boolean;
  anuncios: boolean;
  yemaCompleto: boolean;
  clima: boolean;
  /** La campaña que le está subiendo el cupo, si hay. */
  campanaId: string | null;
}

/** Quien está en la lista fundador y lo que se le prometió. */
export interface Fundador {
  planInteres: PlanDePago;
  descuentoPct: number;
  /** null = para siempre. */
  descuentoMeses: number | null;
  /** Día en que se anotó (AAAA-MM-DD). */
  desde: string;
}

/** El contador de la lista fundador (`gf_cupos_fundador`). */
export interface CuposFundador {
  total: number;
  ocupados: number;
  quedan: number;
}
