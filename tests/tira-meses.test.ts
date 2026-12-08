import { describe, expect, it } from "vitest";

import { mesesDeTexto, rangoLegible, tiraDeEspecie } from "@/lib/landing/tira";

describe("tira de 12 meses", () => {
  it("lee rangos simples, sueltos y con vuelta de año", () => {
    expect([...mesesDeTexto("Jun-Jul")]).toEqual([5, 6]);
    expect([...mesesDeTexto("Sep o Mar")].sort((a, b) => a - b)).toEqual([2, 8]);
    expect([...mesesDeTexto("Nov-Ene")]).toEqual([10, 11, 0]);
    expect(mesesDeTexto("Primer año").size).toBe(0);
  });

  it("devuelve un rango legible empezando por el mes correcto", () => {
    expect(rangoLegible(new Set([11, 0, 1]))).toBe("Dic–Feb");
    expect(rangoLegible(new Set([8]))).toBe("Sep");
    expect(rangoLegible(new Set())).toBeNull();
  });

  it("arma la tira del duraznero desde ficha y fenología", () => {
    const t = tiraDeEspecie("Duraznero");
    expect(t.meses).toHaveLength(12);
    expect(t.poda).toBe("Jun–Jul");
    expect(t.cosecha).toBe("Dic–Feb");
    expect(t.meses[11].cosecha).toBe(true);
  });

  it("no rompe con una especie sin datos", () => {
    const t = tiraDeEspecie("NoExiste");
    expect(t.meses.every((m) => !m.poda && !m.flor && !m.cosecha)).toBe(true);
  });
});
