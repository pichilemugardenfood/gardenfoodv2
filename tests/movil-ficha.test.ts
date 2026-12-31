import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ESPECIES, getFicha } from "@/lib/agronomy";
import { evaluarEspecieEnZona } from "@/lib/agronomy/aptitud";
import { factoresEdad, guiaRegional, medidaCasera, textoGramos } from "@/lib/agronomy/fertilizacion";
import { armarFicha } from "@/lib/movil/ficha";
import { ZONAS } from "./helpers/zonas-desde-csv";
import { calcularRiego } from "@/lib/riego/calc";
import type { RiegoBasePayload } from "@/lib/riego/actions";

type Fila = Record<string, unknown>;
const snap = JSON.parse(readFileSync("tests/fixtures/riego_base.json", "utf8")) as Record<string, Fila[]>;
const n = (v: unknown, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const baseDe = (especie: string) => {
  const f = snap.especies.find((e) => e.especie === especie)!;
  return {
    mensual: snap.mensual.filter((m) => m.especie === especie).map((r) => ({ especie, mes: n(r.mes), etapa: r.etapa, diasMin: n(r.dias_min), diasMax: n(r.dias_max), litrosMin: n(r.litros_min), litrosMax: n(r.litros_max), reposo: n(r.reposo) })),
    etapas: [],
    suelos: snap.suelos.map((r) => ({ clave: r.clave, nombre: r.nombre, factor: n(r.factor, 1) })),
    zonas: snap.zonas.map((r) => ({ clave: r.clave, factorClima: n(r.factor_clima, 1), desfase: n(r.desfase) })),
    edades: snap.edades.map((r) => ({ n: n(r.n), nombre: r.nombre, factorLitros: n(r.factor_litros, 1), factorDias: n(r.factor_dias, 1) })),
    niveles: snap.niveles.map((r) => ({ nivel: n(r.nivel), factorRiego: n(r.factor_riego) })),
    especie: { mantencionL: n(f.mantencion_l), copaRefM: n(f.copa_ref_m, 2) },
  } as unknown as RiegoBasePayload;
};

const ficha = (especie: string, comuna: string | null, x: Partial<Parameters<typeof armarFicha>[0]> = {}) =>
  armarFicha({ especie, comuna, aptitud: evaluarEspecieEnZona(especie, comuna), region: ZONAS[7].region, zonaRiego: "C1", suelo: null, base: baseDe(especie), cerrada: null, mes: 12, ...x });

describe("la ficha del árbol en la app", () => {
  it("las 30 especies tienen su ficha completa", () => {
    for (const e of ESPECIES) {
      const f = ficha(e.dbKey, "Rengo")!;
      const c = f.cuidados!;
      expect(f.especieNombre).toBe(e.nombre);
      expect(f.ano, e.dbKey).toHaveLength(12);
      expect(c.calendario.map((m) => m.mes), e.dbKey).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
      expect(c.riego?.porEdad.map((p) => [p.edadN, p.meses.length]), e.dbKey).toEqual([[1, 12], [2, 12], [3, 12], [4, 12]]);
      expect(Math.min(c.sanidad.length, c.poda.length, c.cosecha.length, c.consejos.length, c.datos.length), e.dbKey).toBeGreaterThan(0);
    }
  });

  it("el riego es el de la ficha web, para cada tamaño", () => {
    const base = baseDe("Duraznero");
    const f = ficha("Duraznero", "Rengo", { suelo: "G", base })!;
    const enero = f.cuidados!.riego!.porEdad[1].meses[0];
    const web = calcularRiego({ dbKey: "Duraznero", mes: 1, zonaRiego: "C1", suelo: "G", edadN: 2, copaM: base.especie!.copaRefM, humedad: 2 }, base)!;
    expect([enero.litros, enero.cadaDias]).toEqual([web.litros, web.cadaDias]);
    expect(f.cuidados!.riego!.sueloElegido).toBe(true);
    expect(ficha("Duraznero", "Rengo")!.cuidados!.riego!.sueloElegido).toBe(false);
  });

  it("el abono es el de la guía web, y un árbol chico recibe menos", () => {
    const guia = guiaRegional("Duraznero", "Santiago-RM", "suelo")!;
    const nut = ficha("Duraznero", "Rengo")!.cuidados!.nutricion!;
    const [mia, web] = [nut.programas[0].momentos[0].productos[0], guia.momentos[0].productos[0]];
    const g = web.gramos * factoresEdad().recien;
    expect(mia.dosis.chico).toEqual({ gramos: textoGramos(g), medida: medidaCasera(g, web.producto).texto });
    expect(mia.dosis.chico).not.toEqual(mia.dosis.grande);
    expect(nut.programas.map((p) => p.metodo)).toEqual(["suelo", "goteo"]);
  });

  it("si falta un dato lo deja vacío, no lo inventa", () => {
    expect(ficha("Duraznero", "Rengo", { base: null })!.cuidados!.riego).toBeNull();
    expect(ficha("Duraznero", "Rengo", { region: "Una región que no existe" })!.cuidados!.nutricion).toBeNull();
    const sinComuna = ficha("Duraznero", null)!;
    expect([sinComuna.seDa, sinComuna.cuidados!.nutricion]).toEqual([null, null]);
    expect(armarFicha({ especie: "Baobab", comuna: "Rengo", aptitud: evaluarEspecieEnZona("Baobab", "Rengo"), region: null, zonaRiego: "C1", suelo: null, base: null, cerrada: null, mes: 1 })).toBeNull();
  });

  it("cerrada por el plan: los cuidados no salen del servidor", () => {
    const f = ficha("Palto", "Quillota", { cerrada: "dificultad" })!;
    expect(f.cuidados).toBeNull();
    expect(f.ano).toHaveLength(12);
    const secreto = getFicha("Palto")!.san[0].sintoma;
    expect(JSON.stringify(f)).not.toContain(secreto);
  });

  it("dice por qué no se da en una comuna", () => {
    expect(ficha("Limonero", "Rengo")!.seDa).toBe("no");
    expect(ficha("Duraznero", "Rengo")!.razon).toBeNull();
  });
});
