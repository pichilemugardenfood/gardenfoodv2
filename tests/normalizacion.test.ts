import { describe, expect, it } from "vitest";
import { zonaDesdeClima } from "@/lib/agronomy/catalogo";
import { claveRegion, ubicacionDeComuna } from "@/lib/agronomy/comunas";
import { audienceMatchesTargeting } from "@/lib/ads/targeting";

const fila = { zona_agro_id: 1, zona_agro: "Arica", region: "Arica y Parinacota", tipo_clima: "Desértico", estacion_agromet: "X" };

describe("zona armada desde fact_clima_zona", () => {
  it("arma los textos igual que las antiguas columnas de texto", () => {
    const z = zonaDesdeClima(fila, { t_max_enero_c: 27, t_min_julio_c: 12, precipitacion_anual_mm: 1, horas_frio_min: 0, horas_frio_max: 50, heladas_dias_min: 0, heladas_dias_max: 0, riesgo_sequia: "Extremo", t_min_absoluta_c: 5 });
    expect(z).toMatchObject({ id: 1, txMax: 27, tnMin: 12, pp: 1, hf: "0–50", heladas: "Sin heladas", sequia: "Extremo", tMinAbsoluta: 5 });
  });
  it("con heladas muestra el rango en días", () => {
    expect(zonaDesdeClima(fila, { heladas_dias_min: 15, heladas_dias_max: 35 }).heladas).toBe("15–35 días");
  });
  it("sin fila de clima no inventa valores", () => {
    expect(zonaDesdeClima(fila, undefined)).toMatchObject({ hf: "", heladas: "", txMax: 0 });
  });
});

describe("región y zona deducidas de la comuna", () => {
  it("salen del catálogo, también con nombres antiguos", () => {
    expect(ubicacionDeComuna("Pichilemu")).toEqual({ comuna: "Pichilemu", region: "O'Higgins", zonaId: 11 });
    expect(ubicacionDeComuna("Llay-Llay")?.comuna).toBe("Llaillay");
    expect(ubicacionDeComuna(null)).toBeNull();
  });
  it("las regiones escritas distinto en código y base comparan igual", () => {
    expect(claveRegion("Metropolitana")).toBe(claveRegion("Metropolitana de Santiago"));
    expect(claveRegion("Araucanía")).toBe(claveRegion("La Araucanía"));
    expect(claveRegion("Maule")).not.toBe(claveRegion("Ñuble"));
  });
  it("un patrocinio a «Metropolitana» llega a un perfil de «Metropolitana de Santiago»", () => {
    const aud = { commercialSegments: null, purchasingPowerTier: null, primaryInterestCrop: null, region: "Metropolitana de Santiago", comuna: "Santiago" };
    expect(audienceMatchesTargeting({ region: ["Metropolitana"] }, aud)).toBe(true);
    expect(audienceMatchesTargeting({ region: ["Maule"] }, aud)).toBe(false);
  });
});
