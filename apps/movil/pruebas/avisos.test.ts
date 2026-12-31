import type { ClimaMovil, Labor, SemanaMovil } from "@contrato";
import { describe, expect, it } from "vitest";
import { avisosPorMandar, DE_FABRICA, pendientesDe, type Aviso, type Pendiente } from "@/logica/avisos";

const HOY = "2026-07-01"; // miércoles
const a = (fecha: string, hora: number, min = 0) => new Date(+fecha.slice(0, 4), +fecha.slice(5, 7) - 1, +fecha.slice(8), hora, min);
const labor = (id: string, x: Partial<Labor> = {}): Labor => ({ id, estado: "sugerida", tipo: "riego", origenId: id, especie: "Limonero", especieNombre: "Limonero", arboles: 1, huerto: null, detalle: "60 litros", riego: { litrosMin: 60, litrosMax: 60, diasMin: 7, diasMax: 7 }, guia: [], estimado: false, etapa: null, fecha: null, ...x });
const helada = (fechas: string[], severidad: "baja" | "media" | "alta" = "media") => ({ tipo: "helada" as const, titulo: "Riesgo de helada", detalle: "Mínima prevista de -3,0 °C.", severidad, fechas });
const semana = (x: Partial<SemanaMovil> & { avisos?: ClimaMovil["avisos"] } = {}): SemanaMovil => ({
  hoy: HOY, lunes: "2026-06-29", domingo: "2026-07-05", nombre: "Ana", comuna: "Pichilemu", plan: "basico", agendaHasta: null, labores: [],
  arboles: [{ especie: "Limonero", especieNombre: "Limonero", huertoId: null, huerto: null, total: 1, etapa: null }], ...x,
  clima: x.avisos ? { ahora: null, dias: [], avisos: x.avisos, credito: { texto: "", url: "" } } : null,
});
const mandar = (s: SemanaMovil, pendientes: Pendiente[] = [], x: Partial<Parameters<typeof avisosPorMandar>[0]> = {}) =>
  avisosPorMandar({ semana: s, pendientes, prefs: { ...DE_FABRICA, encendidos: true }, ahora: a(HOY, 10), hoy: HOY, ...x });
const solo = (l: Aviso[], canal: Aviso["canal"]) => l.filter((x) => x.canal === canal);
const p = (id: string, fecha: string, titulo = "Riega tu limonero"): Pendiente => ({ id, fecha, titulo });

describe("avisos del clima", () => {
  it("la helada se avisa la tarde antes de cada noche, y no la de una semana más", () => {
    const l = solo(mandar(semana({ avisos: [helada(["2026-07-02", "2026-07-03", "2026-07-08"])] })), "clima");
    expect(l.map((x) => x.cuando)).toEqual([a("2026-07-01", 18), a("2026-07-02", 18)]);
    expect(l[0].titulo).toBe("Esta noche puede helar");
    expect(solo(mandar(semana({ avisos: [helada(["2026-07-02"], "alta")] })), "clima")[0].titulo).toMatch(/fuerte/);
  });
  it("tres días de calor son un solo aviso", () => {
    const l = solo(mandar(semana({ avisos: [{ tipo: "calor", titulo: "", detalle: "", severidad: "media", fechas: ["2026-07-04", "2026-07-02", "2026-07-03"] }] })), "clima");
    expect(l.map((x) => [x.titulo, x.cuando])).toEqual([["Desde mañana, 3 días de mucho calor", a("2026-07-01", 19)]]);
  });
  it("la lluvia solo interrumpe si cambia lo que hay que hacer", () => {
    const lluvia = (detalle: string, severidad: "baja" | "media") => solo(mandar(semana({ avisos: [{ tipo: "lluvia", titulo: "", detalle, severidad, fechas: ["2026-07-02"] }] })), "clima").map((x) => x.texto);
    expect(lluvia("1,0 mm previstos en julio.", "baja")).toEqual([]);
    expect(lluvia("8,0 mm previstos. El riego al pie se puede saltear ese día.", "baja")).toEqual(["No hace falta regar."]);
    expect(lluvia("20,0 mm previstos.", "media")).toEqual(["Mira tu huerto antes de regar."]);
  });
  it("con un pronóstico viejo no avisa nada", () => {
    expect(solo(mandar(semana({ hoy: "2026-06-28", avisos: [helada(["2026-07-02"])] })), "clima")).toEqual([]);
  });
  it("una helada que apareció de noche se avisa al tiro, una vez, y solo si no está mirando la app", () => {
    const s = semana({ avisos: [helada(["2026-07-02"])] });
    const noche = { ahora: a(HOY, 21) };
    expect(solo(mandar(s, [], noche), "clima")).toEqual([]);
    const [x] = solo(mandar(s, [], { ...noche, deFondo: true }), "clima");
    expect(x.cuando.getTime() - noche.ahora.getTime()).toBe(60_000);
    expect(solo(mandar(s, [], { ...noche, deFondo: true, yaAvisados: [x.id] }), "clima")).toEqual([]);
    // A las 8 de la mañana ya heló: tarde para avisar.
    expect(solo(mandar(semana({ hoy: "2026-07-02", avisos: [helada(["2026-07-02"])] }), [], { ahora: a("2026-07-02", 8), hoy: "2026-07-02", deFondo: true }), "clima")).toEqual([]);
  });
});

