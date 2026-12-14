import { describe, expect, it } from "vitest";

import { evaluarEspecieEnZona, getEspeciesPorComuna } from "@/lib/agronomy/aptitud";
import { fijarRazonesDeComuna, veredictoEnComuna } from "@/lib/agronomy/aptitud-comuna";
import { APTITUD_GENERADA } from "@/lib/agronomy/aptitud-comuna.generado";
import { aptitudDesdeFilas } from "@/lib/agronomy/aptitud-comuna-lectura";
import { VEREDICTO_DE } from "@/lib/agronomy/aptitud-comuna-tipos";
import { BASE_GENERADA } from "@/lib/agronomy/base.generado";
import { ESPECIES } from "@/lib/agronomy/especies";

const zonaDe = new Map(BASE_GENERADA.comunas.map((c) => [c[0], c[2]]));

describe("aptitud por comuna: la copia", () => {
  it("trae las mismas especies que la matriz por zona y que el catálogo", () => {
    expect(APTITUD_GENERADA.especies).toEqual(Object.keys(BASE_GENERADA.viabilidad).sort((a, b) => (a < b ? -1 : 1)));
    for (const e of ESPECIES) expect(APTITUD_GENERADA.especies).toContain(e.dbKey);
  });

  it("cada comuna es del catálogo y trae un veredicto válido por especie", () => {
    expect(APTITUD_GENERADA.comunas.length).toBeGreaterThan(300);
    for (const [comuna, letras] of APTITUD_GENERADA.comunas) {
      expect(zonaDe.has(comuna), comuna).toBe(true);
      expect(letras, comuna).toMatch(new RegExp(`^[srn]{${APTITUD_GENERADA.especies.length}}$`));
    }
  });
});

describe("aptitud por comuna: la regla", () => {
  it("el veredicto es el de la comuna, no el de su zona", () => {
    const a = evaluarEspecieEnZona("Palto", "Pichilemu");
    expect(a.fuente).toBe("comuna");
    expect(a.estado).toBe(veredictoEnComuna("Palto", "Pichilemu"));
    expect(a.bloqueada).toBe(a.estado === "no");
  });

  it("dos comunas de una misma zona pueden recibir veredictos distintos", () => {
    const vistos = new Map<string, string>();
    let distintas: string | null = null;
    for (const [comuna, letras] of APTITUD_GENERADA.comunas) {
      const clave = String(zonaDe.get(comuna));
      const previo = vistos.get(clave);
      if (previo && previo !== letras) distintas = clave;
      vistos.set(clave, letras);
    }
    expect(distintas).not.toBeNull();
  });

  it("bloquea solo cuando la comuna dice «no»", () => {
    for (const [comuna, letras] of APTITUD_GENERADA.comunas.slice(0, 40)) {
      APTITUD_GENERADA.especies.forEach((especie, i) => {
        const a = evaluarEspecieEnZona(especie, comuna);
        expect(a.estado, `${especie} en ${comuna}`).toBe(VEREDICTO_DE[letras[i]]);
        expect(a.bloqueada).toBe(letras[i] === "n");
      });
    }
  });

  it("una comuna sin dato propio sigue con la matriz de su zona", () => {
    const sinDato = BASE_GENERADA.comunas.map((c) => c[0]).filter((c) => !APTITUD_GENERADA.comunas.some(([n]) => n === c));
    expect(sinDato.length).toBeGreaterThan(0);
    const a = evaluarEspecieEnZona("Manzano", sinDato[0]);
    expect(a.fuente).toBe("zona");
    expect(a.estado).toBe(BASE_GENERADA.viabilidad.Manzano[zonaDe.get(sinDato[0])!][0]);
  });

  it("sin comuna o con una desconocida no bloquea", () => {
    expect(evaluarEspecieEnZona("Palto", null)).toMatchObject({ estado: null, bloqueada: false, esDefault: true });
    expect(evaluarEspecieEnZona("Palto", "Comuna Inventada")).toMatchObject({ estado: null, bloqueada: false });
  });

  it("la razón aparece cuando se cargan las de la comuna, y no se toma de la zona", () => {
    const antes = evaluarEspecieEnZona("Palto", "Pichilemu");
    expect(antes.razon).toBeNull();
    fijarRazonesDeComuna("Pichilemu", { Palto: "Calor de verano justo (~1038 grados día; ideal 1300+)" });
    expect(evaluarEspecieEnZona("Palto", "Pichilemu").razon).toContain("grados día");
    expect(evaluarEspecieEnZona("Cerezo", "Pichilemu").razon).toBeNull();
  });

  it("clasifica las 30 especies de una comuna", () => {
    const { si, riesgo, no } = getEspeciesPorComuna("Bulnes");
    expect(si.length + riesgo.length + no.length).toBe(ESPECIES.length);
  });
});

describe("aptitud por comuna: lectura", () => {
  it("el orden no depende de cómo llegan las filas", () => {
    const filas = [
      { comuna: "B", especie: "Vid", veredicto: "no" as const },
      { comuna: "A", especie: "Vid", veredicto: "si" as const },
      { comuna: "B", especie: "Almendro", veredicto: "riesgo" as const },
      { comuna: "A", especie: "Almendro", veredicto: "no" as const },
    ];
    const esperado = { especies: ["Almendro", "Vid"], comunas: [["A", "ns"], ["B", "rn"]] };
    expect(aptitudDesdeFilas(filas)).toEqual(esperado);
    expect(aptitudDesdeFilas([...filas].reverse())).toEqual(esperado);
  });
});

describe("pronóstico: API abierta o servicio con licencia comercial", () => {
  it("sin llave usa la API abierta; con llave, el servicio para clientes", async () => {
    const { urlPronostico } = await import("@/lib/climate/url-pronostico");
    expect(urlPronostico("latitude=1&longitude=2", "")).toBe("https://api.open-meteo.com/v1/forecast?latitude=1&longitude=2");
    expect(urlPronostico("latitude=1&longitude=2", "abc 1")).toBe(
      "https://customer-api.open-meteo.com/v1/forecast?latitude=1&longitude=2&apikey=abc%201",
    );
  });
});
