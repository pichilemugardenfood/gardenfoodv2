import { describe, expect, it } from "vitest";

import { ESPECIES, getFicha } from "@/lib/agronomy";
import { conArticulo, deEspecie, mesesLegibles, resumenEspecie } from "@/lib/agronomy/resumenEspecie";

describe("resumen público de la especie", () => {
  it("escribe los meses completos", () => {
    expect(mesesLegibles("Jun-Ago (reposo)")).toBe("junio a agosto (reposo)");
    expect(mesesLegibles("Feb (Gala temprana) a May")).toBe("febrero (Gala temprana) a mayo");
    expect(mesesLegibles("Todo el año")).toBe("Todo el año");
  });

  it("pone el artículo que corresponde", () => {
    expect(conArticulo("Duraznero")).toBe("el duraznero");
    expect(conArticulo("Higuera")).toBe("la higuera");
    expect(conArticulo("Vid")).toBe("la vid");
    expect(conArticulo("Papayo chileno")).toBe("el papayo chileno");
    expect(deEspecie("Manzano")).toBe("del manzano");
    expect(deEspecie("Mora")).toBe("de la mora");
  });

  it("cada especie del catálogo responde poda, riego y cosecha", () => {
    for (const e of ESPECIES) {
      const ficha = getFicha(e.dbKey);
      expect(ficha, e.slug).toBeTruthy();
      const preguntas = resumenEspecie(e.nombre, ficha!).map((p) => p.pregunta).join(" ");
      expect(preguntas, e.slug).toMatch(/se poda/);
      expect(preguntas, e.slug).toMatch(/se riega/);
      expect(preguntas, e.slug).toMatch(/se cosecha/);
    }
  });

  it("ninguna respuesta queda vacía ni con valores sin dato", () => {
    for (const e of ESPECIES) {
      for (const p of resumenEspecie(e.nombre, getFicha(e.dbKey)!)) {
        expect(p.respuesta.length, `${e.slug}: ${p.pregunta}`).toBeGreaterThan(15);
        expect(p.respuesta, `${e.slug}: ${p.pregunta}`).not.toMatch(/undefined|null|: \.|\(\)/);
      }
    }
  });
});
