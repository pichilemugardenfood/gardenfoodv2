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
  it("bloquea una especie marcada «no» en la zona de la comuna", () => {
    const a = evaluarEspecieEnZona("Duraznero", "Arica");
    expect(a.zonaId).toBe(1);
    expect(a.estado).toBe("no");
    expect(a.bloqueada).toBe(true);
    expect(a.razon).toMatch(/frío/);
  });

  it("permite con aviso una especie en «riesgo»", () => {
    const a = evaluarEspecieEnZona("Duraznero", "Antofagasta");
    expect(a.estado).toBe("riesgo");
    expect(a.bloqueada).toBe(false);
    expect(a.razon).toBeTruthy();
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

  it("bloquea el palto en Pichilemu (zona 11, corrección manual)", () => {
    const a = evaluarEspecieEnZona("Palto", "Pichilemu");
    expect(a.zonaId).toBe(11);
    expect(a.estado).toBe("no");
    expect(a.bloqueada).toBe(true);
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

  it("perfil en Quillota no habilita un palto en el huerto de Pichilemu", () => {
    expect(evaluarEspecieEnUbicacion("Palto", huertoQuillota, "Quillota").bloqueada).toBe(false);
    const enPichilemu = evaluarEspecieEnUbicacion("Palto", huertoPichilemu, "Quillota");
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
