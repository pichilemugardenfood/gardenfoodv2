import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Sugerencia } from "@/components/calendario/CalendarioView";
import { guiaDeLabor } from "@/lib/movil/guia";
import { ESPECIES } from "@/lib/agronomy";
import { climaMovil, laboresDeLaSemana, rangoDeTareas } from "@/lib/movil/semana";
import { tokenDeLaApp } from "@/lib/supabase/token-app";
import type { Tarea } from "@/types";

const cabeceras = vi.hoisted(() => ({ autorizacion: null as string | null, cookies: vi.fn(() => [] as { name: string; value: string }[]) }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(cabeceras.autorizacion ? { authorization: cabeceras.autorizacion } : {}),
  cookies: async () => ({ getAll: cabeceras.cookies, set: () => {} }),
}));

const JWT = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1MSJ9.firma-1_A";

const sug = (origenId: string, extra: Partial<Sugerencia> = {}): Sugerencia => ({
  dbKey: origenId.split("-")[0],
  tipo: "riego",
  descripcion: "40 litros por árbol, cada 3 días.",
  mes: "Diciembre",
  origenId,
  donde: "2 árboles",
  huerto: null,
  arboles: 2,
  estimado: false,
  lugar: "Pichilemu",
  etapa: "Crecimiento",
  riego: { litrosMin: 40, litrosMax: 40, diasMin: 3, diasMax: 3 },
  ...extra,
});
const tarea = (id: string, fecha: string, extra: Partial<Tarea> = {}): Tarea => ({
  id,
  fecha,
  especie: "duraznero",
  tipo: "riego",
  texto: "Regar",
  origenId: null,
  estado: "pendiente",
  createdAt: "2026-12-01T00:00:00Z",
  ...extra,
});

describe("token de la app móvil", () => {
  it("acepta un JWT y rechaza lo demás", () => {
    expect(tokenDeLaApp(`Bearer ${JWT}`)).toBe(JWT);
    expect(tokenDeLaApp(`bearer ${JWT}`)).toBe(JWT);
    // El secreto del cron viaja como Bearer y no es una sesión.
    expect(tokenDeLaApp("Bearer secreto-del-cron")).toBeNull();
    expect(tokenDeLaApp("Basic abc")).toBeNull();
    expect(tokenDeLaApp("")).toBeNull();
    expect(tokenDeLaApp(null)).toBeNull();
  });
});

