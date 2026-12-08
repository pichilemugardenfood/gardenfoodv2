/**
 * «Línea de vida del árbol»: las etapas fenológicas de una especie en una
 * zona, con los meses que salen de `FENOLOGIA` (brotación, floración, cuaja,
 * inicio y fin de cosecha por macrozona).
 *
 * Los datos solo traen cinco hitos; el resto de las etapas (botón, crecimiento
 * del fruto, postcosecha, receso) se derivan de ellos. La regla es simple a
 * propósito: el año se lee como un ciclo que parte en la brotación, cada etapa
 * empieza en su mes de dato y dura hasta que empieza la siguiente, y cada mes
 * cae en UNA sola etapa. Así el «estás aquí» nunca es ambiguo.
 *
 * Módulo puro (sin React ni Supabase): lo usan la ficha de especie, la página
 * /fenologia y el quiz.
 */

import type { FenologiaEntrada } from "./fenologia";

export type EtapaId =
  | "receso"
  | "yema"
  | "boton"
  | "flor"
  | "cuaja"
  | "crece"
  | "madura"
  | "post";

export interface TextoEtapa {
  nombre: string;
  bbch: string;
  ver: string[];
  hacer: string[];
  dato: string;
}

export interface EtapaLinea extends TextoEtapa {
  id: EtapaId;
  /** Meses 0..11 (enero = 0) en que la etapa es la vigente. */
  meses: number[];
  /** Rango legible: «Sep», «Oct – Nov», «Dic – Feb». */
  rango: string;
}

export interface LineaVida {
  etapas: EtapaLinea[];
  /** Especie de hoja persistente: no hay receso sin hojas ni caída de hojas. */
  siempreverde: boolean;
  /** Aviso cuando un hito no tiene mes fijo («Todo año»). */
  nota: string | null;
}

export const MESES_ABBR = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"] as const;

const MES_A_NUM: Record<string, number> = Object.fromEntries(
  MESES_ABBR.map((m, i) => [m.toLowerCase(), i]),
);

/** Grupos de `dim_especies` que no botan la hoja en invierno. */
const GRUPOS_SIEMPREVERDE = /c[ií]trico|siempreverde|ole[aá]ceo|subtropical/i;

export function esSiempreverde(grupo: string | null | undefined): boolean {
  return GRUPOS_SIEMPREVERDE.test(grupo ?? "");
}

/**
 * «Jul-Ago» → [6, 7]; «Ago» → [7]; «Dic-Feb» → [11, 0, 1].
 * «Mar/Ago» (dos brotaciones) toma la última, la de primavera.
 * «Todo año», «—» o texto desconocido → null.
 */
export function parseRangoMeses(valor: string | null | undefined): number[] | null {
  if (!valor) return null;
  let v = valor.trim();
  if (v.includes("/")) v = v.split("/").pop()!.trim();
  const partes = v.split("-").map((p) => MES_A_NUM[p.trim().slice(0, 3).toLowerCase()]);
  if (partes.some((p) => p === undefined)) return null;
  const [a, b = a] = partes as number[];
  const meses: number[] = [];
  for (let m = a; ; m = (m + 1) % 12) {
    meses.push(m);
    if (m === b || meses.length >= 12) break;
  }
  return meses;
}

function rangoLegible(meses: number[]): string {
  if (meses.length === 0) return "—";
  if (meses.length === 1) return MESES_ABBR[meses[0]];
  return `${MESES_ABBR[meses[0]]} – ${MESES_ABBR[meses[meses.length - 1]]}`;
}

// ── Textos ────────────────────────────────────────────────────────────────
// Genéricos para frutales: no nombran plagas de una sola especie. Las
// siempreverdes tienen sus propias versiones donde la de hoja caduca mentiría.

