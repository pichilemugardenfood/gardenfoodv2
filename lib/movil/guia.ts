import { fichaDe } from "@/lib/agronomy";
import { MESES } from "@/lib/fechas";
import type { TipoTarea } from "@/types";
import type { PasoGuia } from "./contrato";

/**
 * Traduce una labor a «qué mirar» y «qué hacer» con lo que ya dice la ficha de
 * esa misma especie.
 *
 * El calendario habla para agrónomos: «Monilia, Mosca fruta». La ficha tiene la
 * señal que se ve a simple vista («frutos pudridos, manchas marrones») y el
 * manejo orgánico. Aquí solo se cruzan: si la ficha de la especie no tiene esa
 * plaga o ese abono, no se agrega nada y la app muestra el texto original.
 *
 * El control químico de la ficha no se envía: pide etiqueta, dosis y
 * protección, y no cabe en una tarjeta.
 */
const sinTildes = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** La misma plaga con el nombre que usa cada tabla. */
const MISMA_COSA: RegExp[] = [
  /afido|pulgon/,
  /taphrina|cloca/,
  /codling|carpocapsa|polilla de la manzana|gusano de la manzana/,
  /mosca (de la )?fruta|mosca (del )?mediterrane|ceratitis/,
  /chanchito/,
  /cochinilla|conchuela/,
  /escama/,
  /oidio/,
  /monilia/,
  /botrytis/,
  /minador/,
  /trips/,
  /phytophthora|gomosis|tristeza del palto|pudricion de raiz/,
  /drosophila/,
  /sarna|venturia/,
  /antracnosis/,
  /fuego bacteriano|erwinia/,
  /bacterios|xanthomonas|pseudomonas/,
  /repilo/,
  /prays/,
  /mosca del olivo|bactrocera oleae/,
  /mosca (del )?higo/,
  /psila/,
  /roya/,
  /cribado|tiro de municion/,
  /mildi/,
  /polilla del racimo|lobesia/,
  /tuberculosis/,
  /anarsia/,
  /cytospora/,
  /\bpsa\b/,
  /acaro|aranita/,
];

const partes = (texto: string) => texto.split(/,|\by\b|\+/).map((p) => p.trim()).filter(Boolean);

function senales(especie: string, descripcion: string): PasoGuia[] {
  const ficha = fichaDe(especie)?.san ?? [];
  const pasos: PasoGuia[] = [];
  for (const parte of partes(descripcion)) {
    const familia = MISMA_COSA.find((r) => r.test(sinTildes(parte)));
    const fila = familia && ficha.find((s) => familia.test(sinTildes(s.nombre)));
    if (!fila?.sintoma || pasos.some((p) => p.nombre === sinParentesis(fila.nombre))) continue;
    pasos.push({ nombre: sinParentesis(fila.nombre), mira: fila.sintoma, haz: fila.org || null });
  }
  return pasos;
}

const sinParentesis = (s: string) => s.replace(/\s*\([^)]*\)/g, "").trim();

/** Palabras que distinguen un abono de otro: «nitrato potasio» no es «nitrato de calcio». */
const palabrasDeAbono = (s: string) =>
  sinTildes(sinParentesis(s)).split(/[^a-z]+/).filter((p) => p.length > 3 && !["foliar", "suelo", "postcosecha", "planta"].includes(p)).sort().join(" ");

function abono(especie: string, descripcion: string, mes: number): PasoGuia[] {
  const abreviado = MESES[mes - 1].slice(0, 3);
  const fila = fichaDe(especie)?.fert.find((f) => f.mes === abreviado && palabrasDeAbono(f.prod) === palabrasDeAbono(descripcion));
  if (!fila) return [];
  return [{ nombre: fila.prod, mira: null, haz: [fila.dosis, fila.donde].filter(Boolean).join(" · ") || null }];
}

export function guiaDeLabor(tipo: TipoTarea, especie: string | null, descripcion: string, mes: number): PasoGuia[] {
  if (!especie) return [];
  if (tipo === "sanidad") return senales(especie, descripcion);
  if (tipo === "nutricion") return abono(especie, descripcion, mes);
  return [];
}
