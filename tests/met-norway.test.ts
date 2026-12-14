import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { agruparAlertas, alertasDesdePronostico, llueve, textoLluvia } from "@/lib/climate/alertas";
import { condicionDe } from "@/lib/climate/condiciones";
import { fraseRiego, riegoDeSemana } from "@/lib/climate/riego";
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
    expect(codigoWmo("sleet")).toBe(68);
    expect(codigoWmo("heavysleet")).toBe(69);
    expect(codigoWmo("lightsleetshowers_day")).toBe(83);
    expect(condicionDe(codigoWmo("sleet")).etiqueta).toBe("Aguanieve");
    expect(condicionDe(codigoWmo("sleet")).helada).toBeUndefined();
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

  const zona = { id: 11, nombre: "Pichilemu Costa", tnMin: 5 } as never;
  const dia = (o: object) => ({ fecha: "2026-10-09", max: 20, min: 9, probLluvia: null, mmLluvia: 0, ...o });

  it("no aconseja saltar el riego si la lluvia no cubre la demanda", () => {
    const [poca] = alertasDesdePronostico({ dias: [dia({ mmLluvia: 1, et0: 5 })], lugar: "x" }, zona);
    expect(poca.detalle).not.toContain("saltear");
    const [harta] = alertasDesdePronostico({ dias: [dia({ mmLluvia: 12, et0: 3 })], lugar: "x" }, zona);
    expect(harta.detalle).toContain("saltear");
    const [sinEt0] = alertasDesdePronostico({ dias: [dia({ mmLluvia: 12, et0: null })], lugar: "x" }, zona);
    expect(sinEt0.detalle).not.toContain("saltear");
  });

  it("varios días de lluvia se resumen con el máximo y el total, no con el primero", () => {
    const alertas = alertasDesdePronostico(
      { dias: [dia({ mmLluvia: 1, et0: 5 }), dia({ fecha: "2026-10-10", mmLluvia: 20, et0: 2 })], lugar: "x" },
      zona,
    );
    const [grupo] = agruparAlertas(alertas.filter((a) => a.tipo === "lluvia"));
    expect(grupo.fechas).toHaveLength(2);
    expect(grupo.detalle).toBe("Hasta 20,0 mm en un día y 21,0 mm en total.");
  });
});

describe("tramos de 6 horas que cruzan la medianoche", () => {
  const entrada = (time: string, temp: number, seis?: { mm: number; max: number; min: number }) => ({
    time,
    data: {
      instant: { details: { air_temperature: temp } },
      ...(seis ? { next_6_hours: { summary: { symbol_code: "rain" }, details: { precipitation_amount: seis.mm, air_temperature_max: seis.max, air_temperature_min: seis.min } } } : {}),
    },
  });
  // Diciembre: Chile va 3 horas detrás de UTC. 00:00Z son las 21:00 del día anterior.
  const serie = {
    properties: {
      timeseries: [
        entrada("2026-12-17T12:00:00Z", 15, { mm: 0, max: 19, min: 15 }), // 09–15 del 17
        entrada("2026-12-17T18:00:00Z", 19, { mm: 0, max: 20, min: 16 }), // 15–21 del 17
        entrada("2026-12-18T00:00:00Z", 16, { mm: 6, max: 16, min: 4 }), // 21 del 17 a 03 del 18
        entrada("2026-12-18T06:00:00Z", 12, { mm: 0, max: 14, min: 11 }), // 03–09 del 18
        entrada("2026-12-18T12:00:00Z", 14),
      ],
    },
  };
  const p = pronosticoDesdeMet(serie, -34.4, -72, new Date("2026-12-17T11:00:00Z"))!;

  it("reparte la lluvia entre los dos días según las horas de cada uno", () => {
    expect(p.dias.map((d) => [d.fecha, d.mmLluvia])).toEqual([["2026-12-17", 3], ["2026-12-18", 3]]);
  });

  it("no le carga a ningún día los extremos de un tramo partido", () => {
    expect(p.dias[0].min).toBe(15);
    expect(p.dias[1].min).toBe(11);
  });
});

describe("riego con días sin evapotranspiración", () => {
  const d = (fecha: string, et0: number | null, mmLluvia = 0) => ({ fecha, max: 22, min: 12, probLluvia: null, mmLluvia, et0 });

  it("un día sin ET₀ queda marcado como no evaluado y el total se declara parcial", () => {
    const dias = riegoDeSemana([d("2026-12-14", null), d("2026-12-15", 4), d("2026-12-16", 4)]);
    expect(dias[0]).toMatchObject({ sinDato: true, riego: 0 });
    expect(dias[1].sinDato).toBeUndefined();
    expect(fraseRiego(dias)).toBe("6,8 mm de riego en 2 días evaluados");
  });

  it("no certifica la semana cuando faltan días", () => {
    const dias = riegoDeSemana([d("2026-12-14", null), d("2026-12-15", 1, 30)]);
    expect(fraseRiego(dias)).toBe("La lluvia cubre la demanda de 1 día evaluado");
    expect(fraseRiego(riegoDeSemana([d("2026-12-14", null)]))).toBe("Sin dato de evapotranspiración");
  });
});