const TEXTOS: Record<EtapaId, TextoEtapa> = {
  receso: {
    nombre: "Receso invernal",
    bbch: "BBCH 00",
    ver: [
      "Árbol sin hojas",
      "Yemas pequeñas, cerradas y cubiertas de escamas",
      "Ramas del año con la corteza ya endurecida",
    ],
    hacer: [
      "Poda de invierno (ver pestaña Poda)",
      "Tratamiento invernal con cobre en la madera",
      "Dejar que el árbol acumule horas de frío",
    ],
    dato: "Muchos frutales de hoja caduca necesitan acumular horas de frío en invierno para brotar parejo. Un invierno templado puede dar una brotación y floración disparejas.",
  },
  yema: {
    nombre: "Yema hinchada",
    bbch: "BBCH 01–09",
    ver: [
      "Las yemas engordan",
      "Las escamas se separan",
      "Asoma una punta clara o verde",
    ],
    hacer: [
      "Última aplicación preventiva antes de que abran las yemas",
      "Revisar y limpiar el sistema de riego",
      "Fertilización de inicio de temporada",
    ],
    dato: "Es el último momento para tratamientos preventivos de hongos: cuando la hoja ya salió, muchos de ellos ya entraron al tejido.",
  },
  boton: {
    nombre: "Botón floral",
    bbch: "BBCH 51–59",
    ver: [
      "Botones florales visibles y aún cerrados",
      "Se ve el color de los pétalos asomando",
      "Hojas nuevas pequeñas o todavía ausentes",
    ],
    hacer: [
      "Vigilar el pronóstico de heladas",
      "Evitar insecticidas: llegan los polinizadores",
      "Revisar pulgones en los brotes nuevos",
    ],
    dato: "Una helada de pocos grados bajo cero en botón o en flor puede dañar el pistilo y hacer perder la fruta de la temporada.",
  },
  flor: {
    nombre: "Floración",
    bbch: "BBCH 60–69",
    ver: [
      "Flores abiertas",
      "Se ven los estambres con polen",
      "Plena flor: la mitad de las flores abiertas",
    ],
    hacer: [
      "Cuidar a las abejas y otros polinizadores",
      "Proteger de heladas en noches despejadas",
      "Si llueve, vigilar hongos en la flor",
    ],
    dato: "La plena flor (BBCH 65) es la fecha de referencia del cultivo: desde ahí se cuentan los días hasta el raleo y la cosecha.",
  },
  cuaja: {
    nombre: "Cuaja",
    bbch: "BBCH 71–72",
    ver: [
      "Caen los pétalos",
      "El ovario verde empieza a engordar",
      "Muchos frutitos caen solos (es normal)",
    ],
    hacer: [
      "Mantener un riego parejo, sin estrés",
      "Planificar el raleo",
      "Monitorear trips y pulgones",
    ],
    dato: "El árbol cuaja muchos más frutos de los que puede llenar. La caída natural es su forma de ajustar la carga.",
  },
  crece: {
    nombre: "Crecimiento del fruto",
    bbch: "BBCH 73–79",
    ver: [
      "Fruto verde y firme que aumenta de tamaño",
      "Brotes y hojas en plena actividad",
      "El fruto se acerca a su tamaño final",
    ],
    hacer: [
      "Raleo si el árbol viene muy cargado",
      "Riego constante en los días de calor",
      "Revisar plagas del fruto con trampas",
    ],
    dato: "Ralear duele, pero da frutos más grandes y dulces, y evita que el árbol se agote y produzca poco el año siguiente.",
  },
  madura: {
    nombre: "Maduración y cosecha",
    bbch: "BBCH 81–89",
    ver: [
      "El color de fondo del fruto cambia",
      "El fruto se ablanda y toma aroma",
      "Los primeros frutos se desprenden con facilidad",
    ],
    hacer: [
      "Cosechar en pasadas, según madurez",
      "Mantener el riego en los días de calor",
      "Retirar la fruta caída o podrida",
    ],
    dato: "En muchas especies el mejor indicador de cosecha es el color de fondo y la firmeza, no el color de la piel: el color suele llegar antes que el azúcar.",
  },
  post: {
    nombre: "Postcosecha y caída de hojas",
    bbch: "BBCH 91–97",
    ver: [
      "Los brotes dejan de crecer",
      "Las hojas amarillean",
      "Las hojas caen y el árbol entra en reposo",
    ],
    hacer: [
      "Fertilización de postcosecha",
      "Limpieza de hojas y fruta del suelo",
      "Aplicación de cobre a la caída de hojas",
    ],
    dato: "Lo que el árbol acumula en otoño (sus reservas) es lo que usará para brotar y florecer en la primavera siguiente.",
  },
};

