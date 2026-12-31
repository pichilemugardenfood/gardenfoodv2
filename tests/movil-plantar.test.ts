import { describe, expect, it } from "vitest";
import { especiesParaPlantar } from "@/lib/movil/plantar";
import { SIN_TOPE_DE_ESPECIES } from "@/lib/planes/logica";

const de = (l: ReturnType<typeof especiesParaPlantar>, e: string) => l.find((x) => x.especie === e)!;

describe("qué se puede plantar desde la app", () => {
  it("trae las 30 especies y deja al final las que no se dan ahí", () => {
    const l = especiesParaPlantar("Rengo", SIN_TOPE_DE_ESPECIES);
    expect(l).toHaveLength(30);
    expect(de(l, "Duraznero").seDa).toBe("si");
    expect(de(l, "Limonero").seDa).toBe("no");
    const primeraQueNo = l.findIndex((e) => e.seDa === "no");
    expect(l.slice(primeraQueNo).every((e) => e.seDa === "no")).toBe(true);
  });

  it("con el cupo lleno solo quedan abiertas las suyas, y van primero", () => {
    const l = especiesParaPlantar("Pichilemu", { limite: 2, elegidas: ["Ciruelo", "Limonero"], soloFaciles: true });
    expect(l.slice(0, 2).map((e) => e.especie)).toEqual(["Ciruelo", "Limonero"]);
    expect(l.filter((e) => !e.cerrada).map((e) => e.especie).sort()).toEqual(["Ciruelo", "Limonero"]);
    expect(de(l, "Duraznero").cerrada).toBe("cupo");
    expect(de(l, "Palto").cerrada).toBe("dificultad");
  });

  it("sin comuna no bloquea por zona: sería inventar", () => {
    expect(especiesParaPlantar(null, SIN_TOPE_DE_ESPECIES).every((e) => e.seDa === null)).toBe(true);
  });
});
