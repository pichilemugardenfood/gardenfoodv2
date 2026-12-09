import { describe, expect, it } from "vitest";

import { INICIO_MES, ventanasDe } from "@/lib/landing/fenologia3d";
import { PARADAS, RITMO, anclasDe, puntoDeVideo, ritmoDe } from "@/lib/landing/recorrido-video";
import type { MarcaMes } from "@/lib/landing/tira";

// La tira del duraznero en la zona central: poda Jun–Jul, flor Sep, cosecha Dic–Feb.
const TIRA: MarcaMes[] = Array.from({ length: 12 }, (_, i) => ({
  poda: i === 5 || i === 6,
  flor: i === 8,
  cosecha: i === 11 || i <= 1,
}));
const V = ventanasDe(TIRA);
const medio = (mes: number) => INICIO_MES[mes] + 15;

describe("anclas de la cinta", () => {
  it("hay una por parada, en orden y dentro del año", () => {
    const a = anclasDe(V);
    expect(a).toHaveLength(PARADAS.length);
    expect(a[0]).toBe(0);
    for (let i = 1; i < a.length; i++) expect(a[i]).toBeGreaterThan(a[i - 1]);
    expect(a[a.length - 1]).toBeLessThan(365);
  });

  it("siguen a la base: si la flor se atrasa un mes, su parada también", () => {
    const tarde = ventanasDe(TIRA.map((m, i) => ({ ...m, flor: i === 9 })));
    expect(anclasDe(tarde)[3] - anclasDe(V)[3]).toBeCloseTo(INICIO_MES[9] - INICIO_MES[8], 0);
  });

  it("no se desordenan con fechas imposibles", () => {
    const rara = { ...V, florInicio: V.podaCentro + 2, cosechaInicio: V.podaCentro + 3, cosechaFin: V.podaCentro + 4 };
    const a = anclasDe(rara);
    for (let i = 1; i < a.length; i++) expect(a[i]).toBeGreaterThan(a[i - 1]);
    expect(a[a.length - 1]).toBeLessThan(365);
  });
});

describe("del día al punto de la cinta", () => {
  it("cada fecha cae en el clip de su etapa", () => {
    const clipDe = (dia: number) => PARADAS[puntoDeVideo(dia, V).clip];
    expect(clipDe(V.podaCentro + 1)).toBe("poda"); // recién podado: hacia el pintado
    expect(clipDe(medio(6) + 20)).toBe("pasta"); // principios de agosto: hacia la yema
    expect(clipDe(INICIO_MES[8] + 2)).toBe("yema"); // abre la flor
    expect(clipDe(medio(9))).toBe("abono"); // octubre: brota la hoja, cuaja
    expect(clipDe(medio(11))).toBe("raleo"); // diciembre: el fruto engorda
    expect(clipDe(medio(1))).toBe("cosecha"); // febrero: se termina de cosechar
    expect(clipDe(medio(3))).toBe("postcosecha"); // abril: hacia la caída de hoja
    expect(clipDe(medio(5))).toBe("otono"); // junio: hacia la poda
  });

  it("la poda es el empalme: termina el último clip y empieza el primero", () => {
    expect(puntoDeVideo(V.podaCentro, V)).toEqual({ clip: 0, t: 0 });
    const antes = puntoDeVideo(V.podaCentro - 0.01, V);
    expect(antes.clip).toBe(PARADAS.length - 1);
    expect(antes.t).toBeGreaterThan(0.99);
  });

  it("avanza sin saltos ni retrocesos durante un año entero", () => {
    const hoy = medio(11);
    let previo = -1;
    for (let d = hoy; d <= hoy + 365; d += 0.5) {
      const p = puntoDeVideo(d, V);
      let lineal = p.clip + p.t;
      while (lineal < previo - 3) lineal += PARADAS.length;
      expect(lineal).toBeGreaterThanOrEqual(previo - 1e-9);
      if (previo >= 0) expect(lineal - previo).toBeLessThan(0.3);
      previo = lineal;
    }
  });

  it("acepta días más allá de diciembre", () => {
    expect(puntoDeVideo(medio(0) + 365, V)).toEqual(puntoDeVideo(medio(0), V));
  });
});

describe("ritmo de cada clip", () => {
  it("sin curva, el clip avanza parejo", () => {
    expect(ritmoDe(0, 0.3)).toBeCloseTo(0.3);
  });

  it("a mediados de febrero, plena cosecha, el árbol sigue con fruta", () => {
    const p = puntoDeVideo(medio(1), V);
    expect(PARADAS[p.clip]).toBe("cosecha");
    expect(ritmoDe(p.clip, p.t)).toBeLessThan(0.3);
  });

  it("toda curva empieza en 0, termina en 1 y nunca retrocede", () => {
    for (const clip of Object.keys(RITMO).map(Number)) {
      expect(ritmoDe(clip, 0)).toBe(0);
      expect(ritmoDe(clip, 1)).toBe(1);
      let previo = 0;
      for (let t = 0; t <= 1; t += 0.01) {
        const y = ritmoDe(clip, t);
        expect(y).toBeGreaterThanOrEqual(previo - 1e-9);
        previo = y;
      }
    }
  });
});
