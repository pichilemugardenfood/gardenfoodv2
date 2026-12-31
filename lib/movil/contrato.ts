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
  /** Cuánto se ahorra pagando el año, en %, igual que en la página de planes. 0 si nada. */
  ahorroPct: number;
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
  /** Lo mismo dicho «al mes»: en el anual, el año repartido en 12. Es para comparar; lo que se cobra es `monto`. */
  alMes: number;
  /** «15% de descuento para siempre». */
  descuento: string | null;
}

/** Lo que `GET /api/v1/plantar` entrega para elegir un árbol. */
export interface PlantarMovil {
  /** Comuna donde se planta: la del huerto elegido o la del perfil. null si no tiene. */
  comuna: string | null;
  /** Clima medido de esa comuna, con el que se decidió qué se da. null si no lo tenemos. */
  clima: { horasFrio: number; heladasAno: number; minima: number; maximaEnero: number } | null;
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
  descripcion: string;
  /** Si se da en esa comuna. null: no hay dato, y sin dato no se bloquea. */
  seDa: "si" | "riesgo" | "no" | null;
  razon: string | null;
  /** Ya es una de sus especies: plantar más no gasta cupo. */
  tuya: boolean;
  /** Por qué su plan no la permite; null si puede. */
  cerrada: "dificultad" | "cupo" | null;
}

/**
 * Lo que `GET /api/v1/ficha` entrega: la misma ficha de la web, ya calculada
 * para el lugar donde está el árbol y el suelo de la persona.
 */
export interface FichaMovil {
  especie: string;
  especieNombre: string;
  /** Nombre científico. */
  cientifico: string;
  grupo: string;
  dificultad: string;
  descripcion: string | null;
  /** Dónde se evaluó: la comuna del huerto o la del perfil. null si no hay. */
  comuna: string | null;
  seDa: "si" | "riesgo" | "no" | null;
  razon: string | null;
  /** Mes en curso en Chile, 1 a 12. */
  mes: number;
  /** Los 12 meses, de enero a diciembre. */
  ano: { poda: boolean; flor: boolean; cosecha: boolean }[];
  /** Suelo, agua, sol y cuánto demora en dar fruta. */
  resumen: DatoFicha[];
  /** Por qué su plan no abre los cuidados; null si los puede ver. */
  cerrada: "dificultad" | "cupo" | null;
  /** null si `cerrada`. */
  cuidados: CuidadosMovil | null;
}

export interface DatoFicha {
  nombre: string;
  valor: string;
}

export interface CuidadosMovil {
  calendario: { mes: number; etapa: string; riego: string; nutricion: string; sanidad: string; atencion: string }[];
  /** null: faltan datos para calcularlo, y no se inventa. */
  riego: {
    /** `dim_suelos`: arenoso, algo arenoso, medio o arcilloso. */
    suelo: "G" | "MG" | "M" | "F";
    /** false: la persona no ha dicho su suelo y se calcula con uno medio. */
    sueloElegido: boolean;
    /** Uno por tamaño del árbol (`edad_n` de `gf_arboles`, de 1 a 4). */
    porEdad: { edadN: number; meses: { mes: number; etapa: string; litros: number; litrosMin: number; litrosMax: number; cadaDias: number; reposo: boolean }[] }[];
  } | null;
  /** null: la guía no tiene dosis para esta especie en esa zona, o no se sabe la zona. */
  nutricion: {
    region: string;
    nota: string | null;
    programas: {
      metodo: "suelo" | "goteo";
      momentos: { meses: number[]; veces: number; cadaDias: number; productos: { nombre: string; aporta: string | null; dosis: Record<"chico" | "mediano" | "grande", DosisMovil> }[] }[];
    }[];
  } | null;
  sanidad: { nombre: string; mira: string; epoca: string; organico: string; quimico: string; porque: string }[];
  poda: { tipo: string; cuando: string; que: string; herramientas: string; porque: string; error: string }[];
  cosecha: DatoFicha[];
  /** null: sin fechas para esa zona. */
  etapas: { lista: { nombre: string; rango: string; meses: number[]; ver: string[]; hacer: string[]; dato: string }[]; nota: string | null } | null;
  consejos: string[];
  datos: DatoFicha[];
}

/** Cuánto echar de un producto cada vez. Chico: 1 o 2 años; mediano: 3 o 4; grande: 5 o más. */
export interface DosisMovil {
  gramos: string;
  /** «3 cucharadas soperas». */
  medida: string;
}
