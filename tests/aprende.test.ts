import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { DIBUJOS } from "@/components/aprende/dibujos";
import { ESCENAS, escenaPara } from "@/lib/aprende/escenas-reglas";
import { idDeSlug, leccionesDeEspecies, pasosDeLeccion, rutaDeLeccion, semillasDe, siguienteLeccion, slugDeLeccion } from "@/lib/aprende/logica";
import type { Indice, Leccion, LeccionResumen, Progreso } from "@/lib/aprende/tipos";
import { subActiva } from "@/lib/navegacion";

const res = (id: string, especies: string[] = []): LeccionResumen => ({ id, titulo: id, ilustracion: "arbol", tarjetas: 2, preguntas: 5, especies });
const indice: Indice = [
  {
    id: "raiz", nombre: "Raíz", bajada: "",
    modulos: [
      { id: "R-S01", titulo: "Uno", tipo: "semana", semana: 1, libre: true, lecciones: [res("R1.1"), res("R1.2")] },
      { id: "R-S02", titulo: "Dos", tipo: "semana", semana: 2, libre: false, lecciones: [res("R2.1")] },
    ],
  },
  {
    id: "caduca", nombre: "Hoja caduca", bajada: "",
    modulos: [{ id: "C-S06", titulo: "Cerezo", tipo: "semana", semana: 6, libre: false, lecciones: [res("C6.1", ["Cerezo"]), res("C6.2", ["Cerezo"])] }],
  },
];
const hecha = (cuando: string, aciertos = 5) => ({ aciertos, semillas: 5 + 2 * aciertos, cuando });

describe("Yema: el recorrido de una lección", () => {
  const leccion: Pick<Leccion, "tarjetas" | "preguntas"> = {
    tarjetas: [
      { n: 1, parrafos: ["a"], ilustracion: "yema" },
      { n: 2, parrafos: ["b"], ilustracion: "yema" },
    ],
    preguntas: [
      { n: 1, tarjeta: 1, pregunta: "p1", opciones: ["x", "y", "z"], correcta: 0, porQue: "" },
      { n: 2, tarjeta: 2, pregunta: "p2", opciones: ["x", "y", "z"], correcta: 1, porQue: "" },
      { n: 3, tarjeta: 2, pregunta: "p3", opciones: ["x", "y", "z"], correcta: 2, porQue: "" },
    ],
  };

  it("cada pregunta viene después de la idea que la explica", () => {
    const pasos = pasosDeLeccion(leccion).map((p) => (p.tipo === "tarjeta" ? `t${p.tarjeta.n}` : p.tipo === "pregunta" ? `p${p.pregunta.n}` : p.tipo));
    expect(pasos).toEqual(["inicio", "t1", "p1", "t2", "p2", "p3", "mision", "resultado"]);
  });

  it("una pregunta atada a una tarjeta que no existe no se pierde", () => {
    const rara = { ...leccion, preguntas: [...leccion.preguntas, { ...leccion.preguntas[0], n: 4, tarjeta: 9 }] };
    const preguntas = pasosDeLeccion(rara).filter((p) => p.tipo === "pregunta");
    expect(preguntas).toHaveLength(4);
    expect(preguntas.map((p) => p.tipo === "pregunta" && p.indice)).toEqual([0, 1, 2, 3]);
  });

  it("el código de la lección va y vuelve de la URL", () => {
    for (const id of ["R1.1", "C10.4", "PP2.44"]) expect(idDeSlug(slugDeLeccion(id))).toBe(id);
    expect(rutaDeLeccion("PP2.44")).toBe("/aprende/pp2-44");
  });
});

describe("Yema: qué lección toca", () => {
  it("sin avance, la primera", () => {
    expect(siguienteLeccion(indice, {})?.leccion.id).toBe("R1.1");
  });

  it("sigue después de la última que se terminó, no vuelve al inicio", () => {
    const progreso: Progreso = { "R1.1": hecha("2026-12-01"), "C6.1": hecha("2026-12-05") };
    expect(siguienteLeccion(indice, progreso)?.leccion.id).toBe("C6.2");
  });

  it("si después no queda ninguna, la primera pendiente", () => {
    const progreso: Progreso = { "C6.1": hecha("2026-12-01"), "C6.2": hecha("2026-12-05") };
    expect(siguienteLeccion(indice, progreso)?.leccion.id).toBe("R1.1");
  });

  it("con todas hechas no hay siguiente", () => {
    const progreso = Object.fromEntries(["R1.1", "R1.2", "R2.1", "C6.1", "C6.2"].map((id) => [id, hecha("2026-12-01")]));
    expect(siguienteLeccion(indice, progreso)).toBeNull();
  });

  it("las semillas son la suma de lo ganado", () => {
    expect(semillasDe({ a: hecha("x", 5), b: hecha("y", 0) })).toBe(15 + 5);
  });

  it("ofrece las lecciones de las especies plantadas, primero las pendientes", () => {
    expect(leccionesDeEspecies(indice, [], {})).toEqual([]);
    expect(leccionesDeEspecies(indice, ["Palto"], {})).toEqual([]);
    const ids = leccionesDeEspecies(indice, ["Cerezo"], { "C6.1": hecha("2026-12-01") }).map((u) => u.leccion.id);
    expect(ids).toEqual(["C6.2", "C6.1"]);
  });
});

describe("Yema: dibujos y navegación", () => {
  it("cada escena que puede guardar la base tiene su dibujo", () => {
    expect(Object.keys(DIBUJOS).sort()).toEqual([...ESCENAS].sort());
  });

  it("elige el dibujo por el tema del texto", () => {
    expect(escenaPara("Las yemas: donde empieza todo")).toBe("yema");
    expect(escenaPara("Riego por goteo en verano")).toBe("agua");
    expect(escenaPara("Palto: razas, raíz y planta")).toBe("raiz");
    expect(escenaPara("Algo sin tema")).toBe("arbol");
    expect(escenaPara("Algo sin tema", "flor")).toBe("flor");
  });

  it("Lecciones es una pestaña de Aprende y la lección también cae ahí", () => {
    expect(subActiva("/aprende")?.sub?.label).toBe("Lecciones");
    expect(subActiva("/aprende/r1-1")?.seccion.id).toBe("aprende");
  });
});

describe("Yema: la migración generada", () => {
  const sql = readFileSync("supabase/migrations/0066_aprende_yema.sql", "utf8");

  it("carga las 250 lecciones con sus 1.250 preguntas y exige que calcen", () => {
    expect(sql).toContain("n_lec <> 250");
    expect(sql).toContain("n_pre <> 1250");
    expect(sql.match(/^\('[A-Z]{1,2}\d+\.\d+', '[A-Z]-[SX]\d\d', \d+, /gm)).toHaveLength(250);
  });

  it("el avance es privado y el contenido solo se lee", () => {
    expect(sql).toContain("using (auth.uid() = user_id) with check (auth.uid() = user_id)");
    expect(sql).not.toMatch(/grant [^;]*(insert|update|delete)[^;]*aprende_(niveles|modulos|lecciones|tarjetas|preguntas)/);
    expect(sql).not.toMatch(/gf_aprende_progreso to anon/);
  });

  it("solo usa escenas que la app sabe dibujar", () => {
    const usadas = new Set([...sql.matchAll(/, '([a-z]+)'\)[,;]$/gm)].map((m) => m[1]));
    for (const e of usadas) expect(ESCENAS).toContain(e);
    expect(usadas.size).toBeGreaterThan(10);
  });
});
