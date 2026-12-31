import { readFileSync } from "node:fs";
import type { Labor, SemanaMovil } from "@contrato";
import { describe, expect, it } from "vitest";
import ejemplo from "@/datos/ejemplo.json";
import fichas from "@/datos/ejemplo-fichas.json";
import { cuando, diasParaElegir, hoyEnChile, sumarDias } from "@/logica/fechas";
import { medidaEnSimple, mesesEnPalabras, momentoDelMes, oNada, tamanoParaAbonar, tituloSimple } from "@/logica/ficha";
import { aplicarCambio, avancePorTipo, hojasEncendidas, porHacer } from "@/logica/labores";
import { enBaldes, fraseDeLaSemana, fraseRiego, plural, resumenDe, textoBaldes, tituloDe } from "@/logica/textos";

const labor = (id: string, extra: Partial<Labor> = {}): Labor => ({
  id, estado: "sugerida", tipo: "riego", origenId: id, especie: "Duraznero", especieNombre: "Duraznero", arboles: 1, huerto: null,
  detalle: "40 litros", riego: { litrosMin: 40, litrosMax: 40, diasMin: 3, diasMax: 3 }, guia: [], estimado: false, etapa: null, fecha: null, ...extra,
});
const semana = (labores: Labor[]): SemanaMovil => ({ hoy: "2026-12-31", lunes: "2026-12-28", domingo: "2027-01-03", nombre: null, comuna: "Pichilemu", plan: "gratuito", agendaHasta: null, clima: null, arboles: [], labores });

describe("textos que entiende cualquiera", () => {
  it("plurales de las especies del catálogo", () => {
    for (const [uno, muchos] of [["duraznero", "durazneros"], ["nogal", "nogales"], ["vid", "vides"], ["peral", "perales"], ["kiwi", "kiwis"], ["níspero japonés", "nísperos japoneses"], ["papayo chileno", "papayos chilenos"], ["arándano", "arándanos"]]) expect(plural(uno)).toBe(muchos);
  });
  it("títulos", () => {
    expect(tituloDe(labor("a"))).toBe("Riega tu duraznero");
    expect(tituloDe(labor("a", { arboles: 3, tipo: "nutricion" }))).toBe("Alimenta tus 3 durazneros");
    expect(tituloDe(labor("a", { tipo: "personalizada", detalle: "Comprar una pala" }))).toBe("Comprar una pala");
  });
  it("litros en baldes", () => {
    expect([2, 10, 14, 18, 25, 158].map((l) => textoBaldes(enBaldes(l)))).toEqual(["medio balde", "1 balde", "1 balde y medio", "2 baldes", "2 baldes y medio", "16 baldes"]);
    expect(fraseRiego({ litrosMin: 10, litrosMax: 30, diasMin: 7, diasMax: 7 })).toEqual({ cuanto: "De 1 balde a 3 baldes por árbol", cada: "una vez por semana", litros: "10 a 30 litros" });
    expect(resumenDe(labor("a"))).toBe("4 baldes por árbol, cada 3 días");
  });
  it("la frase acompaña el avance", () => {
    expect(fraseDeLaSemana(0, 0, 0).titulo).toBe("Aún no tienes árboles");
    expect(fraseDeLaSemana(0, 0, 3).titulo).toBe("¡A descansar!");
    expect(fraseDeLaSemana(0, 5, 3).titulo).toBe("Hay 5 cosas por hacer");
    expect(fraseDeLaSemana(4, 5, 3).titulo).toBe("¡Te queda solo 1!");
    expect(fraseDeLaSemana(5, 5, 3).titulo).toBe("¡Todo listo!");
  });
});

describe("fechas", () => {
  it("usa el día de Chile, no el del teléfono", () => {
    expect(hoyEnChile(new Date("2027-01-01T02:00:00Z"))).toBe("2026-12-31");
  });
  it("se dicen como se habla", () => {
    expect(["2026-12-31", "2027-01-01", "2027-01-03", "2027-01-14", "2026-12-10"].map((d) => cuando(d, "2026-12-31"))).toEqual(["hoy", "mañana", "el domingo 3", "el 14 de enero", "el 10 de diciembre"]);
  });
  it("no ofrece días que el plan no permite", () => {
    expect(diasParaElegir("2026-12-31", sumarDias("2026-12-31", 2))).toEqual(["2026-12-31", "2027-01-01", "2027-01-02"]);
    expect(diasParaElegir("2026-12-31", null)).toHaveLength(14);
  });
});

