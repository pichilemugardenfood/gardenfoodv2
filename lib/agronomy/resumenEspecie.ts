/**
 * Lo esencial de una especie, como preguntas y respuestas cortas: cuándo se
 * poda, cada cuánto se riega, cuándo se cosecha. Es la parte de la ficha que
 * ve cualquiera sin cuenta (y por lo tanto los buscadores); el detalle sigue
 * en las pestañas.
 *
 * Nada se redacta a mano: cada respuesta se arma con los mismos campos de la
 * ficha que vienen de la base, así no puede decir algo distinto a la ficha.
 *
 * Módulo puro (sin React ni Supabase).
 */

import type { FichaEspecie } from "./contenido-tipos";

export interface PreguntaEspecie {
  pregunta: string;
  respuesta: string;
}

const MESES: Record<string, string> = {
  ene: "enero", feb: "febrero", mar: "marzo", abr: "abril", may: "mayo", jun: "junio",
  jul: "julio", ago: "agosto", sep: "septiembre", oct: "octubre", nov: "noviembre", dic: "diciembre",
};

/** «Jun-Ago (reposo)» → «junio a agosto (reposo)». Lo que no es un mes queda igual. */
export function mesesLegibles(valor: string): string {
  return valor
    .replace(/\b(Ene|Feb|Mar|Abr|May|Jun|Jul|Ago|Sep|Oct|Nov|Dic)\s*[-–]\s*(Ene|Feb|Mar|Abr|May|Jun|Jul|Ago|Sep|Oct|Nov|Dic)\b/gi, (_, a: string, b: string) => `${MESES[a.toLowerCase()]} a ${MESES[b.toLowerCase()]}`)
    .replace(/\b(Ene|Feb|Mar|Abr|May|Jun|Jul|Ago|Sep|Oct|Nov|Dic)\b/g, (m: string) => MESES[m.toLowerCase()]);
}

/** «el duraznero», «la higuera», «la vid». */
export function conArticulo(nombre: string): string {
  const n = nombre.toLowerCase();
  const femenino = n === "vid" || /a$/.test(n.split(" ")[0]);
  return `${femenino ? "la" : "el"} ${n}`;
}

/** «del duraznero», «de la higuera». */
export function deEspecie(nombre: string): string {
  return `de ${conArticulo(nombre)}`.replace(/^de el /, "del ");
}

const hay = (v: string | undefined | null): v is string => !!v && v.trim() !== "" && v.trim() !== "—" && v.trim() !== "-";
const punto = (v: string) => (/[.!?]$/.test(v.trim()) ? v.trim() : `${v.trim()}.`);
const minuscula = (v: string) => v.charAt(0).toLowerCase() + v.slice(1);
const mayuscula = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);

export function resumenEspecie(nombre: string, ficha: FichaEspecie): PreguntaEspecie[] {
  const sujeto = conArticulo(nombre);
  const salida: PreguntaEspecie[] = [];

  const podas = ficha.poda.filter((p) => hay(p.tipo) && hay(p.cuando));
  if (podas.length) {
    salida.push({
      pregunta: `¿Cuándo se poda ${sujeto}?`,
      respuesta: podas.map((p) => punto(`${p.tipo}: ${mesesLegibles(p.cuando)}`)).join(" "),
    });
  }

  const riegos = ficha.riego.filter((r) => hay(r.etapa) && hay(r.freq));
  if (riegos.length) {
    salida.push({
      pregunta: `¿Cada cuánto se riega ${sujeto}?`,
      respuesta:
        riegos.map((r) => punto(`${r.etapa}${hay(r.meses) ? ` (${mesesLegibles(r.meses)})` : ""}: ${minuscula(r.freq)}`)).join(" ") +
        " Son frecuencias de referencia para suelo franco: cambian con el suelo y la comuna.",
    });
  }

  if (hay(ficha.cos["Cuándo"])) {
    salida.push({
      pregunta: `¿Cuándo se cosecha ${sujeto}?`,
      respuesta:
        punto(mayuscula(mesesLegibles(ficha.cos["Cuándo"]))) +
        (hay(ficha.cos["Cómo saber"]) ? ` Cómo saber que está a punto: ${punto(minuscula(ficha.cos["Cómo saber"]))}` : ""),
    });
  }

  const d = ficha.desc;
  const clima = [
    hay(d["Suelo"]) ? `Suelo: ${minuscula(d["Suelo"])}` : null,
    hay(d["pH del suelo"]) ? `pH ${d["pH del suelo"]}` : null,
    hay(d["Exposición solar"]) ? `Exposición: ${minuscula(d["Exposición solar"])}` : null,
    hay(d["Horas de frío necesarias"]) ? `Horas de frío: ${minuscula(d["Horas de frío necesarias"])}` : null,
    hay(d["Temperatura mínima"]) ? `Temperatura mínima: ${d["Temperatura mínima"]}` : null,
  ].filter(hay);
  if (clima.length) {
    salida.push({ pregunta: `¿Qué suelo y clima necesita ${sujeto}?`, respuesta: clima.map(punto).join(" ") });
  }

  const plantacion = [
    hay(d["Época de plantación"]) ? `Se planta en ${minuscula(mesesLegibles(d["Época de plantación"]))}` : null,
    hay(d["Distancia de plantación"]) ? `Distancia entre plantas: ${d["Distancia de plantación"]}` : null,
    hay(d["Tiempo hasta producción"]) ? `Empieza a producir en ${minuscula(d["Tiempo hasta producción"])}` : null,
  ].filter(hay);
  if (plantacion.length) {
    salida.push({ pregunta: `¿Cuándo se planta ${sujeto} y cuánto demora en dar fruta?`, respuesta: plantacion.map(punto).join(" ") });
  }

  const plagas = ficha.san.filter((s) => hay(s.nombre));
  if (plagas.length) {
    salida.push({
      pregunta: `¿Qué plagas y enfermedades tiene ${sujeto}?`,
      respuesta: plagas.map((s) => punto(`${s.nombre}${hay(s.epoca) ? ` (${minuscula(mesesLegibles(s.epoca))})` : ""}`)).join(" "),
    });
  }

  return salida;
}
