import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import {
  DIAS_ANIO,
  caidaDeHoja,
  estadoArbol,
  frutoEnArbol,
  hitosDe,
  solDe,
  suave,
  tras,
  verdorPasto,
  type VentanasFenologia,
} from "@/lib/landing/fenologia3d";

/**
 * El duraznero de la portada, generado con código y dibujado en tiempo real.
 *
 * No hay modelos ni texturas descargadas: el árbol se construye rama por rama
 * (vaso abierto, como se forma un duraznero), y cada hoja, flor y fruto es una
 * instancia que crece, cambia de color o cae según el día del año que marca el
 * scroll. El módulo se carga aparte (import dinámico) para que Three.js no
 * pese en la primera pintura de la página.
 */

export type OpcionesEscena = {
  ventanas: VentanasFenologia;
  /** Intensidad de riego por mes (0–1), del calendario de la especie. */
  riego: number[];
  /** Equipos modestos: menos hojas, sombras y resolución. */
  lite: boolean;
  /** «Reducir movimiento»: sin viento ni inercia. */
  quieta: boolean;
};

export type EscenaEstaciones = {
  /** `dia` puede pasar de 365: es continuo a lo largo del recorrido. */
  fijar(dia: number, progreso: number, cierre: number): void;
  activar(activa: boolean): void;
  destruir(): void;
};

const ARRIBA = new THREE.Vector3(0, 1, 0);
const TAU = Math.PI * 2;

function azarDe(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function perpendicular(d: THREE.Vector3): THREE.Vector3 {
  const eje = Math.abs(d.y) < 0.9 ? ARRIBA : new THREE.Vector3(1, 0, 0);
  return new THREE.Vector3().crossVectors(d, eje).normalize();
}

/* ───────────────────────── Madera: tronco y ramas ───────────────────────── */

type Rama = { pts: THREE.Vector3[]; radios: number[] };

function crecer(
  rnd: () => number,
  inicio: THREE.Vector3,
  dir: THREE.Vector3,
  largo: number,
  r0: number,
  r1: number,
  tramos: number,
  haciaArriba: number,
  ruido: number,
): Rama {
  const pts = [inicio.clone()];
  const radios = [r0];
  const d = dir.clone().normalize();
  const p = inicio.clone();
  for (let i = 1; i <= tramos; i++) {
    d.x += (rnd() - 0.5) * ruido;
    d.y += haciaArriba / tramos + (rnd() - 0.5) * ruido * 0.6;
    d.z += (rnd() - 0.5) * ruido;
    d.normalize();
    p.addScaledVector(d, largo / tramos);
    pts.push(p.clone());
    radios.push(r0 + (r1 - r0) * (i / tramos));
  }
  return { pts, radios };
}

function enRama(r: Rama, t: number): { p: THREE.Vector3; d: THREE.Vector3; radio: number } {
  const x = t * (r.pts.length - 1);
  const i = Math.min(r.pts.length - 2, Math.floor(x));
  const f = x - i;
  return {
    p: r.pts[i].clone().lerp(r.pts[i + 1], f),
    d: r.pts[i + 1].clone().sub(r.pts[i]).normalize(),
    radio: r.radios[i] + (r.radios[i + 1] - r.radios[i]) * f,
  };
}

type Acumulado = { pos: number[]; nor: number[]; col: number[]; idx: number[] };

/** Añade un tubo (anillos a lo largo de la rama) a la malla de madera. */
function tubo(r: Rama, lados: number, out: Acumulado, corteza: (p: THREE.Vector3, c: THREE.Color) => void): void {
  const base = out.pos.length / 3;
  const c = new THREE.Color();
  const t = new THREE.Vector3();
  const n = new THREE.Vector3();
  const b = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i < r.pts.length; i++) {
    const a = r.pts[Math.max(0, i - 1)];
    const z = r.pts[Math.min(r.pts.length - 1, i + 1)];
    t.subVectors(z, a).normalize();
    if (i === 0) n.copy(perpendicular(t));
    else n.addScaledVector(t, -n.dot(t)).normalize();
    b.crossVectors(t, n);
    for (let j = 0; j < lados; j++) {
      const ang = (j / lados) * TAU;
      v.copy(n).multiplyScalar(Math.cos(ang)).addScaledVector(b, Math.sin(ang));
      out.nor.push(v.x, v.y, v.z);
      v.multiplyScalar(r.radios[i]).add(r.pts[i]);
      out.pos.push(v.x, v.y, v.z);
      corteza(v, c);
      out.col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < r.pts.length - 1; i++) {
    for (let j = 0; j < lados; j++) {
      const a = base + i * lados + j;
      const d = base + i * lados + ((j + 1) % lados);
      out.idx.push(a, d, a + lados, d, d + lados, a + lados);
    }
  }
}

function desviar(rnd: () => number, d: THREE.Vector3, angMin: number, angMax: number, arriba: number): THREE.Vector3 {
  const eje = perpendicular(d).applyAxisAngle(d, rnd() * TAU);
  const out = d.clone().applyAxisAngle(eje, angMin + rnd() * (angMax - angMin));
  out.y += arriba;
  return out.normalize();
}

/* ─────────────────────── Geometrías de hoja, flor y fruto ─────────────────────── */

/** Hoja lanceolada del duraznero: larga, angosta, plegada en el nervio central. */
function geoHoja(): THREE.BufferGeometry {
  const tramos = 4;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= tramos; i++) {
    const v = i / tramos;
    const w = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.75)), 0.9) * 0.125;
    const z = -0.2 * v * v;
    pos.push(-w, v, z + 0.4 * w, 0, v, z, w, v, z + 0.4 * w);
    col.push(0.9, 0.9, 0.9, 1.12, 1.12, 1.05, 0.9, 0.9, 0.9);
  }
  for (let i = 0; i < tramos; i++) {
    const a = i * 3;
    idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Flor de cinco pétalos, mirando a +Y. */
function geoFlor(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const dentro = new THREE.Color("#d2567f");
  const fuera = new THREE.Color("#f6bfd2");
  const centro = new THREE.Color("#8f2a52");
  const c = new THREE.Color();
  const v = new THREE.Vector3();
  const poner = (x: number, y: number, z: number, ang: number, k: number) => {
    v.set(x, y, z).applyAxisAngle(ARRIBA, ang);
    pos.push(v.x, v.y, v.z);
    c.copy(dentro).lerp(fuera, k);
    col.push(c.r, c.g, c.b);
  };
  for (let p = 0; p < 5; p++) {
    const ang = (p / 5) * TAU;
    const b = pos.length / 3;
    poner(0, 0, 0.08, ang, 0);
    poner(-0.3, 0.05, 0.42, ang, 0.45);
    poner(0.3, 0.05, 0.42, ang, 0.45);
    poner(-0.4, 0.16, 0.78, ang, 0.85);
    poner(0.4, 0.16, 0.78, ang, 0.85);
    poner(0, 0.3, 1, ang, 1);
    idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4, b + 3, b + 5, b + 4);
  }
  // Centro: un pequeño cono oscuro con los estambres.
  const b = pos.length / 3;
  for (let j = 0; j < 6; j++) {
    const ang = (j / 6) * TAU;
    pos.push(Math.cos(ang) * 0.14, 0.03, Math.sin(ang) * 0.14);
    col.push(centro.r, centro.g, centro.b);
  }
  pos.push(0, 0.2, 0);
  col.push(1, 0.82, 0.45);
  for (let j = 0; j < 6; j++) idx.push(b + j, b + 6, b + ((j + 1) % 6));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Durazno: esfera con la sutura marcada y chapa roja en una cara. */
function geoFruto(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 12, 9);
  const pos = g.attributes.position;
  const col: number[] = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ang = Math.atan2(v.z, v.x);
    const surco = 1 - 0.07 * Math.exp(-((ang / 0.3) ** 2)) * (1 - Math.abs(v.y) * 0.5);
    v.x *= surco;
    v.z *= surco;
    if (v.y < 0) v.y *= 1.06;
    v.y -= 0.08 * Math.exp(-(((1 - v.y) / 0.25) ** 2));
    pos.setXYZ(i, v.x, v.y, v.z);
    // Chapa: la cara que mira al sol se tiñe de rojo.
    const chapa = suave(-0.2, 0.9, v.x * 0.8 + v.y * 0.4);
    col.push(1, 1 - 0.5 * chapa, 1 - 0.42 * chapa);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

function geoBrizna(): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  const pos = [-0.06, 0, 0, 0.06, 0, 0, -0.045, 0.4, 0.05, 0.045, 0.4, 0.05, -0.025, 0.75, 0.14, 0.025, 0.75, 0.14, 0, 1, 0.26];
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]);
  g.computeVertexNormals();
  return g;
}

