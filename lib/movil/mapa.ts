/**
 * Geometría del mapa del huerto. La posición de un árbol se guarda como en la
 * web (`lib/huerto/plano.ts`): de 0 a 1 dentro del rectángulo que encierra al
 * huerto, con x hacia el este e y hacia el norte. `tests/movil-mapa.test.ts`
 * exige que las dos coincidan.
 *
 * La usa la app (`@mapa`). Sin imports: la app solo empaqueta este archivo.
 */
export interface Punto { lat: number; lng: number }
/** De 0 a 1 dentro del rectángulo del huerto. */
export interface Pos { x: number; y: number }
/** [longitud, latitud], como en GeoJSON. Puede venir cerrado o abierto. */
export type Anillo = [number, number][];
/** Qué parte del mundo se ve: el centro y el zoom de los mapas web (admite decimales). */
export interface Camara { centro: Punto; zoom: number }
export interface Medida { ancho: number; alto: number }
export interface Pixel { x: number; y: number }

export const TESELA = 256;
export const ZOOM = { min: 4, max: 23 } as const;
/** El último nivel con fotos. Más cerca se agranda esa misma foto. */
export const ZOOM_FOTO = 19;
export const AREA_MAXIMA_M2 = 10_000_000;
const RADIO_TIERRA_M = 6_371_008.8;
const rad = (g: number) => (g * Math.PI) / 180;
const entre = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/* Mundo ↔ pantalla (Mercator web) --------------------------------------------- */

export function aMundo({ lat, lng }: Punto, zoom: number): Pixel {
  const lado = TESELA * 2 ** zoom;
  const s = Math.sin(rad(entre(lat, -85.05, 85.05)));
  return { x: ((lng + 180) / 360) * lado, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * lado };
}

export function deMundo({ x, y }: Pixel, zoom: number): Punto {
  const lado = TESELA * 2 ** zoom;
  return { lng: (x / lado) * 360 - 180, lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / lado))) * 180) / Math.PI };
}

export function aPantalla(p: Punto, c: Camara, m: Medida): Pixel {
  const [a, b] = [aMundo(p, c.zoom), aMundo(c.centro, c.zoom)];
  return { x: a.x - b.x + m.ancho / 2, y: a.y - b.y + m.alto / 2 };
}

export function dePantalla(p: Pixel, c: Camara, m: Medida): Punto {
  const b = aMundo(c.centro, c.zoom);
  return deMundo({ x: b.x + p.x - m.ancho / 2, y: b.y + p.y - m.alto / 2 }, c.zoom);
}

/** La cámara después de arrastrar (dx, dy) y agrandar `escala` veces alrededor de `foco`. */
export function moverCamara(c: Camara, m: Medida, dx: number, dy: number, escala = 1, foco: Pixel = { x: m.ancho / 2, y: m.alto / 2 }): Camara {
  const zoom = entre(c.zoom + Math.log2(escala), ZOOM.min, ZOOM.max);
  const k = 2 ** (zoom - c.zoom);
  // Lo que estaba bajo el foco sigue bajo el foco (más el arrastre).
  const centro = { x: foco.x + (m.ancho / 2 - foco.x - dx) / k, y: foco.y + (m.alto / 2 - foco.y - dy) / k };
  return { centro: dePantalla(centro, c, m), zoom };
}

/** La cámara que muestra el huerto completo, con aire alrededor. */
export function encuadrar(anillo: Anillo, m: Medida, margen: number): Camara {
  const c = cajaDe(anillo);
  const [no, se] = [aMundo({ lat: c.maxLat, lng: c.minLng }, 0), aMundo({ lat: c.minLat, lng: c.maxLng }, 0)];
  const cabe = Math.min((m.ancho - 2 * margen) / Math.max(se.x - no.x, 1e-12), (m.alto - 2 * margen) / Math.max(se.y - no.y, 1e-12));
  return { centro: deMundo({ x: (no.x + se.x) / 2, y: (no.y + se.y) / 2 }, 0), zoom: entre(Math.log2(Math.max(cabe, 1)), ZOOM.min, ZOOM.max) };
}

export interface Tesela { z: number; x: number; y: number; izq: number; arriba: number; lado: number }