describe("avisos de lo pendiente", () => {
  it("un aviso por día, a la hora elegida", () => {
    const l = solo(mandar(semana(), [p("1", "2026-07-03"), p("2", "2026-07-06", "Revisa tu ciruelo"), p("3", "2026-07-06"), p("4", "2026-07-06"), p("5", "2026-08-20")], { prefs: { ...DE_FABRICA, encendidos: true, hora: 18 } }), "tareas");
    expect(l.map((x) => [x.cuando, x.titulo, x.texto])).toEqual([
      [a("2026-07-03", 18), "Riega tu limonero", "Es lo que dejaste para hoy."],
      [a("2026-07-06", 18), "Hoy tienes 3 cosas por hacer", "Revisa tu ciruelo, riega tu limonero y 1 cosa más."],
    ]);
  });
  it("lo atrasado se recuerda unos días y después se deja en paz", () => {
    expect(solo(mandar(semana(), [p("1", "2026-06-30")]), "tareas").map((x) => [x.titulo, x.cuando])).toEqual([["Te quedó algo pendiente", a("2026-07-02", 8)]]);
    expect(solo(mandar(semana(), [p("1", "2026-06-20")]), "tareas")).toEqual([]);
  });
  it("lo recién hecho deja de avisarse, y lo recién anotado se avisa aunque no haya señal", () => {
    const fila = (id: string, fecha: string) => ({ id, fecha, especie: "Limonero", tipo: "riego" as const, texto: "60 litros" });
    const s = semana({ labores: [labor("hecha", { estado: "hecha", fecha: "2026-07-02" }), labor("nueva", { estado: "pendiente", fecha: "2026-07-04", tipo: "sanidad" })] });
    expect(pendientesDe([fila("hecha", "2026-07-02"), fila("lejos", "2026-07-10")], s)).toEqual([{ id: "nueva", fecha: "2026-07-04", titulo: "Revisa tu limonero" }, { id: "lejos", fecha: "2026-07-10", titulo: "Riega tu limonero" }]);
  });
});

describe("recomendaciones", () => {
  const con = semana({ labores: [labor("s1", { tipo: "nutricion", detalle: "Urea 150 g", riego: null }), labor("s2")] });
  it("jueves lo primero y lunes el resumen", () => {
    const l = solo(mandar(con), "consejos");
    expect(l.map((x) => [x.cuando, x.titulo, x.texto])).toEqual([
      [a("2026-07-02", 8), "Riega tu limonero", "6 baldes por árbol, una vez por semana."],
      [a("2026-07-06", 8), "Esta semana en tu huerto", "Riega tu limonero y alimenta tu limonero."],
    ]);
  });
  it("si ese día ya hay algo pendiente, no manda dos", () => {
    expect(solo(mandar(con, [p("1", "2026-07-02")]), "consejos").map((x) => x.cuando)).toEqual([a("2026-07-06", 8)]);
  });
  it("si cambia el mes no promete lo de este", () => {
    const l = solo(avisosPorMandar({ semana: { ...con, hoy: "2026-07-31" }, pendientes: [], prefs: { ...DE_FABRICA, encendidos: true }, ahora: a("2026-07-31", 10), hoy: "2026-07-31" }), "consejos");
    expect(l.map((x) => x.titulo)).toEqual(["Lo de agosto en tu huerto", "Lo de agosto en tu huerto"]);
  });
  it("sin árboles o sin nada que recomendar, silencio", () => {
    expect(solo(mandar(semana()), "consejos")).toEqual([]);
    expect(mandar({ ...con, arboles: [] })).toEqual([]);
  });
});

it("cada tipo se apaga por separado, y sin decir que sí no se manda nada", () => {
  const s = semana({ labores: [labor("s1")], avisos: [helada(["2026-07-02"])] });
  const canales = (x: object) => [...new Set(mandar(s, [p("1", "2026-07-03")], { prefs: { ...DE_FABRICA, encendidos: true, ...x } }).map((y) => y.canal))].sort();
  expect(canales({})).toEqual(["clima", "consejos", "tareas"]);
  expect(canales({ clima: false, consejos: false })).toEqual(["tareas"]);
  expect(canales({ encendidos: null })).toEqual([]);
  expect(canales({ encendidos: false })).toEqual([]);
});
