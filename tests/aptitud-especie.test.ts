import { describe, expect, it } from "vitest";
import {
  aptitudesDeComuna,
  comunaDeHuerto,
  comunaDeUbicacion,
  evaluarEspecieEnUbicacion,
  evaluarEspecieEnZona,
  mensajeEspecieNoApta,
} from "@/lib/agronomy/aptitud";
import { comunaMasCercana, comunasCercanas } from "@/lib/agronomy/centroides";

describe("evaluarEspecieEnZona", () => {
  it("bloquea una especie marcada «no» en la comuna", () => {
    const a = evaluarEspecieEnZona("Duraznero", "Arica");
    expect(a.zonaId).toBe(1);
    expect(a.estado).toBe("no");
    expect(a.bloqueada).toBe(true);
    expect(a.fuente).toBe("comuna");
  });

  it("permite con aviso una especie en «riesgo»", () => {
    // Con el clima de la comuna (0065), el naranjo en Renca queda en riesgo por heladas.
    const a = evaluarEspecieEnZona("Naranjo", "Renca");
    expect(a.estado).toBe("riesgo");
    expect(a.bloqueada).toBe(false);
  });

  it("no bloquea sin comuna (zona de respaldo, no la del usuario)", () => {
    for (const comuna of [null, undefined, "", "Comuna Inexistente"]) {
      const a = evaluarEspecieEnZona("Duraznero", comuna);
      expect(a.esDefault).toBe(true);
      expect(a.bloqueada).toBe(false);
      expect(a.estado).toBeNull();
    }
  });

  it("no bloquea una especie sin dato de viabilidad", () => {
    const a = evaluarEspecieEnZona("EspecieQueNoExiste", "Arica");
    expect(a.estado).toBeNull();
    expect(a.bloqueada).toBe(false);
  });

  // La matriz por zona bloqueaba el palto en toda la zona 11 (corrección
  // manual). Con el clima de la comuna (0065), Pichilemu queda en riesgo por
  // calor justo: se permite con aviso. La chirimoya sí queda bloqueada.
  it("en Pichilemu manda el clima de la comuna, no la matriz de la zona 11", () => {
    const palto = evaluarEspecieEnZona("Palto", "Pichilemu");
    expect(palto.zonaId).toBe(11);
    expect(palto.fuente).toBe("comuna");
    expect(palto.estado).toBe("riesgo");
    expect(palto.bloqueada).toBe(false);
    expect(evaluarEspecieEnZona("Chirimoya", "Pichilemu").bloqueada).toBe(true);
  });

  // La zona 11 tiene el verano más fresco del catálogo, igual que la 17: los
  // subtropicales que piden más calor que el palto quedan igual de bloqueados,
  // y los cítricos siguen aptos como en la 17.
  it("zona 11 coherente con la 17 para subtropicales y cítricos", () => {
    for (const e of ["Lúcuma", "Chirimoya"]) {
      expect(evaluarEspecieEnZona(e, "Pichilemu").bloqueada).toBe(true);
      expect(evaluarEspecieEnZona(e, "Concepción").bloqueada).toBe(true);
    }
    for (const e of ["Limonero", "Naranjo", "Mandarino", "Pomelo"]) {
      expect(evaluarEspecieEnZona(e, "Pichilemu").bloqueada).toBe(false);
    }
  });

  it("arma un mensaje con especie, comuna, zona y razón", () => {
    const a = evaluarEspecieEnZona("Duraznero", "Arica");
    const msg = mensajeEspecieNoApta("Duraznero", "Arica", a);
    expect(msg).toContain("Arica (zona 1)");
    expect(msg).toContain("Elige una especie apta");
  });

  it("indexa las aptitudes por dbKey", () => {
    const r = aptitudesDeComuna("Arica", ["Duraznero", "Palto"]);
    expect(Object.keys(r)).toEqual(["Duraznero", "Palto"]);
    expect(r.Duraznero.bloqueada).toBe(true);
  });
});

describe("aptitud por ubicación del huerto (huertos en varias zonas)", () => {
  // Centro de un huerto dibujado en Pichilemu, cerca del pueblo.
  const huertoPichilemu = { lat: -34.39, lng: -72.0 };
  const huertoQuillota = { lat: -32.88, lng: -71.25 };

  it("la comuna sale del punto, no del perfil", () => {
    expect(comunaMasCercana(huertoPichilemu)).toBe("Pichilemu");
    expect(comunaMasCercana(huertoQuillota)).toBe("Quillota");
    expect(comunaDeUbicacion(huertoPichilemu, "Quillota")).toEqual({ comuna: "Pichilemu", origen: "huerto" });
    expect(comunaDeUbicacion(null, "Quillota")).toEqual({ comuna: "Quillota", origen: "perfil" });
  });

  it("perfil en Quillota no habilita una chirimoya en el huerto de Pichilemu", () => {
    expect(evaluarEspecieEnUbicacion("Chirimoya", huertoQuillota, "Quillota").bloqueada).toBe(false);
    const enPichilemu = evaluarEspecieEnUbicacion("Chirimoya", huertoPichilemu, "Quillota");
    expect(enPichilemu.bloqueada).toBe(true);
    expect(enPichilemu.comuna).toBe("Pichilemu");
  });

  it("perfil en Pichilemu no bloquea un palto en el huerto de Quillota", () => {
    expect(evaluarEspecieEnUbicacion("Palto", huertoQuillota, "Pichilemu").bloqueada).toBe(false);
  });
});

