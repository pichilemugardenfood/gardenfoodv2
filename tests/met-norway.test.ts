import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { alertasDesdePronostico, llueve, textoLluvia } from "@/lib/climate/alertas";
import { codigoWmo, enChile, et0Hargreaves, pronosticoDesdeMet, solDelDia, type RespuestaMet } from "@/lib/climate/met-norway";

// Respuesta real de MET Norway para Pichilemu, pedida el 14-12-2026 a las 18:55 UTC.
const real = JSON.parse(readFileSync("tests/fixtures/met-norway-pichilemu.json", "utf8")) as RespuestaMet;
const AHORA = new Date("2026-12-14T18:30:00Z");
const LAT = -34.387;
const LNG = -72.004;

describe("MET Norway: conversión de una respuesta real", () => {
  const p = pronosticoDesdeMet(real, LAT, LNG, AHORA)!;

  it("entrega siete días desde hoy, en fecha de Chile", () => {
    expect(p.dias).toHaveLength(7);
    expect(p.dias[0].fecha).toBe("2026-12-14");
    expect(p.dias.map((d) => d.fecha)).toEqual([...p.dias.map((d) => d.fecha)].sort());
    for (const d of p.dias) {
      expect(d.max).toBeGreaterThanOrEqual(d.min);
      expect(d.min).toBeGreaterThan(-10);
      expect(d.max).toBeLessThan(45);
      expect(d.probLluvia).toBeNull();
      expect(d.mmLluvia).toBeGreaterThanOrEqual(0);
      expect(d.codigo).not.toBeNull();
    }
  });

  it("las condiciones de ahora salen de la primera entrada, con viento en km/h", () => {
    expect(p.actual).toMatchObject({ temp: 20.5, sensacion: 20.5, humedad: 72, lluvia: 0, codigo: 0 });
    expect(p.actual!.viento).toBeCloseTo(31.3, 1);
  });

  it("las próximas 24 horas van en hora de Chile", () => {
    expect(p.horas).toHaveLength(24);
    expect(p.horas![0].hora).toBe("2026-12-14T15");
    expect(p.horas![0].probLluvia).toBeNull();
    expect(p.horas![0].mmLluvia).toBe(0);
  });

  it("estima la ET₀ de los días completos y no la del día ya empezado", () => {
    expect(p.dias[0].et0).toBeNull();
    for (const d of p.dias.slice(1)) {
      expect(d.et0).toBeGreaterThan(1);
      expect(d.et0).toBeLessThan(9);
    }
  });

  it("el UV máximo solo aparece en los días con datos por hora al mediodía", () => {
    expect(p.dias[0].uv).toBeGreaterThan(8);
    expect(p.dias[1].uv).toBeGreaterThan(8);
    for (const d of p.dias.slice(3)) expect(d.uv).toBeNull();
  });

  it("calcula amanecer y atardecer de diciembre en Pichilemu", () => {
    expect(p.dias[0].amanecer).toMatch(/^2026-12-14T06:[2-4]\d$/);
    expect(p.dias[0].atardecer).toMatch(/^2026-12-14T2[01]:[0-5]\d$/);
  });

  it("sin datos devuelve null", () => {
    expect(pronosticoDesdeMet({}, LAT, LNG, AHORA)).toBeNull();
    expect(pronosticoDesdeMet({ properties: { timeseries: [] } }, LAT, LNG, AHORA)).toBeNull();
  });
});

describe("MET Norway: piezas", () => {
  it("traduce los símbolos a códigos WMO", () => {
    expect(codigoWmo("clearsky_day")).toBe(0);
    expect(codigoWmo("fair_night")).toBe(1);
    expect(codigoWmo("partlycloudy_day")).toBe(2);
    expect(codigoWmo("cloudy")).toBe(3);
    expect(codigoWmo("fog")).toBe(45);
    expect(codigoWmo("lightrain")).toBe(61);
    expect(codigoWmo("rain")).toBe(63);
    expect(codigoWmo("heavyrain")).toBe(65);
    expect(codigoWmo("rainshowers_day")).toBe(81);
    expect(codigoWmo("heavyrainshowersandthunder_night")).toBe(95);
    expect(codigoWmo("lightsnow")).toBe(71);
    expect(codigoWmo("sleet")).toBe(66);
    expect(codigoWmo(undefined)).toBeNull();
    expect(codigoWmo("algo_nuevo")).toBeNull();
  });

  it("la hora de Chile respeta el horario de verano y el de invierno", () => {
    expect(enChile(new Date("2026-12-14T18:00:00Z"))).toMatchObject({ fecha: "2026-12-14", hora: "15" });
    expect(enChile(new Date("2026-07-01T02:00:00Z"))).toMatchObject({ fecha: "2026-06-30", hora: "22" });
  });

  it("Hargreaves da valores razonables en verano e invierno", () => {
    const verano = et0Hargreaves(12, 30, -34.4, "2026-01-15");
    const invierno = et0Hargreaves(4, 14, -34.4, "2026-07-15");
    expect(verano).toBeGreaterThan(5);
    expect(verano).toBeLessThan(9);
    expect(invierno).toBeGreaterThan(0.5);
    expect(invierno).toBeLessThan(2.5);
    expect(et0Hargreaves(10, 10, -34.4, "2026-01-15")).toBe(0);
  });

  it("donde el sol no se pone no inventa horas", () => {
    expect(solDelDia(-80, 0, "2026-12-21")).toBeNull();
    expect(solDelDia(-34.4, -72, "2026-06-21")).not.toBeNull();
  });
});

describe("lluvia sin probabilidad: se decide con los milímetros", () => {
  it("un día cuenta como lluvioso desde 1 mm", () => {
    expect(llueve({ probLluvia: null, mmLluvia: 0.9 })).toBe(false);
    expect(llueve({ probLluvia: null, mmLluvia: 1 })).toBe(true);
    expect(llueve({ probLluvia: 70, mmLluvia: 0 })).toBe(true);
    expect(llueve({ probLluvia: 20, mmLluvia: 12 })).toBe(false);
  });

  it("muestra mm o porcentaje según lo que haya", () => {
    expect(textoLluvia({ probLluvia: null, mmLluvia: 3.52 })).toBe("3,5 mm");
    expect(textoLluvia({ probLluvia: 80 })).toBe("80%");
  });

  it("la alerta de lluvia habla de milímetros", () => {
    const zona = { id: 11, nombre: "Pichilemu Costa", estacion: "", tMinAbs: -2, tMaxAbs: 30, precipAnual: 600 };
    const dia = { fecha: "2026-10-09", max: 16, min: 9, probLluvia: null, mmLluvia: 12.4 };
    const lluvia = alertasDesdePronostico({ dias: [dia], lugar: "x" }, zona as never).find((a) => a.tipo === "lluvia");
    expect(lluvia?.detalle).toContain("12,4 mm previstos");
    expect(lluvia?.severidad).toBe("media");
  });
});