const TEXTOS_SIEMPREVERDE: Partial<Record<EtapaId, TextoEtapa>> = {
  receso: {
    nombre: "Reposo relativo",
    bbch: "BBCH 00",
    ver: [
      "El árbol conserva sus hojas",
      "No hay brotes nuevos o son muy pocos",
      "El crecimiento se detiene con el frío",
    ],
    hacer: [
      "Proteger de heladas a los árboles jóvenes",
      "Reducir el riego: el árbol consume menos agua",
      "Poda de limpieza de ramas secas o dañadas",
    ],
    dato: "Las especies de hoja persistente no botan la hoja en invierno: frenan su crecimiento y siguen haciendo fotosíntesis, por eso son más sensibles a las heladas.",
  },
  yema: {
    nombre: "Brotación",
    bbch: "BBCH 01–19",
    ver: [
      "Aparecen brotes tiernos de color claro",
      "Las hojas nuevas se despliegan",
      "Las hojas viejas se mantienen en el árbol",
    ],
    hacer: [
      "Fertilización de inicio de temporada",
      "Revisar pulgones y conchuelas en brotes tiernos",
      "Revisar el sistema de riego",
    ],
    dato: "Los brotes tiernos son la puerta de entrada de pulgones y conchuelas: revisarlos temprano ahorra tratamientos después.",
  },
  post: {
    nombre: "Postcosecha",
    bbch: "BBCH 91",
    ver: [
      "Terminó la cosecha principal",
      "Las ramas que cargaron fruta quedan vacías",
      "Puede quedar fruta rezagada",
    ],
    hacer: [
      "Fertilización de postcosecha",
      "Poda de aclareo después de cosechar",
      "Retirar fruta rezagada o caída",
    ],
    dato: "En las especies de hoja persistente la poda se hace después de la cosecha y no en pleno invierno, para no exponer el árbol a las heladas.",
  },
};

function textoDe(id: EtapaId, siempreverde: boolean): TextoEtapa {
  return (siempreverde && TEXTOS_SIEMPREVERDE[id]) || TEXTOS[id];
}

/**
 * Arma las etapas de la temporada a partir de los hitos de una zona.
 * Devuelve null si no hay hitos suficientes (sin floración ni brotación).
 */
