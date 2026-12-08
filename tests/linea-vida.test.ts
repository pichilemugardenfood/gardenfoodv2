import { describe, expect, it } from "vitest";

import { contenidoVigente } from "@/lib/agronomy/contenido";
import {
  avanceTemporada,
  construirLineaVida,
  etapaDelMes,
  parseRangoMeses,
} from "@/lib/agronomy/lineaVida";

describe("parseRangoMeses", () => {
  it("lee rangos simples, cruzados y dobles", () => {
    expect(parseRangoMeses("Ago")).toEqual([7]);
    expect(parseRangoMeses("Jul-Ago")).toEqual([6, 7]);
    expect(parseRangoMeses("Dic-Feb")).toEqual([11, 0, 1]);
    expect(parseRangoMeses("Mar/Ago")).toEqual([7]);
    expect(parseRangoMeses("Todo año")).toBeNull();
    expect(parseRangoMeses("—")).toBeNull();
  });
});

describe("construirLineaVida", () => {
  it("durazno en la zona central: la propuesta A", () => {
    const linea = construirLineaVida({
      brotacion: "Ago",
      floracion: "Sep",
      cuaja: "Sep-Oct",
      cos_ini: "Dic",
      cos_fin: "Feb",
    })!;
    const ids = linea.etapas.map((e) => e.id);
    expect(ids[0]).toBe("receso");
    expect(ids).toContain("madura");
    expect(etapaDelMes(linea, 11)?.id).toBe("madura");
    expect(etapaDelMes(linea, 8)?.id).toBe("flor");
    expect(etapaDelMes(linea, 5)?.id).toBe("receso");
    expect(avanceTemporada(linea, 7, 1, 31)).toBe(0);
  });

  it("cada mes cae en una sola etapa, en todas las especies y macrozonas", () => {
    for (const [especie, zonas] of Object.entries(contenidoVigente()).map(([k, c]) => [k, c.fenologia] as const)) {
      for (const [zona, entrada] of Object.entries(zonas)) {
        if (!entrada) continue;
        const linea = construirLineaVida(entrada, { siempreverde: false });
        if (!linea) continue;
        const todos = linea.etapas.flatMap((e) => e.meses).sort((a, b) => a - b);
        expect(todos, `${especie} / ${zona}`).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
        for (const e of linea.etapas) expect(e.meses.length, `${especie} / ${zona} / ${e.id}`).toBeGreaterThan(0);
      }
    }
  });

  it("siempreverde: no habla de caída de hojas", () => {
    const linea = construirLineaVida(
      { brotacion: "Todo año", floracion: "Sep-Oct", cuaja: "Oct-Nov", cos_ini: "May", cos_fin: "Sep" },
      { siempreverde: true },
    )!;
    expect(linea.etapas.some((e) => /caída de hojas|sin hojas/i.test(e.nombre + e.ver.join(" ")))).toBe(false);
    expect(linea.nota).toBeTruthy();
  });
});
