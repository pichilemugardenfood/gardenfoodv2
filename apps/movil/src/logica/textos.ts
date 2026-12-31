import type { Labor } from "@contrato";

/** Litros de un balde, la medida que usa la app en vez de litros sueltos. */
export const BALDE_L = 10;

/** «Duraznero» → «durazneros», «Nogal» → «nogales», «Níspero japonés» → «nísperos japoneses». */
export function plural(nombre: string): string {
  return nombre
    .split(" ")
    .map((p) => {
      if (/[aeiouáéó]$/i.test(p)) return `${p}s`;
      if (/és$/i.test(p)) return `${p.slice(0, -2)}eses`;
      return /s$/i.test(p) ? p : `${p}es`;
    })
    .join(" ");
}

/** «tu duraznero» o «tus 3 durazneros». */
export function tusArboles(nombre: string, cuantos: number | null): string {
  const n = nombre.toLocaleLowerCase("es-CL");
  return cuantos && cuantos > 1 ? `tus ${cuantos} ${plural(n)}` : `tu ${n}`;
}

const ORDEN: Record<Labor["tipo"], string> = { riego: "Riega", nutricion: "Alimenta", sanidad: "Revisa", personalizada: "" };
const HECHO: Record<Labor["tipo"], string> = { riego: "Regaste", nutricion: "Alimentaste", sanidad: "Revisaste", personalizada: "" };

export const NOMBRE_TIPO: Record<Labor["tipo"], string> = {
  riego: "Regar",
  nutricion: "Alimentar",
  sanidad: "Revisar",
  personalizada: "Mis notas",
};

type ParaTitulo = Pick<Labor, "tipo" | "especieNombre" | "arboles" | "detalle">;

export function tituloDe(l: ParaTitulo): string {
  if (l.tipo === "personalizada" || !l.especieNombre) return l.detalle;
  return `${ORDEN[l.tipo]} ${tusArboles(l.especieNombre, l.arboles)}`;
}

export function hechoDe(l: ParaTitulo): string {
  if (l.tipo === "personalizada" || !l.especieNombre) return "¡Listo!";
  return `¡Bien! ${HECHO[l.tipo]} ${tusArboles(l.especieNombre, l.arboles)}.`;
}

/** Litros en baldes, a medio balde; desde 10 baldes, enteros. */
export function enBaldes(litros: number): number {
  const b = litros / BALDE_L;
  if (b >= 10) return Math.round(b);
  return Math.max(0.5, Math.round(b * 2) / 2);
}

export function textoBaldes(baldes: number): string {
  if (baldes === 0.5) return "medio balde";
  const enteros = Math.floor(baldes);
  const base = `${enteros} ${enteros === 1 ? "balde" : "baldes"}`;
  return baldes % 1 ? `${base} y medio` : base;
}

const cada = (min: number, max: number) => {
  if (min !== max) return `cada ${min} a ${max} días`;
  if (min === 1) return "todos los días";
  return min === 7 ? "una vez por semana" : `cada ${min} días`;
};

/** «4 baldes por árbol, cada 3 días». */
export function fraseRiego(r: NonNullable<Labor["riego"]>): { cuanto: string; cada: string; litros: string } {
  const [a, b] = [enBaldes(r.litrosMin), enBaldes(r.litrosMax)];
  const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return {
    cuanto: a === b ? `${mayuscula(textoBaldes(a))} por árbol` : `De ${textoBaldes(a)} a ${textoBaldes(b)} por árbol`,
    cada: cada(r.diasMin, r.diasMax),
    litros: r.litrosMin === r.litrosMax ? `${r.litrosMin} litros` : `${r.litrosMin} a ${r.litrosMax} litros`,
  };
}

/** Una línea que dice lo esencial de la labor, para la lista. */
export function resumenDe(l: Labor): string {
  if (l.tipo === "riego" && l.riego) {
    const f = fraseRiego(l.riego);
    return `${f.cuanto}, ${f.cada}`;
  }
  if (l.tipo === "sanidad" && l.guia[0]?.mira) return `Mira si hay: ${minuscula(l.guia[0].mira)}`;
  if (l.tipo === "personalizada") return l.especieNombre ?? "La anotaste tú";
  return l.detalle;
}

export const minuscula = (s: string) => s.charAt(0).toLocaleLowerCase("es-CL") + s.slice(1);

/** Lo que dice el hortelano, según cómo va la semana. */
export function fraseDeLaSemana(hechas: number, total: number, arboles: number): { titulo: string; bajada: string } {
  const quedan = total - hechas;
  if (arboles === 0 && total === 0) return { titulo: "Aún no tienes árboles", bajada: "Plántalos en agrofrutal.cl y aquí te digo qué hacer." };
  if (total === 0) return { titulo: "¡A descansar!", bajada: "Tu huerto no necesita nada esta semana." };
  if (quedan === 0) return { titulo: "¡Todo listo!", bajada: "Tu huerto está feliz. Nos vemos pronto." };
  if (hechas === 0) return { titulo: total === 1 ? "Hay 1 cosa por hacer" : `Hay ${total} cosas por hacer`, bajada: "Empieza por la primera. De a una se puede." };
  return { titulo: quedan === 1 ? "¡Te queda solo 1!" : `¡Vas bien! Te quedan ${quedan}`, bajada: `Ya hiciste ${hechas} de ${total}.` };
}
