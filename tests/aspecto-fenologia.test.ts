import { describe, expect, it } from "vitest";

import { ASPECTO_FENOLOGIA } from "@/lib/agronomy/aspectoFenologia";
import { ESPECIES } from "@/lib/agronomy/especies";

describe("aspecto de fenología por especie", () => {
  it("cada especie del catálogo tiene su propio dibujo", () => {
    const sin = ESPECIES.map((e) => e.slug).filter((s) => !ASPECTO_FENOLOGIA[s]);
    expect(sin).toEqual([]);
  });

  it("no hay dibujos de especies que no existen", () => {
    const slugs = new Set(ESPECIES.map((e) => e.slug));
    expect(Object.keys(ASPECTO_FENOLOGIA).filter((s) => !slugs.has(s))).toEqual([]);
  });

  it("las flores de pétalos dicen cuántos tienen", () => {
    for (const [slug, a] of Object.entries(ASPECTO_FENOLOGIA)) {
      if (a.flor.forma === "petalos") expect(a.flor.petalos, slug).toBeGreaterThanOrEqual(3);
    }
  });
});