export function construirLineaVida(
  entrada: Pick<FenologiaEntrada, "brotacion" | "floracion" | "cuaja" | "cos_ini" | "cos_fin">,
  opciones: { siempreverde?: boolean } = {},
): LineaVida | null {
  const siempreverde = !!opciones.siempreverde;
  const brot = parseRangoMeses(entrada.brotacion);
  const flor = parseRangoMeses(entrada.floracion);
  const cuaja = parseRangoMeses(entrada.cuaja);
  const cosIni = parseRangoMeses(entrada.cos_ini);
  const cosFin = parseRangoMeses(entrada.cos_fin);

  if (!flor) return null;

  // Ancla del ciclo: la brotación; sin mes fijo (cítricos: «Todo año»), el
  // mes antes de la floración.
  const ancla = brot ? brot[0] : (flor[0] + 11) % 12;
  const off = (m: number) => (m - ancla + 12) % 12;

  const inicios: { id: EtapaId; desde: number }[] = [];
  const agregar = (id: EtapaId, desde: number | null) => {
    if (desde === null) return;
    const previo = inicios.length ? inicios[inicios.length - 1].desde : -1;
    const d = Math.max(desde, previo + 1);
    if (d > 11) return;
    inicios.push({ id, desde: d });
  };

  agregar("yema", 0);
  const offFlor = off(flor[0]);
  if (offFlor - 1 >= 1) agregar("boton", offFlor - 1);
  agregar("flor", offFlor);
  if (cuaja) agregar("cuaja", Math.max(off(cuaja[0]), off(flor[flor.length - 1])));

  const offCos = cosIni ? off(cosIni[0]) : null;
  if (cuaja) {
    const finCuaja = off(cuaja[cuaja.length - 1]) + 1;
    if (offCos === null || finCuaja < offCos) agregar("crece", finCuaja);
  }
  agregar("madura", offCos);

  if (cosFin && offCos !== null) {
    const ultimo = cosFin[cosFin.length - 1];
    let offFin = off(ultimo);
    if (offFin < offCos) offFin = offCos; // dato incoherente: se ignora
    const offPost = offFin + 1;
    if (offPost <= 11) {
      agregar("post", offPost);
      // Receso: los dos meses antes de brotar, si la postcosecha deja espacio.
      agregar("receso", Math.max(offPost + 1, 10));
    }
  }

  // Sin cosecha fija, la última etapa se extiende hasta la próxima brotación;
  // el receso solo se agrega si hubo una postcosecha delimitada.

  const etapas: EtapaLinea[] = inicios.map((e, i) => {
    const hasta = i + 1 < inicios.length ? inicios[i + 1].desde - 1 : 11;
    const meses: number[] = [];
    for (let o = e.desde; o <= hasta; o++) meses.push((ancla + o) % 12);
    return { id: e.id, ...textoDe(e.id, siempreverde), meses, rango: rangoLegible(meses) };
  });

  // Orden de lectura: el receso va primero (como en la propuesta), aunque en
  // el ciclo caiga al final.
  const receso = etapas.findIndex((e) => e.id === "receso");
  if (receso > 0) etapas.unshift(...etapas.splice(receso, 1));

  const sinFecha: string[] = [];
  if (!cosIni || !cosFin) sinFecha.push(`cosecha: ${entrada.cos_ini === entrada.cos_fin ? entrada.cos_ini : `${entrada.cos_ini} – ${entrada.cos_fin}`}`.toLowerCase());
  if (!brot && entrada.brotacion) sinFecha.push(`brotación: ${entrada.brotacion}`.toLowerCase());

  return {
    etapas,
    siempreverde,
    nota: sinFecha.length
      ? `Sin mes fijo en tu zona (${sinFecha.join("; ")}): las etapas se superponen y la cosecha puede ser escalonada.`
      : siempreverde
        ? "Especie de hoja persistente: las etapas pueden superponerse (flor, fruta nueva y fruta madura a la vez)."
        : null,
  };
}

/** Etapa vigente en un mes (0..11). */
export function etapaDelMes(linea: LineaVida, mes: number): EtapaLinea | null {
  return linea.etapas.find((e) => e.meses.includes(mes)) ?? null;
}

/**
 * Avance de la temporada (0..1), medido desde el primer mes del ciclo (el de
 * brotación) hasta hoy.
 */
export function avanceTemporada(linea: LineaVida, mes: number, dia: number, diasDelMes: number): number {
  const ciclo = linea.etapas.find((e) => e.id === "yema") ?? linea.etapas[0];
  if (!ciclo) return 0;
  const ancla = ciclo.meses[0];
  const offset = (mes - ancla + 12) % 12;
  return Math.min(1, (offset + (dia - 1) / diasDelMes) / 12);
}

/** Mes (0..11), día y largo del mes en Chile, sin depender del TZ del servidor. */
export function hoyEnChile(ahora = new Date()): { mes: number; dia: number; diasDelMes: number; fecha: string } {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(ahora);
  const n = (t: string) => Number(partes.find((p) => p.type === t)?.value);
  const anio = n("year");
  const mes = n("month") - 1;
  const dia = n("day");
  const fecha = new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    day: "numeric",
    month: "long",
  }).format(ahora);
  return { mes, dia, diasDelMes: new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate(), fecha };
}
