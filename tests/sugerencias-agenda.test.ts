import { describe, expect, it } from "vitest";
import { dondeEsta, fraseRiego, gruposPlantados, origenDe } from "@/lib/calendario/especies-plantadas";

const huertos = [
  { id: "h1", nombre: "Casa" },
  { id: "h2", nombre: "Parcela" },
];

describe("lo plantado, por huerto y especie", () => {
  const grupos = gruposPlantados(
    [
      { especie: "duraznero", cantidad: 2, huertoId: "h1" },
      { especie: "duraznero", cantidad: 1, huertoId: "h1" },
      { especie: "duraznero", cantidad: 4, huertoId: "h2" },
      { especie: "limonero", cantidad: 1, huertoId: null },
      { especie: "ciruelo", cantidad: 1, huertoId: "borrado" },
    ],
    huertos,
  );

  it("separa la misma especie cuando está en dos huertos", () => {
    expect(grupos.map((g) => [g.especie, g.huerto, g.total])).toEqual([
      ["duraznero", "Casa", 3],
      ["duraznero", "Parcela", 4],
      ["limonero", null, 1],
      ["ciruelo", null, 1],
    ]);
    expect(dondeEsta(grupos[0])).toBe("3 árboles · Casa");
    expect(dondeEsta(grupos[2])).toBe("1 árbol");
  });

  it("identifica la sugerencia por huerto y conserva el formato anterior sin huerto", () => {
    expect(origenDe(grupos[0], "riego")).toBe("duraznero-riego@h1");
    expect(origenDe(grupos[2], "sanidad")).toBe("limonero-sanidad");
  });

  it("sin árboles no hay nada que sugerir", () => {
    expect(gruposPlantados([], huertos)).toEqual([]);
  });
});

describe("frase de riego", () => {
  const r = (litros: number, cadaDias: number, horasGoteo: number | null = null) => ({
    litros,
    cadaDias,
    baldes: litros / 10,
    horasGoteo,
  });

  it("un valor cuando todos los árboles piden lo mismo", () => {
    expect(fraseRiego([r(18, 5), r(18, 5)], { metodo: null })).toBe("18 litros por árbol, cada 5 días.");
  });

  it("un rango cuando difieren por tamaño", () => {
    expect(fraseRiego([r(12, 4), r(30, 6)], { metodo: "balde" })).toBe(
      "Entre 12 y 30 litros por árbol, cada 4 a 6 días.",
    );
  });

  it("traduce a baldes u horas de goteo según cómo riega", () => {
    expect(fraseRiego([r(25, 3)], { metodo: "balde" })).toBe(
      "25 litros por árbol, cada 3 días (unos 2,5 baldes de 10 L).",
    );
    expect(fraseRiego([r(24, 3, 1.5)], { metodo: "goteo" })).toBe(
      "24 litros por árbol, cada 3 días (unas 1,5 h de goteo).",
    );
  });

  it("sin cálculo no inventa una frase", () => {
    expect(fraseRiego([], { metodo: null })).toBeNull();
    expect(fraseRiego([r(0, 20)], { metodo: null })).toBeNull();
  });
});