/** Las fotos de un nivel que caen en la pantalla, con su lugar y tamaño. */
export function teselas(c: Camara, m: Medida, nivel: number): Tesela[] {
  const lado = TESELA * 2 ** (c.zoom - nivel);
  const centro = aMundo(c.centro, c.zoom);
  const [x0, y0] = [centro.x - m.ancho / 2, centro.y - m.alto / 2];
  const max = 2 ** nivel - 1;
  const out: Tesela[] = [];
  for (let y = Math.max(0, Math.floor(y0 / lado)); y <= Math.min(max, Math.floor((y0 + m.alto) / lado)); y++)
    for (let x = Math.max(0, Math.floor(x0 / lado)); x <= Math.min(max, Math.floor((x0 + m.ancho) / lado)); x++)
      out.push({ z: nivel, x, y, izq: x * lado - x0, arriba: y * lado - y0, lado });
  return out;
}

/**
 * Niveles que se dibujan uno sobre otro. Donde no hay foto de cerca (pasa en el
 * campo) o aún no llega, se ve la de más lejos en vez de un hueco.
 */
export function nivelesDe(zoom: number): number[] {
  const arriba = entre(Math.round(zoom), ZOOM.min, ZOOM_FOTO);
  return [arriba - 4, arriba - 2, arriba].filter((n) => n >= 0);
}

/* El huerto --------------------------------------------------------------------- */

export function cajaDe(anillo: Anillo) {
  const lngs = anillo.map((p) => p[0]);
  const lats = anillo.map((p) => p[1]);
  return { minLng: Math.min(...lngs), maxLng: Math.max(...lngs), minLat: Math.min(...lats), maxLat: Math.max(...lats) };
}

export function puntoDe(pos: Pos, anillo: Anillo): Punto {
  const c = cajaDe(anillo);
  return { lng: c.minLng + pos.x * (c.maxLng - c.minLng), lat: c.minLat + pos.y * (c.maxLat - c.minLat) };
}

export function posDe({ lat, lng }: Punto, anillo: Anillo): Pos {
  const c = cajaDe(anillo);
  const [dx, dy] = [c.maxLng - c.minLng, c.maxLat - c.minLat];
  if (dx <= 0 || dy <= 0) return { x: 0.5, y: 0.5 };
  const mil = (n: number) => Math.round(entre(n, 0, 1) * 1000) / 1000;
  return { x: mil((lng - c.minLng) / dx), y: mil((lat - c.minLat) / dy) };
}

