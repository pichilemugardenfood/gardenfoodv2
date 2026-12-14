import { describe, expect, it } from "vitest";

import { deResultado, esLunes, huertoDeOrigen, primerDia, resumir, semanaDe, sumarMeses, tocaAvisoDeLunes } from "@/lib/bitacora/logica";

describe("bitácora de actividades", () => {
  it("resume los tres datos y el cumplimiento de lo ya vencido", () => {
    const r = resumir([
      { resultado: "hecha" }, { resultado: "hecha" }, { resultado: "hecha" },
      { resultado: "no_hecha" },
      { resultado: "no_agendada" }, { resultado: "no_agendada" },
      { resultado: "por_hacer" },
    ]);
    expect(r).toEqual({ hechas: 3, noHechas: 1, porHacer: 1, noAgendadas: 2, cumplimiento: 75 });
  });

  it("sin nada vencido no inventa un cumplimiento", () => {
    expect(resumir([{ resultado: "por_hacer" }, { resultado: "no_agendada" }]).cumplimiento).toBeNull();
    expect(resumir([]).cumplimiento).toBeNull();
  });

  it("ordena por día y deja las sin día por especie", () => {
    const lista = [
      { resultado: "hecha" as const, fecha: "2026-12-10", especie: "Palto" },
      { resultado: "hecha" as const, fecha: "2026-12-03", especie: "Cerezo" },
      { resultado: "no_agendada" as const, fecha: null, especie: "Palto" },
      { resultado: "no_agendada" as const, fecha: null, especie: "Cerezo" },
    ];
    expect(deResultado(lista, "hecha").map((a) => a.fecha)).toEqual(["2026-12-03", "2026-12-10"]);
    expect(deResultado(lista, "no_agendada").map((a) => a.especie)).toEqual(["Cerezo", "Palto"]);
  });

  it("maneja meses y cambios de año", () => {
    expect(primerDia("2026-12-14")).toBe("2026-12-01");
    expect(primerDia("2026-12")).toBe("2026-12-01");
    expect(sumarMeses("2026-12", 1)).toBe("2027-01");
    expect(sumarMeses("2026-01", -2)).toBe("2025-11");
  });

  it("saca el huerto del identificador de la sugerencia", () => {
    expect(huertoDeOrigen("Cerezo-riego@3f2b8c1a-1111-4222-8333-444455556666")).toBe("3f2b8c1a-1111-4222-8333-444455556666");
    expect(huertoDeOrigen("Cerezo-riego")).toBeNull();
    expect(huertoDeOrigen("Cerezo-riego@otra-cosa")).toBeNull();
  });
});

describe("aviso de comienzo de semana", () => {
  it("reconoce los lunes", () => {
    expect(esLunes("2026-12-14")).toBe(true);
    for (const d of ["2026-12-13", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19"]) expect(esLunes(d)).toBe(false);
  });

  it("la semana va de lunes a domingo, también entre dos meses o años", () => {
    expect(semanaDe("2026-12-14")).toEqual({ lunes: "2026-12-14", domingo: "2026-12-20" });
    expect(semanaDe("2026-12-20")).toEqual({ lunes: "2026-12-14", domingo: "2026-12-20" });
    expect(semanaDe("2027-01-01")).toEqual({ lunes: "2026-12-28", domingo: "2027-01-03" });
  });

  it("solo aparece un lunes sin tareas esa semana y con algo que sugerir", () => {
    expect(tocaAvisoDeLunes("2026-12-14", 0, 6)).toBe(true);
    expect(tocaAvisoDeLunes("2026-12-14", 1, 6)).toBe(false);
    expect(tocaAvisoDeLunes("2026-12-14", 0, 0)).toBe(false);
    for (const d of ["2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"]) {
      expect(tocaAvisoDeLunes(d, 0, 6)).toBe(false);
    }
  });
});
