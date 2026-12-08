import { describe, expect, it } from "vitest";
import {
  ESPECIES,
  comunasCatalogo,
  buscarComuna,
  viabilidades,
  fichaDe,
  getEspeciesPorZona,
  getCalendarioPorMes,
  getTareasDelMes,
  getAlertasDelMes,
  getViabilidad,
  getMacrozona,
} from "@/lib/agronomy";
import { ZONAS, zonaDeComuna } from "./helpers/zonas-desde-csv";

describe("agronomy data layer", () => {
  it("tiene 20 zonas agroclimáticas", () => {
    expect(Object.keys(ZONAS)).toHaveLength(20);
  });

  it("tiene las 346 comunas oficiales de Chile (SUBDERE DPA)", () => {
    expect(comunasCatalogo()).toHaveLength(346);
    expect(new Set(comunasCatalogo().map((c) => c.comuna)).size).toBe(346);
  });

  it("cada comuna aporta al flujo: su zona tiene perfil climático, viabilidad y macrozona", () => {
    for (const comuna of comunasCatalogo()) {
      const zona = ZONAS[comuna.zonaId];
      expect(zona, `${comuna.comuna}: zona ${comuna.zonaId} sin perfil climático`).toBeTruthy();
      expect(zona.txMax).toBeGreaterThan(0);
      expect(
        buscarComuna(comuna.comuna),
        `${comuna.comuna}: no se encuentra por nombre`,
      ).toBeTruthy();
      expect(getMacrozona(comuna.zonaId), `${comuna.comuna}: sin macrozona`).toBeTruthy();
      for (const especie of ESPECIES) {
        expect(
          viabilidades()[especie.dbKey]?.[comuna.zonaId],
          `${especie.dbKey} en ${comuna.comuna} (zona ${comuna.zonaId}): sin viabilidad`,
        ).toBeTruthy();
      }
    }
  });

  it("tiene un catálogo de 30 especies", () => {
    expect(ESPECIES).toHaveLength(30);
    expect(ESPECIES.every((e) => e.slug && e.dbKey)).toBe(true);
  });

  it("cada especie tiene calendario de 12 meses", () => {
    for (const especie of ESPECIES) {
      expect(fichaDe(especie.dbKey), especie.dbKey).toBeTruthy();
      expect(fichaDe(especie.dbKey)!.cal).toHaveLength(12);
    }
  });

  it("todas las especies tienen los 12 meses en su calendario", () => {
    const MESES = [
      "Enero",
      "Febrero",
      "Marzo",
      "Abril",
      "Mayo",
      "Junio",
      "Julio",
      "Agosto",
      "Septiembre",
      "Octubre",
      "Noviembre",
      "Diciembre",
    ];
    for (const especie of ESPECIES) {
      const meses = fichaDe(especie.dbKey)!.cal.map((m) => m.mes);
      expect([...meses].sort()).toEqual([...MESES].sort());
    }
  });

  it("resuelve la zona desde una comuna conocida", () => {
    // El nombre sale de `dim_zonas_agro` y es «Santiago Sur-Buin», sin
    // espacios alrededor del guion. Antes venía del TS autogenerado, que
    // escribía «Santiago Sur - Buin». Es el único texto de zona que cambia
    // en pantalla, y cambia porque manda el Excel. Ver `tests/zonas-catalogo
    // .test.ts`, que deja los tres nombres problemáticos anotados.
    expect(zonaDeComuna("Pirque")?.nombre).toBe("Santiago Sur-Buin");
    expect(zonaDeComuna("Rancagua")?.id).toBe(10);
  });

  it("cae a zona neutra por defecto con comuna desconocida", () => {
    expect(zonaDeComuna("Comuna Inventada")).not.toBeNull();
    expect(zonaDeComuna(undefined)).not.toBeNull();
  });

  it("muestra la muestra de la matriz de viabilidad", () => {
    expect(getViabilidad("Duraznero", 7)).toBe("si");
    expect(getViabilidad("Duraznero", 1)).toBe("no");
    expect(getViabilidad("Arandano", 18)).toBe("si");
    expect(getViabilidad("Palto", 1)).toBe("riesgo");
  });

  it("la matriz cubre las 30 especies para toda zona", () => {
    const zonas = Object.keys(ZONAS).map(Number);
    for (const especie of ESPECIES) {
      for (const zona of zonas) {
        expect(viabilidades()[especie.dbKey], `${especie.dbKey} z${zona}`).toHaveProperty(
          String(zona),
        );
      }
    }
  });

  it("getEspeciesPorZona clasifica si/riesgo/no", () => {
    const result = getEspeciesPorZona(7);
    expect(result.si.length + result.riesgo.length + result.no.length).toBe(30);
    expect(result.si.length).toBeGreaterThan(0);
  });

  it("getTareasDelMes excluye tareas marcadas como ninguna", () => {
    const enero = getTareasDelMes("Duraznero", "Enero");
    expect(enero.some((t) => t.tipo === "riego")).toBe(true);
    const julio = getTareasDelMes("Duraznero", "Julio");
    expect(julio.some((t) => t.tipo === "nutricion")).toBe(false);
  });

  it("getCalendarioPorMes devuelve entrada para un mes específico", () => {
    const julio = getCalendarioPorMes("Duraznero", "Julio");
    expect(julio?.etapa).toBe("Reposo / Poda");
    expect(julio?.alerta).toBe("Realizar poda de producción");
  });

  it("getAlertasDelMes devuelve la alerta estacional", () => {
    const alerta = getAlertasDelMes("Duraznero", "Julio");
    expect(alerta?.alerta).toContain("poda");
  });

  it("mapea zonas a macrozonas fenológicas", () => {
    expect(getMacrozona(7)).toBe("Santiago-RM");
    expect(getMacrozona(20)).toBe("Sur");
  });

  it("getEspeciesPorZona(7) clasifica las 30 especies", () => {
    const { si, riesgo, no } = getEspeciesPorZona(7);
    expect(si.length + riesgo.length + no.length).toBe(30);
  });

  it("buscarComuna es case-insensitive", async () => {
    const { buscarComuna } = await import("@/lib/agronomy/comunas");
    expect(buscarComuna("la florida")?.zonaId).toBe(8);
    expect(buscarComuna("La Florida")?.zonaId).toBe(8);
    expect(buscarComuna("Comuna Inexistente")).toBeNull();
  });
});