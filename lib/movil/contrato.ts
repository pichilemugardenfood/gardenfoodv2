type TipoLabor = "riego" | "nutricion" | "sanidad" | "personalizada";
export type IconoClima =
  | "sol"
  | "mayormente-sol"
  | "parcial-nublado"
  | "nublado"
  | "niebla"
  | "llovizna"
  | "lluvia"
  | "chubascos"
  | "nieve"
  | "tormenta"
  | "granizo";

/**
 * Lo que `GET /api/v1/semana` le entrega a la app móvil. La app importa estos
 * tipos: si cambian aquí, su `typecheck` avisa. Por eso este archivo no importa
 * nada; la app lo compila con su propia configuración.
 *
 * Las versiones viejas de la app siguen instaladas en teléfonos: se pueden
 * agregar campos, pero no quitar ni cambiar el significado de los que hay.
 */
export interface SemanaMovil {
  /** AAAA-MM-DD en hora de Chile. */
  hoy: string;
  lunes: string;
  domingo: string;
  nombre: string | null;
  /** null: la persona aún no elige su comuna. */
  comuna: string | null;
  plan: string;
  /** Último día que su plan deja agendar; null = toda la temporada. */
  agendaHasta: string | null;
  labores: Labor[];
  /** null sin comuna o si el servicio del clima no respondió. */
  clima: ClimaMovil | null;
  arboles: GrupoArboles[];
}

/**
 * Una cosa por hacer. `sugerida`: la propone la agenda y la persona aún no la
 * toma. `pendiente` y `hecha`: ya es una tarea suya (`gf_tareas`).
 */
export interface Labor {
  /** Id de la tarea o, si es sugerida, su `origenId`. */
  id: string;
  estado: "sugerida" | "pendiente" | "hecha";
  tipo: TipoLabor;
  /** Se guarda en `gf_tareas.origen_id` al tomarla. */
  origenId: string | null;
  /** Clave de la especie; null en una tarea personal sin especie. */
  especie: string | null;
  especieNombre: string | null;
  arboles: number | null;
  huerto: string | null;
  /** Instrucción completa, escrita por el equipo agronómico. */
  detalle: string;
  /** Solo en riego: litros por árbol y cada cuántos días. */
  riego: { litrosMin: number; litrosMax: number; diasMin: number; diasMax: number } | null;
  /** Qué mirar y qué hacer, según la ficha de la especie. Vacío si la ficha no lo dice. */
  guia: PasoGuia[];
  /** El riego se estimó para un árbol adulto, porque falta la copa o la edad. */
  estimado: boolean;
  etapa: string | null;
  /** Día agendado; null en las sugeridas. */
  fecha: string | null;
}

export interface PasoGuia {
  /** Plaga, enfermedad o abono. */
  nombre: string;
  /** La señal que se ve a simple vista. */
  mira: string | null;
  /** Manejo orgánico, o dosis y dónde ponerlo. */
  haz: string | null;
}

export interface ClimaMovil {
  ahora: { temp: number; etiqueta: string; icono: IconoClima } | null;
  dias: { fecha: string; max: number; min: number; etiqueta: string; icono: IconoClima; llueve: boolean; lluvia: string }[];
  avisos: { tipo: "helada" | "lluvia" | "calor" | "sequia"; titulo: string; detalle: string; severidad: "baja" | "media" | "alta"; fechas: string[] }[];
  /** Crédito que exige la licencia de los datos (CC BY 4.0). */
  credito: { texto: string; url: string };
}

export interface GrupoArboles {
  especie: string;
  especieNombre: string;
  huertoId: string | null;
  huerto: string | null;
  total: number;
  etapa: string | null;
}

/**
 * Lo que `GET /api/v1/planes` entrega para contratar o cambiar de plan. Los
 * montos son los que se van a cobrar, con el descuento de esa persona ya puesto.
 */
export interface PlanesMovil {
  /** false: los pagos están cerrados y no hay nada que contratar. */
  abiertos: boolean;
  /** Solo los planes que puede contratar: ni el suyo ni el gratis. */
  planes: { clave: string; nombre: string; mensual: CobroMovil; anual: CobroMovil }[];
  suscripcion: {
    clave: string;
    nombre: string;
    /** cancelada: no se cobra más, pero el plan sigue hasta `hasta`. */
    estado: "activa" | "cancelada";
    periodo: "mensual" | "anual";
    monto: number | null;
    /** AAAA-MM-DD: el próximo cobro o, si está cancelada, el último día. */
    hasta: string | null;
  } | null;
  /** A quién escribir para arrepentirse (retracto). */
  correo: string;
}

export interface CobroMovil {
  /** Pesos chilenos, IVA incluido, cada mes o cada año. */
  monto: number;
  /** Precio de lista; igual a `monto` si no hay descuento. */
  lista: number;
  /** «15% de descuento para siempre». */
  descuento: string | null;
}

/** Lo que `GET /api/v1/plantar` entrega para elegir un árbol. */
export interface PlantarMovil {
  /** Comuna donde se planta: la del huerto elegido o la del perfil. null si no tiene. */
  comuna: string | null;
  huertos: { id: string; nombre: string }[];
  cupo: {
    /** Cuántas especies distintas permite su plan; null = todas. */
    limite: number | null;
    /** Cuántas ya eligió. Quedan fijas: quitar el árbol no devuelve el cupo. */
    elegidas: number;
  };
  especies: EspecieParaPlantar[];
}

export interface EspecieParaPlantar {
  especie: string;
  especieNombre: string;
  /** Si se da en esa comuna. null: no hay dato, y sin dato no se bloquea. */
  seDa: "si" | "riesgo" | "no" | null;
  razon: string | null;
  /** Ya es una de sus especies: plantar más no gasta cupo. */
  tuya: boolean;
  /** Por qué su plan no la permite; null si puede. */
  cerrada: "dificultad" | "cupo" | null;
}
