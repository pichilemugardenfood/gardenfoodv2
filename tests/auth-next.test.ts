import { describe, expect, it } from "vitest";
import { nextSeguro } from "@/lib/auth/next";

describe("nextSeguro", () => {
  it("acepta rutas internas válidas", () => {
    expect(nextSeguro("/huerto")).toBe("/huerto");
    expect(nextSeguro("/calendario?semana=3")).toBe("/calendario?semana=3");
    expect(nextSeguro("/especies/duraznero")).toBe("/especies/duraznero");
  });

  it("rechaza URLs absolutas externas", () => {
    expect(nextSeguro("https://malicioso.cl")).toBe("/huerto");
    expect(nextSeguro("http://malicioso.cl/ruta")).toBe("/huerto");
    expect(nextSeguro("javascript:alert(1)")).toBe("/huerto");
  });

  it("rechaza protocol-relative que mantiene el esquema del origen", () => {
    expect(nextSeguro("//malicioso.cl")).toBe("/huerto");
    expect(nextSeguro("//malicioso.cl/ruta")).toBe("/huerto");
  });

  it("rechaza backslash y variantes con barra invertida", () => {
    expect(nextSeguro("\\\\malicioso.cl")).toBe("/huerto");
    expect(nextSeguro("/\\malicioso.cl")).toBe("/huerto");
    expect(nextSeguro("/huerto\\..")).toBe("/huerto");
  });

  it("cae al fallback con entrada vacía o null", () => {
    expect(nextSeguro(null)).toBe("/huerto");
    expect(nextSeguro("")).toBe("/huerto");
    expect(nextSeguro(undefined, "/calendario")).toBe("/calendario");
  });

  it.each([
    ["tabulación", "%09"],
    ["salto de línea", "%0A"],
    ["retorno de carro", "%0D"],
  ])("rechaza %s en un destino decodificado", (_nombre, control) => {
    const next = new URLSearchParams(`next=%2F${control}%2Fexample.invalid`).get("next");
    expect(nextSeguro(next)).toBe("/huerto");
  });

  it("rechaza rutas que quedan con doble barra inicial al normalizarse", () => {
    expect(nextSeguro("/.//ruta")).toBe("/huerto");
  });

  it("normaliza una ruta interna conservando query y fragmento", () => {
    expect(nextSeguro("/huerto/../calendario?semana=3#tareas")).toBe("/calendario?semana=3#tareas");
  });

  it("respeta el fallback personalizado", () => {
    expect(nextSeguro("https://malicioso.cl", "/recuperar")).toBe("/recuperar");
  });
});