describe("comuna fijada del huerto (bordes entre comunas)", () => {
  const huertoPichilemu = { lat: -34.39, lng: -72.0 };

  it("sin comuna fijada usa el centroide más cercano", () => {
    expect(comunaDeHuerto(huertoPichilemu)).toBe("Pichilemu");
    expect(comunaDeHuerto({ ...huertoPichilemu, comuna: null })).toBe("Pichilemu");
  });

  it("la comuna fijada manda sobre el centroide, también al evaluar", () => {
    const vecina = comunasCercanas(huertoPichilemu).find((c) => c !== "Pichilemu")!;
    expect(comunaDeHuerto({ ...huertoPichilemu, comuna: vecina })).toBe(vecina);
    const a = evaluarEspecieEnUbicacion("Palto", { ...huertoPichilemu, comuna: vecina }, "Quillota");
    expect(a.comuna).toBe(vecina);
  });

  it("las vecinas empiezan por la más cercana y no incluyen comunas lejanas", () => {
    const v = comunasCercanas(huertoPichilemu, 6);
    expect(v).toHaveLength(6);
    expect(v[0]).toBe("Pichilemu");
    expect(v).not.toContain("Arica");
    expect(v).not.toContain("Quillota");
  });
});

describe("coherencia con el Excel y el clima de la DMC", () => {
  it("nombres oficiales de comuna, con los antiguos como alias", async () => {
    const { getZonaIdDeComuna, buscarComuna } = await import("@/lib/agronomy/comunas");
    expect(getZonaIdDeComuna("Llaillay")).toBe(6);
    expect(getZonaIdDeComuna("Llay-Llay")).toBe(6);
    expect(getZonaIdDeComuna("Til Til")).toBe(getZonaIdDeComuna("Tiltil"));
    expect(buscarComuna("Puerto Natales")?.comuna).toBe("Natales");
  });

  it("zona de comuna según el Excel: costa del Maule en la costa, Lolol en el valle", async () => {
    const { getZonaIdDeComuna } = await import("@/lib/agronomy/comunas");
    expect(getZonaIdDeComuna("Constitución")).toBe(11);
    expect(getZonaIdDeComuna("Pelluhue")).toBe(11);
    expect(getZonaIdDeComuna("Lolol")).toBe(10);
    expect(getZonaIdDeComuna("Renca")).toBe(7);
  });

  it("cítricos en riesgo donde la helada supera lo que aguanta la planta", () => {
    expect(evaluarEspecieEnZona("Naranjo", "Renca").estado).toBe("riesgo");
    expect(evaluarEspecieEnZona("Naranjo", "Arica").estado).toBe("si");
    expect(evaluarEspecieEnZona("Limonero", "Pichilemu").estado).toBe("si");
  });

  it("el texto de zonas recomendadas sale de la matriz", async () => {
    const { textoZonasRecomendadas } = await import("@/lib/agronomy/aptitud");
    const t = textoZonasRecomendadas("Palto")!;
    expect(t).toMatch(/^3-5,9 SÍ/);
    expect(t).toMatch(/11,.* NO/);
  });
});

describe("llaves del catálogo (fase 1 de normalización)", () => {
  it("solo acepta especies del catálogo, con su clave exacta", async () => {
    const { especieDelCatalogo } = await import("@/lib/agronomy/especieValida");
    expect(especieDelCatalogo.safeParse("Palto").success).toBe(true);
    expect(especieDelCatalogo.safeParse("Níspero Japonés").success).toBe(true);
    expect(especieDelCatalogo.safeParse("palto").success).toBe(false);
    expect(especieDelCatalogo.safeParse("Tomate").success).toBe(false);
  });

  it("Los Ángeles con su nombre oficial, y el antiguo como alias", async () => {
    const { getZonaIdDeComuna, buscarComuna } = await import("@/lib/agronomy/comunas");
    expect(getZonaIdDeComuna("Los Ángeles")).toBe(16);
    expect(buscarComuna("Los Angeles")?.comuna).toBe("Los Ángeles");
  });
});