/** Viento en el vértice: las instancias se mecen sin recalcular matrices. */
function conViento(material: THREE.MeshStandardMaterial, tiempo: { value: number }, fuerza: number): void {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTiempo = tiempo;
    shader.vertexShader =
      "uniform float uTiempo;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float fase = instanceMatrix[3].x * 2.3 + instanceMatrix[3].z * 1.7 + instanceMatrix[3].y;
          float punta = position.y * position.y;
          transformed.z += sin(uTiempo * 1.25 + fase) * ${fuerza.toFixed(3)} * punta;
          transformed.x += sin(uTiempo * 0.9 + fase * 1.3) * ${(fuerza * 0.45).toFixed(3)} * punta;
        #endif`,
      );
  };
}

/* ───────────────────────────── La escena ───────────────────────────── */

type Brote = { base: THREE.Vector3; quat: THREE.Quaternion; largo: number; radio: number; podado: boolean };
type Hoja = { pos: THREE.Vector3; quat: THREE.Quaternion; escala: number; azar: number; brote: number; f: number; tono: number };
type Flor = { pos: THREE.Vector3; quat: THREE.Quaternion; escala: number; azar: number };
type Fruto = { pos: THREE.Vector3; quat: THREE.Quaternion; radio: number; azar: number; raleado: boolean };
type EnSuelo = { pos: THREE.Vector3; quat: THREE.Quaternion; escala: number; azar: number };

// Marco de plantación: metros entre hileras y entre árboles de la misma hilera.
const ENTRE_HILERAS = 4.5;
const SOBRE_HILERA = 3.4;

// Encuadres a lo largo del año: [día, distancia, altura del foco, elevación°].
// Cerca en la flor y en la cosecha; lejos en invierno, para ver la estructura.
const ENCUADRES: [number, number, number, number][] = [
  [10, 5.6, 1.4, 9],
  [75, 8.2, 1.3, 11],
  [120, 9.0, 1.25, 9],
  [195, 9.6, 1.3, 7],
  [258, 5.4, 1.55, 8],
  [300, 6.4, 1.4, 11],
  [335, 7.4, 1.35, 10],
];

