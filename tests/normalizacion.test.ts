import { describe, expect, it } from "vitest";
import { zonaDesdeClima } from "@/lib/agronomy/catalogo";
import { claveRegion, nombreCortoRegion, ordenRegion, ubicacionDeComuna } from "@/lib/agronomy/comunas";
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

import { BASE_GENERADA } from "@/lib/agronomy/base.generado";
import { FIRMA_GENERADA, firmaBaseAgro, firmaDe, usarBaseAgro, viabilidades } from "@/lib/agronomy/base";
import { buscarComuna, getZonaIdDeComuna } from "@/lib/agronomy/comunas";
import { centroideDe, comunaMasCercana } from "@/lib/agronomy/centroides";
import { evaluarEspecieEnZona } from "@/lib/agronomy/aptitud";

describe("datos vigentes de la base", () => {
  it("la copia generada trae las 346 comunas y la matriz completa", () => {
    expect(BASE_GENERADA.comunas).toHaveLength(346);
    expect(Object.values(BASE_GENERADA.viabilidad).reduce((n, z) => n + Object.keys(z).length, 0)).toBe(600);
    expect(firmaBaseAgro()).toBe(FIRMA_GENERADA);
  });

  it("si la base cambia, toda la app ve el cambio; con la misma firma no hace nada", () => {
    const editada = structuredClone(BASE_GENERADA);
    editada.viabilidad["Palto"][11] = ["si", "prueba"];
    const pich = editada.comunas.findIndex((c) => c[0] === "Pichilemu");
    editada.comunas[pich] = ["Pichilemu", "O'Higgins", 10, -34.39, -72.0];
    try {
      usarBaseAgro(editada);
      expect(firmaBaseAgro()).toBe(firmaDe(editada));
      expect(viabilidades()["Palto"][11]).toEqual({ v: "si", razon: "prueba" });
      expect(getZonaIdDeComuna("Pichilemu")).toBe(10);
      expect(buscarComuna("pichilemu")?.zonaId).toBe(10);
      expect(centroideDe("Pichilemu")).toEqual({ lat: -34.39, lng: -72.0 });
      expect(comunaMasCercana({ lat: -34.39, lng: -72.0 })).toBe("Pichilemu");
      usarBaseAgro(structuredClone(editada));
      expect(firmaBaseAgro()).toBe(firmaDe(editada));
    } finally {
      usarBaseAgro(BASE_GENERADA);
    }
    expect(firmaBaseAgro()).toBe(FIRMA_GENERADA);
    expect(getZonaIdDeComuna("Pichilemu")).toBe(11);
  });

  it("ignora datos con otra forma (caché anterior a un cambio de formato)", () => {
    const vieja = structuredClone(BASE_GENERADA) as Partial<typeof BASE_GENERADA>;
    delete vieja.regiones;
    usarBaseAgro(vieja as typeof BASE_GENERADA, "otra-firma");
    expect(firmaBaseAgro()).toBe(FIRMA_GENERADA);
    expect(ordenRegion("Metropolitana de Santiago")).toBe(6);
    expect(nombreCortoRegion("La Araucanía")).toBe("Araucanía");
  });

  // Las comunas con clima propio (0065) no usan la matriz por zona; las que no
  // lo tienen, como Isla de Pascua, sí.
  it("la aptitud de una comuna sin clima propio usa la matriz vigente", () => {
    const zona = BASE_GENERADA.comunas.find((c) => c[0] === "Isla de Pascua")![2];
    const antes = BASE_GENERADA.viabilidad["Manzano"][zona][0] === "no";
    expect(evaluarEspecieEnZona("Manzano", "Isla de Pascua").bloqueada).toBe(antes);
    const editada = structuredClone(BASE_GENERADA);
    editada.viabilidad["Manzano"][zona] = [antes ? "si" : "no", "prueba"];
    try {
      usarBaseAgro(editada);
      expect(evaluarEspecieEnZona("Manzano", "Isla de Pascua").bloqueada).toBe(!antes);
    } finally {
      usarBaseAgro(BASE_GENERADA);
    }
  });
});

describe("guía de fertilización desde la base", () => {
  it("las especies se cruzan por dbKey: arándano, vid y mora tienen guía", async () => {
    const { tieneFertilizacion, cosechaTipicaAdulta, guiaRegional } = await import("@/lib/agronomy/fertilizacion");
    for (const k of ["Arandano", "Vid", "Mora"]) {
      expect(tieneFertilizacion(k)).toBe(true);
      expect(cosechaTipicaAdulta(k)).toBeGreaterThan(0);
      expect(guiaRegional(k, "Santiago-RM", "suelo")?.momentos.length).toBeGreaterThan(0);
    }
  });

  it("la macrozona de cada región sale de dim_regiones (Aysén y Magallanes → Sur)", async () => {
    const { regionGuiaDeRegion, regionesGuia } = await import("@/lib/agronomy/fertilizacion");
    expect(regionesGuia()[2]).toBe("Santiago-RM");
    expect(regionGuiaDeRegion("Metropolitana")).toBe("Santiago-RM");
    expect(regionGuiaDeRegion("Metropolitana de Santiago")).toBe("Santiago-RM");
    expect(regionGuiaDeRegion("Aysén")).toBe("Sur (Araucanía-Los Lagos)");
    expect(regionGuiaDeRegion("Magallanes")).toBe("Sur (Araucanía-Los Lagos)");
    expect(regionGuiaDeRegion("Arica y Parinacota")).toBe("Norte (Atacama-Coquimbo)");
    expect(regionGuiaDeRegion("Bio Bío")).toBe("Transición (Ñuble-Biobío)");
    expect(regionGuiaDeRegion("Narnia")).toBeNull();
  });

  it("la guía de la base reemplaza a la copia generada", async () => {
    const { usarFertilizacion, fertilizacionVigente, cosechaTipicaAdulta } = await import("@/lib/agronomy/fertilizacion");
    const { FERTILIZACION_GENERADA } = await import("@/lib/agronomy/fertilizacion.generado");
    const { vigente } = await import("@/lib/agronomy/vigente");
    const editada = structuredClone(FERTILIZACION_GENERADA);
    editada.especies["Palto"].cosecha = 999;
    usarFertilizacion(editada);
    expect(cosechaTipicaAdulta("Palto")).toBe(999);
    usarFertilizacion(FERTILIZACION_GENERADA);
    expect(fertilizacionVigente().especies["Palto"].cosecha).toBe(FERTILIZACION_GENERADA.especies["Palto"].cosecha);
    expect(vigente.fertilizacion()).not.toBeNull();
  });
});
