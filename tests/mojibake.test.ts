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

  it("repara puntuación y subíndices de tres bytes", () => {
    expect(repararTexto("0-25 % Ã¢â‚¬â€ muy seco")).toBe("0-25 % — muy seco");
    expect(repararTexto("PÃ¢â€šâ€šOÃ¢â€šâ€¦")).toBe("P₂O₅");
    expect(repararTexto("BC Ã¢â‚¬Âº ZONAS")).toBe("BC › ZONAS");
    expect(repararTexto("ZONAS AGROMETEOROLÃƒâ€œGICAS")).toBe("ZONAS AGROMETEOROLÓGICAS");
  });

  it("deja intacto el texto sano", () => {
    for (const s of ["Chillán-Ñuble", "Ñuñoa", "Árbol", "Melipilla - Costa RM", "", "—", "ÃÂ literal sin daño"]) {
      expect(repararTexto(s)).toBe(s);
    }
    expect(repararTexto(null)).toBeNull();
  });
});