export function estaDentro({ lat, lng }: Punto, anillo: Anillo): boolean {
  let dentro = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, yi] = anillo[i];
    const [xj, yj] = anillo[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

const abierto = (a: Anillo): Anillo => (a.length > 1 && a[0][0] === a[a.length - 1][0] && a[0][1] === a[a.length - 1][1] ? a.slice(0, -1) : a);

export function areaM2(anillo: Anillo): number {
  const a = abierto(anillo);
  if (a.length < 3) return 0;
  let total = 0;
  for (let i = 0; i < a.length; i++) {
    const [lng1, lat1] = a[i];
    const [lng2, lat2] = a[(i + 1) % a.length];
    total += rad(lng2 - lng1) * (2 + Math.sin(rad(lat1)) + Math.sin(rad(lat2)));
  }
  return Math.abs((total * RADIO_TIERRA_M * RADIO_TIERRA_M) / 2);
}

/** Si dos lados se cruzan, el dibujo es un moño y no un terreno. */
export function seCruza(anillo: Anillo): boolean {
  const a = abierto(anillo);
  const giro = (p: number[], q: number[], r: number[]) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  for (let i = 0; i < a.length; i++)
    for (let j = i + 2; j < a.length; j++) {
      if (i === 0 && j === a.length - 1) continue;
      const [p, q, r, s] = [a[i], a[i + 1], a[j], a[(j + 1) % a.length]];
      if (giro(p, q, r) !== giro(p, q, s) && giro(r, s, p) !== giro(r, s, q)) return true;
    }
  return false;
}

/** El huerto como lo guarda la web: un GeoJSON con el borde cerrado. */
export function terrenoDe(esquinas: Punto[]) {
  const borde: Anillo = esquinas.map((p) => [p.lng, p.lat]);
  return { type: "Feature" as const, properties: {}, geometry: { type: "Polygon" as const, coordinates: [[...borde, borde[0]]] } };
}

/** El borde de un `terreno_geojson` de la base; null si no es un terreno. */
export function anilloDe(terreno: unknown): Anillo | null {
  const g = (terreno as { geometry?: { type?: unknown; coordinates?: unknown } } | null)?.geometry;
  const borde = g?.type === "Polygon" && Array.isArray(g.coordinates) ? (g.coordinates[0] as unknown) : null;
  if (!Array.isArray(borde) || borde.length < 4) return null;
  return borde.every((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) ? (borde as Anillo) : null;
}

/** Metros entre dos puntos cercanos o lejanos (haversine). */
export function metros(a: Punto, b: Punto): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * RADIO_TIERRA_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Cuántos píxeles mide un metro en el centro de la cámara. */
export const pixelesPorMetro = (c: Camara) => (TESELA * 2 ** c.zoom) / (2 * Math.PI * RADIO_TIERRA_M * Math.cos(rad(c.centro.lat)));

/** «80 metros», «1,5 kilómetros» o «320 kilómetros». */
export function textoDistancia(m: number): string {
  const cerca = Math.max(10, Math.round(m / 10) * 10);
  if (cerca < 1000) return `${cerca} metros`;
  const km = m < 10_000 ? Math.round(m / 100) / 10 : Math.round(m / 1000);
  return `${String(km).replace(".", ",").replace(/\B(?=(\d{3})+$)/g, ".")} ${km === 1 ? "kilómetro" : "kilómetros"}`;
}

/** «320 m²» o «1,5 hectáreas». */
export function textoArea(m2: number): string {
  const con = (n: number, dec: number) => {
    const [ent, d] = n.toFixed(dec).split(".");
    const miles = ent.replace(/\B(?=(\d{3})+$)/g, ".");
    return d && Number(d) ? `${miles},${d}` : miles;
  };
  if (m2 < 10_000) return `${con(m2, 0)} m²`;
  const ha = con(m2 / 10_000, 1);
  return `${ha} ${ha === "1" ? "hectárea" : "hectáreas"}`;
}

/**
 * Lugares para `n` árboles nuevos: en hileras parejas dentro del borde y sin
 * caer encima de los que ya están. Después la persona los arrastra a su sitio.
 */
export function repartir(n: number, anillo: Anillo, ocupados: Pos[] = []): Pos[] {
  if (n <= 0) return [];
  const c = cajaDe(anillo);
  const aspecto = Math.max(((c.maxLng - c.minLng) * Math.cos(rad((c.minLat + c.maxLat) / 2))) / Math.max(c.maxLat - c.minLat, 1e-12), 0.05);
  let mejor: Pos[] = [];
  const adentro = (p: Pos) => estaDentro(puntoDe(p, anillo), anillo);
  // De hileras holgadas a apretadas, hasta que quepan todos.
  for (let filas = 1; filas <= 60; filas++) {
    const columnas = Math.max(1, Math.round(filas * aspecto));
    // Que la copa no pise el cerco.
    const [ax, ay] = [Math.min(0.1, 0.35 / columnas), Math.min(0.1, 0.35 / filas)];
    const lugares: Pos[] = [];
    for (let f = 0; f < filas; f++)
      for (let col = 0; col < columnas; col++) {
        const p = { x: (col + 0.5) / columnas, y: 1 - (f + 0.5) / filas };
        const libre = ocupados.every((o) => Math.hypot((o.x - p.x) * aspecto, o.y - p.y) > 0.6 / filas);
        if (libre && adentro(p) && [[ax, ay], [ax, -ay], [-ax, ay], [-ax, -ay]].every(([dx, dy]) => adentro({ x: p.x + dx, y: p.y + dy }))) lugares.push(p);
      }
    if (lugares.length > mejor.length) mejor = lugares;
    if (lugares.length >= n) break;
  }
  const centro = { x: 0.5, y: 0.5 };
  return Array.from({ length: n }, (_, i) => {
    const p = mejor.length ? mejor[i % mejor.length] : centro;
    return { x: Math.round(p.x * 1000) / 1000, y: Math.round(p.y * 1000) / 1000 };
  });
}
