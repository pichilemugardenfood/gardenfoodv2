import { indiceAbierto, leccionAbierta, pasosDeLeccion, siguienteLeccion } from "@yema/logica";
import { describe, expect, it } from "vitest";
import { diasDelMes, fechaCorta, fechaLarga, haceCuanto, isoDe } from "@/logica/fechas";
import { loQueTrae } from "@/logica/plan";
import { armarIndice, armarLeccion, moduloDe, semillasPor, type FilaIndice } from "@/logica/yema";

describe("la fecha de un árbol", () => {
  it("se lee como se dice", () => {
    expect(fechaLarga("2024-05-03")).toBe("3 de mayo de 2024");
    expect(fechaCorta("2024-05-03")).toBe("mayo de 2024");
    expect(isoDe(2024, 5, 3)).toBe("2024-05-03");
    expect([diasDelMes(2024, 2), diasDelMes(2025, 2), diasDelMes(2026, 12)]).toEqual([29, 28, 31]);
  });
  it.each([
    ["2026-12-31", "hoy"], ["2026-12-30", "ayer"], ["2026-12-20", "hace 11 días"], ["2026-11-30", "hace 1 mes"], ["2026-10-05", "hace 2 meses"],
    ["2025-12-31", "hace 1 año"], ["2024-05-03", "hace 2 años y 7 meses"], ["2025-11-30", "hace 1 año y 1 mes"], ["2016-01-15", "hace 10 años"],
  ])("%s → %s", (iso, dice) => expect(haceCuanto(iso, "2026-12-31")).toBe(dice));
});

const fila = (id: string, modulo: string, libre: boolean, nivel = "raiz"): FilaIndice => ({ leccion_id: id, titulo: id, ilustracion: "yema", modulo_id: modulo, modulo, tipo: "semana", semana: 1, nivel_id: nivel, nivel, nivel_bajada: "", tarjetas: 2, preguntas: 2, especies: null, libre });

describe("Yema", () => {
  const indice = armarIndice([fila("R1.1", "A", true), fila("R1.2", "A", true), fila("R2.1", "B", false), fila("C1.1", "C", false, "caduca")]);
  it("agrupa las filas en niveles y módulos, en orden", () => {
    expect(indice.map((n) => [n.id, n.modulos.map((m) => [m.id, m.lecciones.map((l) => l.id)])])).toEqual([["raiz", [["A", ["R1.1", "R1.2"]], ["B", ["R2.1"]]]], ["caduca", [["C", ["C1.1"]]]]]);
    expect(moduloDe(indice, "R2.1")?.id).toBe("B");
    expect(moduloDe(indice, undefined)).toBeNull();
  });
  it("el plan gratis solo abre lo libre", () => {
    expect(leccionAbierta(indice, "R1.2", false)).toBe(true);
    expect(leccionAbierta(indice, "R2.1", false)).toBe(false);
    expect(siguienteLeccion(indiceAbierto(indice, false), { "R1.1": { aciertos: 1, semillas: 7, cuando: "2026-12-31" }, "R1.2": { aciertos: 1, semillas: 7, cuando: "2026-12-31" } })).toBeNull();
  });
  it("cada pregunta va después de su idea y la correcta cuenta desde 0", () => {
    const l = armarLeccion({ leccion_id: "R1.1", titulo: "t", mision: "m", fuente: "f", ilustracion: "yema" }, [1, 2].map((n) => ({ n, parrafos: ["p"], ilustracion: "yema" })), [{ n: 1, tarjeta_n: 2, pregunta: "¿?", opciones: ["a", "b", "c"], correcta: 3, por_que: "x" }]);
    expect(l.preguntas[0].correcta).toBe(2);
    expect(pasosDeLeccion(l).map((p) => p.tipo)).toEqual(["inicio", "tarjeta", "tarjeta", "pregunta", "mision", "resultado"]);
    expect(semillasPor(5)).toBe(15);
  });
});

it("lo que trae un plan", () => {
  expect(loQueTrae({ tipos: 3, soloFaciles: true, huertos: 1, incluye: ["Calendario de 14 días"] })).toEqual(["3 tipos de árbol fáciles de cuidar, y de cada uno los que quieras", "1 huerto", "Calendario de 14 días"]);
  expect(loQueTrae({ tipos: null, soloFaciles: false, huertos: 3, incluye: [] })).toEqual(["Todos los tipos de árbol", "Hasta 3 huertos"]);
});