describe("cambios", () => {
  it("terminar y deshacer deja la semana como estaba", () => {
    const antes = semana([labor("s1"), labor("s2")]);
    const hecha = aplicarCambio(antes, { accion: "tomar", labor: antes.labores[0], tareaId: "t1", fecha: "2026-12-31", hecha: true });
    expect(hecha.labores[0]).toMatchObject({ id: "t1", estado: "hecha", fecha: "2026-12-31" });
    expect(aplicarCambio(hecha, { accion: "soltar", labor: antes.labores[0], tareaId: "t1" })).toEqual(antes);
  });
  it("ordena: lo que ya tocaba, lo sugerido, lo de otro día; el agua primero", () => {
    const l = [labor("futura", { estado: "pendiente", fecha: "2027-01-02" }), labor("abono", { tipo: "nutricion" }), labor("agua"), labor("atrasada", { estado: "pendiente", fecha: "2026-12-20", tipo: "sanidad" }), labor("hecha", { estado: "hecha" })];
    expect(porHacer(l, "2026-12-31").map((x) => x.id)).toEqual(["atrasada", "agua", "abono", "futura"]);
    expect(avancePorTipo(l)).toEqual([{ tipo: "riego", total: 3, quedan: 2 }, { tipo: "nutricion", total: 1, quedan: 1 }, { tipo: "sanidad", total: 1, quedan: 1 }]);
  });
  it("la corona nunca dice que está completa si falta algo", () => {
    expect([[0, 5], [1, 40], [39, 40], [40, 40], [0, 0]].map(([h, t]) => hojasEncendidas(h, t, 16))).toEqual([0, 1, 15, 16, 0]);
  });
});

describe("datos de la app", () => {
  it("el huerto de ejemplo tiene los doce meses y cumple el contrato", () => {
    expect(Object.keys(ejemplo.meses)).toHaveLength(12);
    for (const m of Object.values(ejemplo.meses)) for (const l of m.labores as unknown as Labor[]) {
      expect(tituloDe(l)).toMatch(/^(Riega|Alimenta|Revisa) tus? /);
      expect(resumenDe(l).length).toBeGreaterThan(3);
    }
  });
  it("tema.ts y global.css tienen los mismos colores", () => {
    const css = readFileSync("src/global.css", "utf8");
    const ts = readFileSync("src/tema.ts", "utf8");
    for (const modo of ["light", "dark"]) {
      const enCss = Object.fromEntries([...css.slice(css.indexOf(`@variant ${modo}`)).split("}")[0].matchAll(/--color-([\w-]+): (#\w{6})/g)].map((m) => [m[1], m[2]]));
      const enTs = Object.fromEntries([...ts.slice(ts.indexOf(`${modo}: {`)).split("}")[0].matchAll(/"?([\w-]+)"?: "(#\w{6})"/g)].map((m) => [m[1], m[2]]));
      expect(Object.keys(enCss).length).toBeGreaterThan(20);
      expect(enTs).toEqual(enCss);
    }
  });
});

describe("la ficha del árbol", () => {
  it("dice los meses como se habla", () => {
    expect([[7, 8], [10, 11, 12], [11, 12, 1], [3], [3, 9, 10, 11], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], []].map(mesesEnPalabras)).toEqual(["julio y agosto", "octubre a diciembre", "noviembre a enero", "marzo", "marzo y septiembre a noviembre", "todo el año", ""]);
  });
  it("con la edad en duda, abona como al más chico", () => {
    expect([1, 2, 3, 4, null].map(tamanoParaAbonar)).toEqual(["chico", "chico", "mediano", "grande", "grande"]);
  });
  it("encuentra el abono de ahora o el próximo, también al cambiar de año", () => {
    const m = [{ meses: [2, 3] }, { meses: [9, 10] }];
    expect(momentoDelMes(m, 3)).toEqual({ momento: m[0], ahora: true });
    expect(momentoDelMes(m, 12)).toEqual({ momento: m[0], ahora: false });
    expect(momentoDelMes([], 1)).toBeNull();
  });
  it("«Ninguna» se lee como que no hay nada que hacer", () => {
    expect(["Ninguna", "Nada", "—", "Urea 150 g"].map(oNada)).toEqual(["Nada este mes", "Nada este mes", "Nada este mes", "Urea 150 g"]);
  });
  it("las medidas se dicen como en la cocina", () => {
    expect(["0,5 tazas de té", "1,5 tazas de té", "3,5 cucharadas soperas", "1,5 cucharadas soperas", "1 taza de té", "media cucharada", "pésalo en una pesa"].map(medidaEnSimple)).toEqual(["media taza de té", "1 taza de té y media", "3 cucharadas soperas y media", "1 cucharada sopera y media", "1 taza de té", "media cucharada", "pésalo en una pesa"]);
    const todas = Object.values(fichas).flatMap((f) => f.cuidados.nutricion.programas.flatMap((p) => p.momentos.flatMap((m) => m.productos.flatMap((x) => Object.values(x.dosis).map((d) => d.medida)))));
    expect(todas.map(medidaEnSimple).filter((m) => /,5/.test(m))).toEqual([]);
  });
  it("los datos se titulan en simple, sin dejar ninguno en técnico por olvido", () => {
    const nombres = new Set(Object.values(fichas).flatMap((f) => [...f.cuidados.datos, ...f.cuidados.cosecha, ...f.resumen].map((d) => d.nombre)));
    expect([...nombres].filter((n) => tituloSimple(n) === n).sort()).toEqual(["Polinización", "pH del suelo"]);
  });
  it("el huerto de ejemplo trae las fichas de sus árboles", () => {
    for (const e of ["Duraznero", "Limonero", "Ciruelo"] as const) expect(fichas[e].cuidados.riego.porEdad).toHaveLength(4);
  });
});