describe("cliente de Supabase según quien llama", () => {
  const llamadas: { url: string; autorizacion: string | null }[] = [];
  beforeEach(() => {
    llamadas.length = 0;
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://prueba.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "llave-publica");
    vi.stubGlobal("fetch", async (url: string | URL | Request, init?: RequestInit) => {
      const u = String(url instanceof Request ? url.url : url);
      llamadas.push({ url: u, autorizacion: new Headers(init?.headers).get("authorization") });
      return new Response(JSON.stringify(u.includes("/auth/") ? { id: "u1", aud: "authenticated" } : []), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    cabeceras.autorizacion = null;
  });

  it("con Bearer valida ese token y consulta con él", async () => {
    cabeceras.autorizacion = `Bearer ${JWT}`;
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    expect(data.user?.id).toBe("u1");
    await supabase.from("gf_tareas").select("id");
    expect(llamadas.map((l) => l.autorizacion)).toEqual([`Bearer ${JWT}`, `Bearer ${JWT}`]);
  });

  it("sin Bearer y sin cookies no hay nadie", async () => {
    const { createClient } = await import("@/lib/supabase/server");
    const { data } = await (await createClient()).auth.getUser();
    expect(data.user).toBeNull();
    expect(llamadas).toEqual([]);
  });
});

describe("labores de la semana", () => {
  // Jueves 31 de diciembre de 2026: la semana cruza el año.
  const hoy = "2026-12-31";

  it("lee desde el primer día que puede importar hasta el último", () => {
    expect(rangoDeTareas(hoy)).toEqual({ desde: "2026-12-01", hasta: "2027-01-03" });
    // El 1 de enero cae viernes: la semana empezó en diciembre.
    expect(rangoDeTareas("2027-01-01")).toEqual({ desde: "2026-12-28", hasta: "2027-01-31" });
  });

  it("junta lo agendado, lo que quedó pendiente en el mes y lo sugerido", () => {
    const labores = laboresDeLaSemana(
      hoy,
      [
        tarea("vieja-hecha", "2026-12-10", { estado: "completada" }),
        tarea("vieja-pendiente", "2026-12-10"),
        tarea("lunes-hecha", "2026-12-28", { estado: "completada" }),
        tarea("domingo", "2027-01-03", { estado: "en_proceso" }),
        tarea("proxima", "2027-01-04"),
      ],
      [sug("duraznero-riego")],
    );
    expect(labores.map((l) => [l.id, l.estado])).toEqual([
      ["vieja-pendiente", "pendiente"],
      ["lunes-hecha", "hecha"],
      ["domingo", "pendiente"],
      ["duraznero-riego", "sugerida"],
    ]);
  });

  it("no vuelve a proponer lo que ya se tomó este mes, y la tarea hereda los litros", () => {
    const labores = laboresDeLaSemana(
      hoy,
      [tarea("t1", "2026-12-30", { origenId: "duraznero-riego", estado: "completada" }), tarea("t2", "2026-12-05", { origenId: "limonero-riego", estado: "completada" })],
      [sug("duraznero-riego"), sug("limonero-riego"), sug("cerezo-riego")],
    );
    expect(labores.map((l) => l.id)).toEqual(["t1", "cerezo-riego"]);
    expect(labores[0].riego?.litrosMax).toBe(40);
    expect(labores[0].arboles).toBe(2);
  });

  it("lo tomado el mes pasado sí se propone de nuevo este mes", () => {
    const labores = laboresDeLaSemana("2027-01-01", [tarea("t1", "2026-12-30", { origenId: "duraznero-riego", estado: "completada" })], [sug("duraznero-riego")]);
    expect(labores.map((l) => [l.id, l.estado])).toEqual([["t1", "hecha"], ["duraznero-riego", "sugerida"]]);
  });
});

describe("guía en simple, desde la ficha de la especie", () => {
  it("cruza cada plaga con su señal, aunque las tablas la nombren distinto", () => {
    const guia = guiaDeLabor("sanidad", "Duraznero", "Taphrina, Áfidos", 9);
    expect(guia.map((g) => g.nombre)).toEqual(["Cloca", "Pulgón verde"]);
    expect(guia[0].mira).toMatch(/arrugadas/);
  });
  it("si la ficha no lo tiene, no inventa", () => {
    expect(guiaDeLabor("sanidad", "Duraznero", "Análisis pH suelo", 9)).toEqual([]);
    expect(guiaDeLabor("sanidad", null, "Monilia", 9)).toEqual([]);
    expect(guiaDeLabor("personalizada", "Duraznero", "Monilia", 9)).toEqual([]);
  });
  it("no confunde un abono con otro parecido", () => {
    const nov = guiaDeLabor("nutricion", "Duraznero", "Nitrato de potasio", 11);
    expect(nov[0]?.haz).toContain("200g");
    expect(guiaDeLabor("nutricion", "Duraznero", "Nitrato de calcio", 11)).toEqual([]);
  });
});

describe("la app sabe decir todo lo del catálogo", () => {
  it("cada etapa del árbol tiene su frase en simple", async () => {
    const { readFileSync } = await import("node:fs");
    const etapas = [...readFileSync("lib/agronomy/lineaVida.ts", "utf8").matchAll(/^\s+nombre: "([^"]+)"/gm)].map((m) => m[1]);
    const app = readFileSync("apps/movil/src/logica/etapas.ts", "utf8");
    expect(etapas.length).toBeGreaterThan(8);
    expect(etapas.filter((e) => !app.includes(`"${e}":`))).toEqual([]);
  });
  it("todas las especies del catálogo tienen la suya", async () => {
    const { readFileSync } = await import("node:fs");
    const frutas = readFileSync("apps/movil/src/datos/frutas.ts", "utf8");
    const clave = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "-");
    expect(ESPECIES.map((e) => clave(e.dbKey)).filter((k) => !frutas.includes(`"${k}":`))).toEqual([]);
  });
});

describe("clima para la app", () => {
  const credito = { texto: "MET Norway", url: "https://www.met.no" };
  it("sin pronóstico no inventa nada", () => {
    expect(climaMovil(null, [], credito)).toBeNull();
    expect(climaMovil({ dias: [], lugar: "x" }, [], credito)).toBeNull();
  });
  it("redondea, traduce el código y deja fuera los avisos sin fecha", () => {
    const c = climaMovil(
      { lugar: "x", actual: null, dias: [{ fecha: "2026-12-31", max: 24.6, min: 9.4, probLluvia: null, mmLluvia: 3.5, codigo: 61 }] },
      [
        { tipo: "helada", titulo: "Riesgo", detalle: "", severidad: "baja", fecha: "" },
        { tipo: "lluvia", titulo: "Lluvia probable", detalle: "3,5 mm", severidad: "baja", fecha: "2026-12-31" },
      ],
      credito,
    );
    expect(c?.dias[0]).toMatchObject({ max: 25, min: 9, etiqueta: "Lluvia ligera", icono: "lluvia", llueve: true, lluvia: "3,5 mm" });
    expect(c?.avisos.map((a) => a.tipo)).toEqual(["lluvia"]);
  });
});