function encuadreDe(dia: number): [number, number, number] {
  const d = tras(dia, 0);
  let i = ENCUADRES.length - 1;
  for (let k = 0; k < ENCUADRES.length; k++) if (ENCUADRES[k][0] <= d) i = k;
  if (d < ENCUADRES[0][0]) i = ENCUADRES.length - 1;
  const a = ENCUADRES[i];
  const b = ENCUADRES[(i + 1) % ENCUADRES.length];
  const tramo = tras(b[0], a[0]) || DIAS_ANIO;
  const f = suave(0, 1, tras(d, a[0]) / tramo);
  return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f];
}

export function crearEscena(canvas: HTMLCanvasElement, opciones: OpcionesEscena): EscenaEstaciones {
  const { ventanas, riego, lite, quieta } = opciones;
  const hitos = hitosDe(ventanas);
  const rnd = azarDe(20260917);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !lite,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  // El fondo es el de la página: la tarjeta del escenario se ve a través del lienzo.
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const entorno = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = entorno;
  scene.environmentIntensity = 0.38;

  const camara = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  const cielo = new THREE.HemisphereLight(0xffffff, 0xb7a28a, 0.5);
  scene.add(cielo);
  const sol = new THREE.DirectionalLight(0xffffff, 3);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(lite ? 1536 : 3072);
  sol.shadow.camera.near = 1;
  sol.shadow.camera.far = 80;
  sol.shadow.camera.left = -13;
  sol.shadow.camera.right = 13;
  sol.shadow.camera.top = 13;
  sol.shadow.camera.bottom = -13;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.03;
  sol.shadow.radius = 3;
  scene.add(sol, sol.target);
  sol.target.position.set(0, 1, -5);
  let luzBase = 1;

  const tiempo = { value: 0 };
  const arbol = new THREE.Group();
  scene.add(arbol);

  /* ── Madera ── */
  const madera: Acumulado = { pos: [], nor: [], col: [], idx: [] };
  const colCorteza = new THREE.Color("#6a584b");
  const colMusgo = new THREE.Color("#7d7a66");
  const corteza = (p: THREE.Vector3, c: THREE.Color) => {
    const veta = 0.5 + 0.5 * Math.sin(p.y * 38 + Math.sin(p.x * 21 + p.z * 17) * 2.2);
    const mancha = 0.5 + 0.5 * Math.sin(p.x * 7.3 + p.y * 3.1 + p.z * 5.7);
    c.copy(colCorteza).lerp(colMusgo, mancha * 0.35).multiplyScalar(0.74 + 0.36 * veta);
  };

  const brotes: Brote[] = [];
  const hojas: Hoja[] = [];
  const flores: Flor[] = [];
  const frutos: Fruto[] = [];
  const m4 = new THREE.Matrix4();
  const ejeX = new THREE.Vector3();
  const ejeZ = new THREE.Vector3();

  const brotar = (rama: Rama, t: number, terminal: boolean) => {
    const { p, d, radio } = enRama(rama, t);
    const dir = terminal ? desviar(rnd, d, 0.05, 0.3, 0.1) : desviar(rnd, d, 0.6, 1.15, 0.28);
    const largo = 0.3 + rnd() * 0.3;
    // Se podan las ramillas verticales («chupones») y cerca de un tercio del resto.
    const podado = dir.y > 0.86 || rnd() < 0.3;
    const quat = new THREE.Quaternion().setFromUnitVectors(ARRIBA, dir);
    const indice = brotes.length;
    brotes.push({ base: p.clone().addScaledVector(dir, -radio * 0.5), quat, largo, radio: 0.0068 + rnd() * 0.002, podado });

    const nudos = Math.max(4, Math.round(largo / 0.05));
    const lado = perpendicular(dir);
    for (let k = 1; k <= nudos; k++) {
      const f = k / (nudos + 0.4);
      const radial = lado.clone().applyAxisAngle(dir, k * 2.399 + rnd() * 0.5);
      const pos = p.clone().addScaledVector(dir, f * largo).addScaledVector(radial, 0.007);

      const porNudo = lite ? 1 : 2;
      for (let h = 0; h < porNudo; h++) {
        const haciaAfuera = h === 0 ? radial : radial.clone().applyAxisAngle(dir, 2.1 + rnd());
        const eje = dir.clone().multiplyScalar(0.5).addScaledVector(haciaAfuera, 0.9);
        eje.y -= 0.28 + rnd() * 0.2;
        eje.normalize();
        ejeX.crossVectors(eje, ARRIBA);
        if (ejeX.lengthSq() < 1e-4) ejeX.copy(haciaAfuera);
        ejeX.normalize();
        ejeZ.crossVectors(ejeX, eje);
        const q = new THREE.Quaternion().setFromRotationMatrix(m4.makeBasis(ejeX, eje, ejeZ));
        q.multiply(new THREE.Quaternion().setFromAxisAngle(ARRIBA, (rnd() - 0.5) * 0.9));
        hojas.push({
          pos: pos.clone().addScaledVector(dir, h * 0.018),
          quat: q,
          escala: (0.115 + rnd() * 0.045) * (1 - 0.3 * f),
          azar: rnd(),
          brote: indice,
          f,
          tono: rnd(),
        });
      }

      // La flor va en madera del año anterior: las ramillas podadas no florecen.
      if (!podado && rnd() < 0.85) {
        const mira = radial.clone().multiplyScalar(0.9).addScaledVector(dir, 0.3);
        mira.y += 0.25;
        mira.normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(ARRIBA, mira);
        q.multiply(new THREE.Quaternion().setFromAxisAngle(ARRIBA, rnd() * TAU));
        const azar = rnd();
        flores.push({ pos: pos.clone().addScaledVector(radial, 0.006), quat: q, escala: 0.026 + rnd() * 0.007, azar });
        if (rnd() < 0.18) {
          frutos.push({
            pos: pos.clone().addScaledVector(radial, 0.014),
            quat: new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.5, rnd() * TAU, (rnd() - 0.5) * 0.5)),
            radio: 0.037 + rnd() * 0.007,
            azar: rnd(),
            raleado: rnd() < 0.55,
          });
        }
      }
    }
  };

  const tronco = crecer(rnd, new THREE.Vector3(0, -0.1, 0), new THREE.Vector3(0.04, 1, -0.03), 0.72, 0.092, 0.074, 5, 0, 0.05);
  tubo(tronco, 9, madera, corteza);
  const cruz = enRama(tronco, 1).p;
  const giro = rnd() * TAU;
  for (let k = 0; k < 4; k++) {
    const az = giro + (k / 4) * TAU + (rnd() - 0.5) * 0.35;
    const abre = 0.82 + (rnd() - 0.5) * 0.14;
    const dir = new THREE.Vector3(Math.cos(az) * Math.sin(abre), Math.cos(abre), Math.sin(az) * Math.sin(abre));
    const inicio = cruz.clone().addScaledVector(dir, 0.02);
    inicio.y -= 0.05 + rnd() * 0.08;
    const principal = crecer(rnd, inicio, dir, 1.5 + rnd() * 0.35, 0.052, 0.017, 8, 0.42, 0.1);
    tubo(principal, 7, madera, corteza);
    for (const t of [0.34, 0.48, 0.62, 0.76, 0.9]) brotar(principal, t + (rnd() - 0.5) * 0.05, false);
    brotar(principal, 1, true);

    let lado = 1;
    for (const t of [0.4, 0.6, 0.8]) {
      const { p, d } = enRama(principal, t);
      const costado = new THREE.Vector3().crossVectors(d, ARRIBA).normalize().multiplyScalar(lado);
      lado = -lado;
      const dirSec = d.clone().multiplyScalar(0.55).addScaledVector(costado, 0.8);
      dirSec.y += 0.15;
      const secundaria = crecer(rnd, p, dirSec, 0.65 + rnd() * 0.35, 0.022, 0.0105, 6, 0.3, 0.12);
      tubo(secundaria, 6, madera, corteza);
      for (const u of [0.18, 0.34, 0.5, 0.66, 0.82]) brotar(secundaria, u + (rnd() - 0.5) * 0.06, false);
      brotar(secundaria, 1, true);
    }
  }

  const geoMadera = new THREE.BufferGeometry();
  geoMadera.setAttribute("position", new THREE.Float32BufferAttribute(madera.pos, 3));
  geoMadera.setAttribute("normal", new THREE.Float32BufferAttribute(madera.nor, 3));
  geoMadera.setAttribute("color", new THREE.Float32BufferAttribute(madera.col, 3));
  geoMadera.setIndex(madera.idx);
  const mallaMadera = new THREE.Mesh(
    geoMadera,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }),
  );
  mallaMadera.castShadow = true;
  mallaMadera.receiveShadow = true;
  arbol.add(mallaMadera);

  /* ── Ramillas, hojas, flores, yemas y frutos (instancias) ── */
  const geoRamilla = new THREE.CylinderGeometry(0.38, 1, 1, 5, 1, false);
  geoRamilla.translate(0, 0.5, 0);
  const mallaBrotes = new THREE.InstancedMesh(
    geoRamilla,
    new THREE.MeshStandardMaterial({ roughness: 0.8 }),
    brotes.length,
  );
  mallaBrotes.castShadow = true;

  const matHoja = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, side: THREE.DoubleSide });
  if (!quieta) conViento(matHoja, tiempo, 0.11);
  const mallaHojas = new THREE.InstancedMesh(geoHoja(), matHoja, hojas.length);
  mallaHojas.castShadow = true;
  mallaHojas.receiveShadow = !lite;

  const matFlor = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide });
  if (!quieta) conViento(matFlor, tiempo, 0.05);
  const mallaFlores = new THREE.InstancedMesh(geoFlor(), matFlor, flores.length);
  mallaFlores.castShadow = true;

  const mallaYemas = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 6, 5),
    new THREE.MeshStandardMaterial({ color: "#b2476a", roughness: 0.75 }),
    flores.length,
  );

  const mallaFrutos = new THREE.InstancedMesh(
    geoFruto(),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }),
    frutos.length,
  );
  mallaFrutos.castShadow = true;
  mallaFrutos.receiveShadow = true;
  arbol.add(mallaBrotes, mallaHojas, mallaFlores, mallaYemas, mallaFrutos);
  for (const m of [mallaBrotes, mallaHojas, mallaFlores, mallaYemas, mallaFrutos]) m.frustumCulled = false;

  /* ── Suelo: la taza de riego de cada árbol y el terreno del huerto ── */
  const R = 1.68;
  const ondula = (x: number, z: number) =>
    Math.sin(x * 5.1 + z * 2.3) * 0.012 + Math.sin(x * 11.7 - z * 9.2) * 0.006 + Math.sin(z * 17.3 + x * 3.3) * 0.004;
  const alturaSuelo = (x: number, z: number) => {
    const r = Math.hypot(x, z);
    // La taza: un plato alrededor del tronco, cerrado por su camellón.
    const camellon = 0.045 * Math.exp(-(((r - 0.86) / 0.1) ** 2));
    const base = 0.026 * (1 - suave(R - 0.5, R, r));
    return ondula(x, z) * suave(0.1, 0.5, r) * (1 - suave(R - 0.4, R, r)) + camellon + base;
  };
  const grano = (x: number, z: number) =>
    0.86 + 0.2 * (0.5 + 0.5 * Math.sin(x * 23.1 + z * 19.7) * Math.sin(x * 7.7 - z * 13.3));
  const pintarGrano = (g: THREE.BufferGeometry, fijo?: number) => {
    const pos = g.attributes.position;
    const col: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const v = fijo ?? grano(pos.getX(i), pos.getZ(i));
      col.push(v, v, v);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  };
  const geoTapa = new THREE.RingGeometry(0.001, R, 72, 16);
  geoTapa.rotateX(-Math.PI / 2);
  {
    const pos = geoTapa.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, Math.hypot(x, z) > R - 0.001 ? 0 : alturaSuelo(x, z));
    }
    pintarGrano(geoTapa);
    geoTapa.computeVertexNormals();
  }
  const matTierra = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const tapa = new THREE.Mesh(geoTapa, matTierra);
  tapa.receiveShadow = true;

  const geoMojado = new THREE.CircleGeometry(0.8, 48, 0, TAU);
  geoMojado.rotateX(-Math.PI / 2);
  {
    const pos = geoMojado.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, alturaSuelo(pos.getX(i), pos.getZ(i)) + 0.004);
  }
  const matMojado = new THREE.MeshStandardMaterial({
    color: "#2b1d14",
    roughness: 0.9,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const mojado = new THREE.Mesh(geoMojado, matMojado);
  mojado.receiveShadow = true;

  // Terreno: detallado cerca del árbol, y un disco grande que se pierde en la niebla.
  const geoTerreno = new THREE.PlaneGeometry(34, 44, 120, 150);
  geoTerreno.rotateX(-Math.PI / 2);
  pintarGrano(geoTerreno);
  const terreno = new THREE.Mesh(geoTerreno, matTierra);
  terreno.position.y = -0.004;
  terreno.receiveShadow = true;
  const geoLejos = new THREE.CircleGeometry(120, 48);
  geoLejos.rotateX(-Math.PI / 2);
  pintarGrano(geoLejos, 0.96);
  const lejos = new THREE.Mesh(geoLejos, matTierra);
  lejos.position.y = -0.012;
  scene.add(tapa, mojado, terreno, lejos);

  // Entre hileras crece una franja de pasto; sobre la hilera el suelo va limpio.
  const matPrado = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const ANCHO_PRADO = 2.5;
  for (const cx of [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]) {
    const g = new THREE.PlaneGeometry(ANCHO_PRADO, 150, 10, 300);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      // Borde irregular: el pasto no termina en línea recta.
      const x = pos.getX(i);
      const z = pos.getZ(i);
      if (Math.abs(x) > ANCHO_PRADO / 2 - 0.01) pos.setX(i, x + Math.sin(z * 2.1 + cx * 7) * 0.05 + Math.sin(z * 6.7 + cx) * 0.03);
    }
    // Manchones: el pasto nunca es parejo.
    {
      const col: number[] = [];
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i) + cx * 3.1;
        const z = pos.getZ(i);
        const v = 0.74 + 0.3 * (0.5 + 0.5 * Math.sin(x * 1.9 + z * 0.83) * Math.sin(z * 0.47 - x * 1.3)) + 0.08 * Math.sin(z * 5.3 + x * 7.1);
        col.push(v, v * (0.97 + 0.05 * Math.sin(z * 0.31 + cx)), v * 0.9);
      }
      g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    }
    const franja = new THREE.Mesh(g, matPrado);
    franja.position.set(cx * ENTRE_HILERAS, 0.003, 0);
    franja.receiveShadow = true;
    scene.add(franja);
  }

  /* ── Pasto, y pétalos y hojas caídas ── */
  const nBriznas = lite ? 2200 : 6500;
  const matPasto = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide });
  if (!quieta) conViento(matPasto, tiempo, 0.16);
  const pasto = new THREE.InstancedMesh(geoBrizna(), matPasto, nBriznas);
  pasto.receiveShadow = true;
  pasto.frustumCulled = false;
  {
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    const c = new THREE.Color();
    for (let i = 0; i < nBriznas; i++) {
      // Casi todo en las dos franjas que flanquean al árbol; el resto, más lejos.
      const cerca = rnd() < 0.78;
      const lado = rnd() < 0.5 ? -1 : 1;
      const cx = lado * (cerca ? 0.5 : 1.5) * ENTRE_HILERAS;
      const x = cx + (rnd() + rnd() - 1) * (ANCHO_PRADO / 2 + 0.12);
      const z = 2 - (rnd() + rnd()) * (cerca ? 6.5 : 9);
      p.set(x, 0, z);
      q.setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.5, rnd() * TAU, (rnd() - 0.5) * 0.5));
      const alto = 0.08 + rnd() * 0.16;
      s.set(alto * 0.9, alto, alto * 0.9);
      pasto.setMatrixAt(i, m4.compose(p, q, s));
      const v = 0.78 + rnd() * 0.4;
      pasto.setColorAt(i, c.setRGB(v, v, v * 0.92));
    }
  }
  scene.add(pasto);

  const enSuelo = (n: number, rMax: number): EnSuelo[] =>
    Array.from({ length: n }, () => {
      const r = Math.sqrt(rnd()) * rMax;
      const a = rnd() * TAU;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      return {
        pos: new THREE.Vector3(x, alturaSuelo(x, z) + 0.006 + rnd() * 0.004, z),
        quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + (rnd() - 0.5) * 0.5, 0, rnd() * TAU, "ZXY")),
        escala: 0.75 + rnd() * 0.5,
        azar: rnd(),
      };
    });
  const petalos = enSuelo(lite ? 140 : 300, 1.55);
  const hojarasca = enSuelo(lite ? 150 : 320, 1.6);
  const geoPetalo = new THREE.CircleGeometry(1, 7);
  geoPetalo.scale(0.75, 1, 1);
  const mallaPetalos = new THREE.InstancedMesh(
    geoPetalo,
    new THREE.MeshStandardMaterial({ color: "#f3b9cd", roughness: 0.8, side: THREE.DoubleSide }),
    petalos.length,
  );
  const mallaHojarasca = new THREE.InstancedMesh(
    geoHoja(),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }),
    hojarasca.length,
  );
  mallaPetalos.receiveShadow = true;
  mallaHojarasca.receiveShadow = true;
  mallaPetalos.frustumCulled = false;
  mallaHojarasca.frustumCulled = false;
  scene.add(mallaPetalos, mallaHojarasca);

  /* ── Colores que cambian con el año ── */
  const VERDES = [new THREE.Color("#3f6f2c"), new THREE.Color("#55883a"), new THREE.Color("#6a9a43")];
  const OTONOS = [new THREE.Color("#d2a52a"), new THREE.Color("#c9792b"), new THREE.Color("#a9582c")];
  const colBroteViejo = new THREE.Color("#6b3a30");
  const colBroteTierno = new THREE.Color("#7d9a45");
  const colFrutoVerde = new THREE.Color("#7f9c3e");
  const colFrutoMaduro = new THREE.Color("#f4b548");
  const colPastoVerde = new THREE.Color("#5e8f38");
  const colPastoSeco = new THREE.Color("#c2a85e");
  const colPradoVerde = new THREE.Color("#44682e");
  const colPradoSeco = new THREE.Color("#a8905a");
  const colTierraSeca = new THREE.Color("#8e7359");
  const colTierraHumeda = new THREE.Color("#5c4636");
  const colSolBajo = new THREE.Color("#ffd2a0");
  const colSolAlto = new THREE.Color("#fff3e2");
  const c1 = new THREE.Color();
  const p1 = new THREE.Vector3();
  const s1 = new THREE.Vector3();
  const CERO = new THREE.Matrix4().makeScale(0, 0, 0);

  hojarasca.forEach((_, i) => mallaHojarasca.setColorAt(i, OTONOS[i % 3]));

  function aplicar(dia: number): void {
    const e = estadoArbol(dia, ventanas, hitos);
    const t = e.t;

    brotes.forEach((b, i) => {
      const L = b.podado ? Math.max(0.0001, e.ramilla) : 1;
      mallaBrotes.setMatrixAt(i, m4.compose(b.base, b.quat, s1.set(b.radio, b.largo * L, b.radio)));
      c1.copy(colBroteViejo);
      if (b.podado) c1.lerp(colBroteTierno, e.tierna);
      mallaBrotes.setColorAt(i, c1);
    });

    hojas.forEach((h, i) => {
      const b = brotes[h.brote];
      const asoma = b.podado ? suave(h.f * 0.85, h.f * 0.85 + 0.18, e.ramilla) : 1;
      const cae = caidaDeHoja(t, hitos, h.azar);
      const s = h.escala * e.hoja * asoma * (1 - cae);
      if (s < 0.002) {
        mallaHojas.setMatrixAt(i, CERO);
        return;
      }
      p1.copy(h.pos);
      p1.y -= cae * 0.25;
      mallaHojas.setMatrixAt(i, m4.compose(p1, h.quat, s1.setScalar(s)));
      const k = Math.min(1, Math.max(0, e.otono * 1.35 - h.tono * 0.35));
      c1.copy(VERDES[i % 3]).lerp(OTONOS[(i + (h.tono > 0.5 ? 1 : 0)) % 3], k);
      mallaHojas.setColorAt(i, c1);
    });

    flores.forEach((f, i) => {
      const abierta = Math.min(1, Math.max(0, e.flor * 1.3 - f.azar * 0.3));
      mallaFlores.setMatrixAt(i, abierta < 0.01 ? CERO : m4.compose(f.pos, f.quat, s1.setScalar(f.escala * abierta)));
      const yema = e.yema * (0.7 + 0.3 * f.azar);
      mallaYemas.setMatrixAt(i, yema < 0.01 ? CERO : m4.compose(f.pos, f.quat, s1.set(0.0055, 0.0085, 0.0055).multiplyScalar(yema)));
    });

    frutos.forEach((f, i) => {
      const queda = e.cuaja * (f.raleado ? 1 - e.raleo : 1) * frutoEnArbol(t, hitos, f.azar);
      const r = f.radio * e.tamano * queda;
      if (r < 0.0015) {
        mallaFrutos.setMatrixAt(i, CERO);
        return;
      }
      p1.copy(f.pos);
      p1.y -= r * 0.85;
      mallaFrutos.setMatrixAt(i, m4.compose(p1, f.quat, s1.setScalar(r)));
      c1.copy(colFrutoVerde).lerp(colFrutoMaduro, Math.min(1, Math.max(0, e.color * 1.3 - f.azar * 0.3)));
      mallaFrutos.setColorAt(i, c1);
    });

    petalos.forEach((p, i) => {
      const s = Math.min(1, Math.max(0, e.petalosSuelo * 1.4 - p.azar * 0.4));
      mallaPetalos.setMatrixAt(i, s < 0.01 ? CERO : m4.compose(p.pos, p.quat, s1.setScalar(0.011 * p.escala * s)));
    });
    hojarasca.forEach((h, i) => {
      const s = Math.min(1, Math.max(0, e.hojasSuelo * 1.4 - h.azar * 0.4));
      mallaHojarasca.setMatrixAt(i, s < 0.01 ? CERO : m4.compose(h.pos, h.quat, s1.setScalar(0.12 * h.escala * s)));
    });

    for (const m of [mallaBrotes, mallaHojas, mallaFlores, mallaYemas, mallaFrutos, mallaPetalos, mallaHojarasca]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }

    // Sol a media mañana, con su altura real para ese día.
    const s = solDe(dia);
    const [este, alto, norte] = s.direccion;
    sol.position.set(este * 40, alto * 40 + 1, -norte * 40 - 5);
    const altura = suave(22, 68, s.elevacion);
    sol.color.copy(colSolBajo).lerp(colSolAlto, altura);
    sol.intensity = (2.5 + 1.1 * altura) * luzBase;

    // Lluvia de invierno y riego de verano oscurecen la tierra.
    const verdor = verdorPasto(dia);
    const mes = dia / (DIAS_ANIO / 12) - 0.5;
    const m0 = ((Math.floor(mes) % 12) + 12) % 12;
    const fm = mes - Math.floor(mes);
    const riegoHoy = (riego[m0] ?? 0.1) * (1 - fm) + (riego[(m0 + 1) % 12] ?? 0.1) * fm;
    matPasto.color.copy(colPastoSeco).lerp(colPastoVerde, verdor);
    matPrado.color.copy(colPradoSeco).lerp(colPradoVerde, verdor);
    matTierra.color.copy(colTierraSeca).lerp(colTierraHumeda, 0.2 + 0.6 * verdor);
    matMojado.opacity = 0.12 + 0.62 * Math.max(riegoHoy, verdor * 0.5);
  }

  /* ── El huerto: el mismo árbol, repetido en hileras ── */
  // Cada copia comparte geometría, material y las matrices de las instancias
  // del árbol principal, así que todo el huerto cambia de estación a la vez
  // sin recalcular nada por árbol.
  aplicar(0);
  const copia = (m: THREE.InstancedMesh) => {
    const c = new THREE.InstancedMesh(m.geometry, m.material, m.count);
    c.instanceMatrix = m.instanceMatrix;
    c.instanceColor = m.instanceColor;
    c.castShadow = m.castShadow;
    c.receiveShadow = m.receiveShadow;
    c.frustumCulled = false;
    return c;
  };
  const copas: { grupo: THREE.Group; fase: number }[] = [{ grupo: arbol, fase: 0 }];
  // El árbol principal es el primero de su hilera: el huerto queda detrás y a
  // los lados, y la cámara lo rodea por delante sin cruzarse con otra copa.
  const hileras = lite ? 1 : 2;
  const fondo = lite ? 2 : 3;
  for (let ix = -hileras; ix <= hileras; ix++) {
    for (let iz = -fondo; iz <= 0; iz++) {
      if (ix === 0 && iz === 0) continue;
      const x = ix * ENTRE_HILERAS + (rnd() - 0.5) * 0.25;
      const z = iz * SOBRE_HILERA + (rnd() - 0.5) * 0.3;
      const giroCopia = rnd() * TAU;
      const talla = 0.9 + rnd() * 0.18;

      const copa = new THREE.Group();
      const tronco2 = new THREE.Mesh(geoMadera, mallaMadera.material);
      tronco2.castShadow = true;
      tronco2.receiveShadow = true;
      copa.add(tronco2, copia(mallaBrotes), copia(mallaHojas), copia(mallaFlores), copia(mallaYemas), copia(mallaFrutos));
      copa.position.set(x, 0, z);
      copa.rotation.y = giroCopia;
      copa.scale.setScalar(talla);
      copas.push({ grupo: copa, fase: rnd() * TAU });

      const pie2 = new THREE.Group();
      const tapa2 = new THREE.Mesh(geoTapa, matTierra);
      tapa2.receiveShadow = true;
      const mojado2 = new THREE.Mesh(geoMojado, matMojado);
      mojado2.receiveShadow = true;
      pie2.add(tapa2, mojado2, copia(mallaPetalos), copia(mallaHojarasca));
      pie2.position.set(x, 0, z);
      pie2.rotation.y = giroCopia;
      scene.add(copa, pie2);
    }
  }

  /* ── Fondo: la niebla se funde con el color de la página ── */
  // La escena no tiene cielo: a lo lejos el huerto se pierde en el mismo gris
  // «escenario» del sitio. Three aplica la niebla después del mapeo de tonos,
  // así que basta con darle el color del CSS tal cual.
  const niebla = new THREE.Fog(0xffffff, 20, 50);
  scene.fog = niebla;
  const pincel = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const cFondo = new THREE.Color();
  let fondoLeido = "";
  const leerFondo = () => {
    const caja = canvas.parentElement;
    if (!caja || !pincel) return;
    const css = getComputedStyle(caja).backgroundColor;
    if (css === fondoLeido) return;
    fondoLeido = css;
    pincel.canvas.width = pincel.canvas.height = 1;
    pincel.fillStyle = "#fff";
    pincel.fillRect(0, 0, 1, 1);
    pincel.fillStyle = css;
    pincel.fillRect(0, 0, 1, 1);
    const [r, g, b] = pincel.getImageData(0, 0, 1, 1).data;
    cFondo.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
    niebla.color.copy(cFondo);
    // De noche (modo oscuro) la escena baja la luz para no encandilar.
    const oscuro = cFondo.r + cFondo.g + cFondo.b < 0.6;
    scene.environmentIntensity = oscuro ? 0.22 : 0.38;
    cielo.intensity = oscuro ? 0.3 : 0.5;
    luzBase = oscuro ? 0.62 : 1;
    primera = true;
  };

  /* ── Bucle ── */
  let diaObjetivo = 0;
  let diaVisto = Number.NaN;
  let progresoObjetivo = 0;
  let progresoVisto = 0;
  let cierreObjetivo = 0;
  let cierreVisto = 0;
  let activa = true;
  let cuadro = 0;
  let antes = 0;
  let aspecto = 1;
  let primera = true;
  let aplicado = 0;

  const medir = () => {
    const caja = canvas.parentElement ?? canvas;
    const ancho = Math.max(1, caja.clientWidth);
    const alto = Math.max(1, caja.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2));
    renderer.setSize(ancho, alto, false);
    aspecto = ancho / alto;
    camara.aspect = aspecto;
    // El árbol no va al centro: en pantallas anchas se corre a la derecha para
    // dejar sitio al texto; en el teléfono sube, porque el texto pasa por abajo.
    if (aspecto >= 1) camara.setViewOffset(ancho, alto, -0.21 * ancho, 0, ancho, alto);
    else camara.setViewOffset(ancho, alto, 0, 0.2 * alto, ancho, alto);
    camara.updateProjectionMatrix();
    leerFondo();
  };
  const observador = new ResizeObserver(medir);
  observador.observe(canvas.parentElement ?? canvas);
  const tema = new MutationObserver(leerFondo);
  tema.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  medir();

  const pintar = (ms: number) => {
    cuadro = requestAnimationFrame(pintar);
    if (!activa) return;
    const dt = Math.min(0.1, (ms - antes) / 1000 || 0.016);
    antes = ms;
    const k = quieta ? 1 : 1 - Math.exp(-dt * 5.5);

    if (Number.isNaN(diaVisto)) diaVisto = diaObjetivo;
    diaVisto += (diaObjetivo - diaVisto) * k;
    progresoVisto += (progresoObjetivo - progresoVisto) * k;
    cierreVisto += (cierreObjetivo - cierreVisto) * k;
    if (primera || Math.abs(diaVisto - aplicado) > 0.02) {
      aplicar(tras(diaVisto, 0));
      aplicado = diaVisto;
      primera = false;
    }

    // El recorrido: la cámara pasa por delante del árbol mientras corre el año y, al
    // final, sube hasta ver el huerto desde arriba, como el plano de la app.
    const [dist, foco, elev] = encuadreDe(diaVisto);
    const sube = suave(0, 1, cierreVisto);
    const visible = aspecto < 1 ? Math.min(1, aspecto * 1.15) : 1;
    const el = ((elev + (66 - elev) * sube) * Math.PI) / 180;
    const d = (dist + (21 - dist) * sube) * Math.pow(1 / visible, 0.8);
    const y = foco + (0.4 - foco) * sube;
    const az = -0.8 + progresoVisto * 1.6;
    camara.position.set(Math.sin(az) * Math.cos(el) * d, y + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d - 4.5 * sube);
    camara.lookAt(0, y, -4.5 * sube);
    niebla.near = 20 + 14 * sube;
    niebla.far = 50 + 22 * sube;

    if (!quieta) {
      tiempo.value = ms / 1000;
      // Balanceo de cada árbol: el de tu referencia, sin(t × 1,25) × 0,014.
      for (const c of copas) {
        c.grupo.rotation.z = Math.sin(tiempo.value * 1.25 + c.fase) * 0.014;
        c.grupo.rotation.x = Math.sin(tiempo.value * 0.83 + 1.3 + c.fase) * 0.008;
      }
    }
    renderer.render(scene, camara);
  };
  cuadro = requestAnimationFrame(pintar);

  return {
    fijar(dia, progreso, cierre) {
      diaObjetivo = dia;
      progresoObjetivo = progreso;
      cierreObjetivo = cierre;
    },
    activar(v) {
      activa = v;
      antes = performance.now();
    },
    destruir() {
      cancelAnimationFrame(cuadro);
      observador.disconnect();
      tema.disconnect();
      scene.traverse((o) => {
        const malla = o as THREE.Mesh;
        malla.geometry?.dispose();
        const mat = malla.material;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
        if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
      });
      entorno.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
