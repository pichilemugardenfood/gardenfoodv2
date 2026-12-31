import { describe, expect, it } from "vitest";

import { anilloDe, aPantalla, areaM2, dePantalla, encuadrar, estaDentro, metros, moverCamara, nivelesDe, pixelesPorMetro, posDe, puntoDe, repartir, seCruza, terrenoDe, teselas, textoArea, textoDistancia, type Anillo } from "@/lib/movil/mapa";
import { latLngDesdePos, posDesdeLatLng, puntoEnPoligono } from "@/lib/huerto/plano";
import { parseTerrenoFeature, terrenoAreaM2 } from "@/lib/huerto/terreno";

/** Un huerto inclinado, de los que se dibujan de verdad, y una ele. */
const INCLINADO: Anillo = [[-72.005, -34.3855], [-72.0041, -34.3851], [-72.0038, -34.3857], [-72.0047, -34.3861], [-72.005, -34.3855]];
const ELE: Anillo = [[-71, -34], [-70.999, -34], [-70.999, -34.0005], [-70.9995, -34.0005], [-70.9995, -34.001], [-71, -34.001], [-71, -34]];
const M = { ancho: 360, alto: 320 };

describe("mapa de la app: calza con el de la web", () => {
  it.each([["inclinado", INCLINADO], ["ele", ELE]])("un árbol queda en el mismo punto (%s)", (_n, borde) => {
    for (const pos of [{ x: 0, y: 0 }, { x: 0.25, y: 0.8 }, { x: 1, y: 1 }]) {
      const [app, web] = [puntoDe(pos, borde), latLngDesdePos(pos, [borde])];
      expect(app.lat).toBeCloseTo(web.lat, 10);
      expect(app.lng).toBeCloseTo(web.lng, 10);
      const [a, b] = [posDe(app, borde), posDesdeLatLng(web, [borde])];
      expect(a.x).toBeCloseTo(b.x, 3);
      expect(a.y).toBeCloseTo(b.y, 3);
      expect(estaDentro(app, borde)).toBe(puntoEnPoligono(web, borde));
    }
    expect(areaM2(borde)).toBeCloseTo(terrenoAreaM2([borde]), 6);
  });

  it("la web acepta el huerto que guarda la app, y la app lee el de la web", () => {
    const terreno = terrenoDe(INCLINADO.slice(0, 4).map(([lng, lat]) => ({ lat, lng })));
    expect(parseTerrenoFeature(terreno)).toEqual(terreno);
    expect(anilloDe(terreno)).toEqual(INCLINADO);
    for (const malo of [null, {}, { geometry: { type: "Point", coordinates: [1, 2] } }, { geometry: { type: "Polygon", coordinates: [[[1, 2]]] } }]) expect(anilloDe(malo)).toBeNull();
  });
});

describe("mapa de la app: mover y acercar", () => {
  it("encuadra el huerto completo", () => {
    const c = encuadrar(INCLINADO, M, 40);
    const p = INCLINADO.map(([lng, lat]) => aPantalla({ lat, lng }, c, M));
    for (const { x, y } of p) {
      expect(x).toBeGreaterThanOrEqual(39.9);
      expect(x).toBeLessThanOrEqual(320.1);
      expect(y).toBeGreaterThanOrEqual(39.9);
      expect(y).toBeLessThanOrEqual(280.1);
    }
  });
  it("al acercar con los dedos, lo que está bajo ellos no se corre", () => {
    const c = encuadrar(INCLINADO, M, 40);
    const foco = { x: 90, y: 210 };
    const antes = dePantalla(foco, c, M);
    const despues = aPantalla(antes, moverCamara(c, M, 12, -7, 1.7, foco), M);
    expect(despues.x).toBeCloseTo(foco.x + 12, 4);
    expect(despues.y).toBeCloseTo(foco.y - 7, 4);
  });
  it("las fotos cubren toda la pantalla, también más cerca del último nivel", () => {
    for (const zoom of [15.3, 18.9, 21.6]) {
      const c = { centro: { lat: -34.3856, lng: -72.0044 }, zoom };
      const nivel = nivelesDe(zoom).at(-1)!;
      expect(nivel).toBeLessThanOrEqual(19);
      const t = teselas(c, M, nivel);
      expect(Math.min(...t.map((x) => x.izq))).toBeLessThanOrEqual(0);
      expect(Math.max(...t.map((x) => x.izq + x.lado))).toBeGreaterThanOrEqual(M.ancho);
      expect(Math.min(...t.map((x) => x.arriba))).toBeLessThanOrEqual(0);
      expect(Math.max(...t.map((x) => x.arriba + x.lado))).toBeGreaterThanOrEqual(M.alto);
      expect(t.length).toBeLessThan(20);
    }
  });
});

describe("mapa de la app: dónde está la persona", () => {
  it("mide distancias como un mapa", () => {
    // De la Plaza de Armas de Santiago a Pichilemu, en línea recta.
    expect(metros({ lat: -33.4378, lng: -70.6505 }, { lat: -34.3866, lng: -72.0034 }) / 1000).toBeCloseTo(163, -1);
    expect(metros({ lat: -34, lng: -71 }, { lat: -34, lng: -71 })).toBe(0);
  });
  it("el círculo de margen mide lo que dice", () => {
    const c = { centro: { lat: -34.385, lng: -72 }, zoom: 18 };
    const b = { lat: -34.385, lng: -71.999 };
    const px = aPantalla(b, c, M).x - aPantalla(c.centro, c, M).x;
    expect(px / pixelesPorMetro(c)).toBeCloseTo(metros(c.centro, b), 0);
  });
  it("las distancias se leen fácil", () => {
    expect([3, 84, 996, 1000, 1540, 12_400, 1_234_000].map(textoDistancia)).toEqual(["10 metros", "80 metros", "1 kilómetro", "1 kilómetro", "1,5 kilómetros", "12 kilómetros", "1.234 kilómetros"]);
  });
});

describe("mapa de la app: ubicar árboles", () => {
  it.each([1, 3, 12, 80, 200])("reparte %i adentro y sin encimarlos", (n) => {
    for (const borde of [INCLINADO, ELE]) {
      const ocupados = [{ x: 0.5, y: 0.5 }];
      const lugares = repartir(n, borde, ocupados);
      expect(lugares).toHaveLength(n);
      for (const p of lugares) expect(estaDentro(puntoDe(p, borde), borde)).toBe(true);
      // Con pocos árboles, ninguno queda encima del cerco.
      if (n <= 12) for (const p of lugares) for (const d of [-0.02, 0.02]) expect(estaDentro(puntoDe({ x: p.x + d, y: p.y + d }, borde), borde)).toBe(true);
      expect(new Set(lugares.map((p) => `${p.x},${p.y}`)).size).toBe(n);
      expect(lugares).not.toContainEqual(ocupados[0]);
    }
  });
  it("reconoce un dibujo cruzado", () => {
    expect(seCruza(INCLINADO)).toBe(false);
    expect(seCruza(ELE)).toBe(false);
    expect(seCruza([[0, 0], [1, 1], [1, 0], [0, 1]])).toBe(true);
  });
  it("la superficie se lee fácil", () => {
    expect([85.4, 1250, 10_000, 15_400, 23_000_000].map(textoArea)).toEqual(["85 m²", "1.250 m²", "1 hectárea", "1,5 hectáreas", "2.300 hectáreas"]);
  });
});
