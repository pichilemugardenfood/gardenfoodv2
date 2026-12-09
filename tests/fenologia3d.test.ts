import { describe, expect, it } from "vitest";

import {
  INICIO_MES,
  caidaDeHoja,
  diaDelAnio,
  estacionDe,
  estadoArbol,
  frutoEnArbol,
  hitosDe,
  intensidadRiego,
  semanaDe,
  solDe,
  ventanasDe,
  verdorPasto,
} from "@/lib/landing/fenologia3d";
import type { MarcaMes } from "@/lib/landing/tira";

// La tira del duraznero en la zona central, tal como sale de la base:
// poda Jun–Jul, flor Sep, cosecha Dic–Feb.
const TIRA: MarcaMes[] = Array.from({ length: 12 }, (_, i) => ({
  poda: i === 5 || i === 6,
  flor: i === 8,
  cosecha: i === 11 || i <= 1,
}));
const V = ventanasDe(TIRA);
const H = hitosDe(V);
const medio = (mes: number) => INICIO_MES[mes] + 15;
const en = (mes: number) => estadoArbol(medio(mes), V, H);

describe("ventanas desde la tira", () => {
  it("toma las fechas de la base, no valores fijos", () => {
    expect(V.florInicio).toBe(INICIO_MES[8]);
    expect(V.cosechaInicio).toBeGreaterThanOrEqual(INICIO_MES[11]);
    expect(V.podaCentro).toBeGreaterThan(INICIO_MES[6]);
    expect(V.podaCentro).toBeLessThan(INICIO_MES[7]);
  });

  it("sigue a una especie que florece en otro mes", () => {
    const otra = TIRA.map((m, i) => ({ ...m, flor: i === 9 }));
    expect(ventanasDe(otra).florInicio).toBe(INICIO_MES[9]);
  });
});

describe("el año del duraznero", () => {
  it("en julio está en reposo: sin hoja, sin flor, sin fruto", () => {
    const e = en(6);
    expect(e.flor).toBe(0);
    expect(caidaDeHoja(e.t, H, 0.5)).toBe(1);
    expect(frutoEnArbol(e.t, H, 0.5)).toBe(0);
  });

  it("florece en septiembre, antes de echar la hoja", () => {
    const e = en(8);
    expect(e.flor).toBeGreaterThan(0.9);
    expect(e.hoja).toBeLessThan(0.2);
  });

  it("en noviembre tiene hoja completa y fruto ya raleado", () => {
    const e = en(10);
    expect(e.hoja).toBe(1);
    expect(e.flor).toBe(0);
    expect(e.cuaja).toBe(1);
    expect(e.raleo).toBe(1);
    expect(e.color).toBeLessThan(0.2);
  });

  it("en enero el fruto está maduro y a media cosecha", () => {
    const e = en(0);
    expect(e.color).toBe(1);
    expect(e.tamano).toBeGreaterThan(0.95);
    expect(frutoEnArbol(e.t, H, 0.05)).toBe(0);
    expect(frutoEnArbol(e.t, H, 0.95)).toBe(1);
  });

  it("en marzo ya no queda fruto y la hoja sigue verde", () => {
    const e = en(2);
    expect(frutoEnArbol(e.t, H, 0.99)).toBe(0);
    expect(e.otono).toBe(0);
    expect(caidaDeHoja(e.t, H, 0.5)).toBe(0);
  });

  it("la hoja amarillea en abril-mayo y cae después", () => {
    expect(en(4).otono).toBeGreaterThan(0.8);
    expect(caidaDeHoja(en(3).t, H, 0)).toBe(0);
    expect(caidaDeHoja(en(5).t, H, 1)).toBe(1);
  });

  it("la poda de julio corta las ramillas y rebrotan en primavera", () => {
    expect(en(5).ramilla).toBe(1);
    expect(estadoArbol(INICIO_MES[7] + 5, V, H).ramilla).toBe(0);
    expect(en(9).ramilla).toBeGreaterThan(0);
    expect(en(0).ramilla).toBe(1);
  });

  it("no da saltos de un día al siguiente, tampoco al dar la vuelta al año", () => {
    const claves = ["yema", "flor", "hoja", "otono", "cuaja", "tamano", "color", "ramilla"] as const;
    for (let d = 0; d < 365; d++) {
      const a = estadoArbol(d, V, H);
      const b = estadoArbol((d + 1) % 365, V, H);
      for (const k of claves) {
        // La hoja y la cuaja vuelven a cero cuando el árbol ya está pelado:
        // ese reinicio no se ve, así que no cuenta como salto.
        const pelado = caidaDeHoja(a.t, H, 0) === 1 && frutoEnArbol(a.t, H, 1) === 0;
        if (pelado && (k === "hoja" || k === "cuaja" || k === "tamano" || k === "color" || k === "otono")) continue;
        expect(Math.abs(a[k] - b[k]), `${k} día ${d}`).toBeLessThan(0.2);
      }
    }
  });
});

describe("sol", () => {
  it("está alto en diciembre y bajo en junio", () => {
    const verano = solDe(355, -34.4, 12).elevacion;
    const invierno = solDe(172, -34.4, 12).elevacion;
    expect(verano).toBeGreaterThan(77);
    expect(verano).toBeLessThan(80);
    expect(invierno).toBeGreaterThan(31);
    expect(invierno).toBeLessThan(34);
  });

  it("pasa por el norte y de mañana está al este", () => {
    const [este, arriba, norte] = solDe(172).direccion;
    expect(norte).toBeGreaterThan(0);
    expect(este).toBeGreaterThan(0);
    expect(arriba).toBeGreaterThan(0);
  });
});

describe("apoyos", () => {
  it("el pasto está verde en invierno y seco en verano", () => {
    expect(verdorPasto(medio(6))).toBe(1);
    expect(verdorPasto(medio(0))).toBe(0);
  });

  it("cuenta semanas y estaciones del hemisferio sur", () => {
    expect(semanaDe(0)).toBe(1);
    expect(semanaDe(364)).toBe(52);
    expect(estacionDe(0)).toBe("Verano");
    expect(estacionDe(6)).toBe("Invierno");
    expect(estacionDe(8)).toBe("Primavera");
    expect(estacionDe(3)).toBe("Otoño");
    expect(diaDelAnio(new Date(2026, 11, 9))).toBe(342);
  });

  it("lee la frecuencia de riego del texto del calendario", () => {
    expect(intensidadRiego("Cada 3-4 días")).toBeGreaterThan(intensidadRiego("Cada 10-14 días"));
    expect(intensidadRiego("Mínimo")).toBeLessThan(0.2);
    expect(intensidadRiego(null)).toBeLessThan(0.2);
  });
});
