import { describe, expect, it } from "vitest";

import { repararTexto } from "@/lib/texto/mojibake";

describe("repararTexto", () => {
  it("repara doble codificación vista en producción", () => {
    expect(repararTexto("ChillÃƒÂ¡n-Ãƒâ€˜uble")).toBe("Chillán-Ñuble");
    expect(repararTexto("NÃƒÂ­spero JaponÃƒÂ©s")).toBe("Níspero Japonés");
  });

  it("repara codificación simple", () => {
    expect(repararTexto("PomÃ¡cea")).toBe("Pomácea");
    expect(repararTexto("Ã‘uble")).toBe("Ñuble");
  });

  it("deja intacto el texto sano", () => {
    for (const s of ["Chillán-Ñuble", "Ñuñoa", "Árbol", "Melipilla - Costa RM", "", "—", "ÃÂ literal sin daño"]) {
      expect(repararTexto(s)).toBe(s);
    }
    expect(repararTexto(null)).toBeNull();
  });
});
