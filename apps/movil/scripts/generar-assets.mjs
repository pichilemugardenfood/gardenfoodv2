// Prepara el arte de la app a partir del de la web. Correr desde apps/movil:
//   pnpm assets
//
// - assets/frutas/*.webp: las fotos de public/frutas a 480 px, recortadas al
//   borde de la fruta. Van dentro de la app para que se vean sin señal.
// - src/datos/frutas.ts: foto de cada especie y un fondo suave con el color de
//   esa fruta (el color lo ponen las fotos, como en la web).
// - assets/icono*.png: ícono y pantalla de inicio desde el logo.
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const movil = join(dirname(fileURLToPath(import.meta.url)), "..");
const web = join(movil, "..", "..");
const origen = join(web, "public", "frutas");
const destino = join(movil, "assets", "frutas");
mkdirSync(destino, { recursive: true });

/** Matiz dominante de la foto: promedio circular pesado por saturación. */
async function matiz(ruta) {
  const { data } = await sharp(ruta).resize(64, 64, { fit: "inside" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x = 0, y = 0, peso = 0, satur = 0, n = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const [r, g, b] = [data[i] / 255, data[i + 1] / 255, data[i + 2] / 255];
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    n++;
    if (d < 0.08) continue;
    const s = d / (max || 1);
    let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= Math.PI / 3;
    x += Math.cos(h) * s * d; y += Math.sin(h) * s * d; peso += s * d; satur += s;
  }
  return { h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360, s: n ? satur / n : 0 };
}
const hsl = (h, s, l) => {
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const c = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

const filas = [];
for (const archivo of readdirSync(origen).filter((f) => f.endsWith(".webp")).sort()) {
  const clave = archivo.replace(/-v\d+\.webp$/, "");
  const recorte = await sharp(join(origen, archivo)).trim({ threshold: 12 }).toBuffer();
  await sharp(recorte).resize(480, 480, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 80, alphaQuality: 85 }).toFile(join(destino, `${clave}.webp`));
  const { h, s } = await matiz(recorte);
  const k = Math.min(1, 0.45 + s);
  filas.push(`  "${clave}": { foto: require("../../assets/frutas/${clave}.webp"), claro: "${hsl(h, 0.72 * k, 0.9)}", oscuro: "${hsl(h, 0.34 * k, 0.17)}" },`);
}
writeFileSync(
  join(movil, "src", "datos", "frutas.ts"),
  `// Generado por scripts/generar-assets.mjs. No editar a mano.
import type { ImageSource } from "expo-image";

export interface Fruta {
  foto: ImageSource;
  /** Fondo suave con el color de la fruta, para el tema claro y el oscuro. */
  claro: string;
  oscuro: string;
}

export const FRUTAS: Record<string, Fruta> = {
${filas.join("\n")}
};
`,
);

// Ícono: el hortelano del logo sobre el amarillo de su cara, con aire para la máscara.
const logo = await sharp(join(web, "public", "logo-mark.png")).trim({ threshold: 12 }).toBuffer();
const icono = async (lado, ancho, fondo, salida) => {
  const marca = await sharp(logo).resize({ width: Math.round(lado * ancho) }).toBuffer();
  await sharp({ create: { width: lado, height: lado, channels: 4, background: fondo } }).composite([{ input: marca }]).png().toFile(join(movil, "assets", salida));
};
const nada = { r: 0, g: 0, b: 0, alpha: 0 };
await icono(1024, 0.66, "#ffffff", "icono.png");
await icono(1024, 0.5, nada, "icono-android.png");
await icono(512, 0.9, nada, "inicio.png");
await icono(64, 0.94, nada, "favicon.png");
// Ícono de los avisos en Android: solo silueta blanca, que es lo que admite el sistema.
await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="21 35 37 37"><path d="M40 71 L40 52" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M40 57 C30 57 24 50 24 42 C35 42 40 48 40 57 Z M40 52 C50 52 55 46 55 38 C45 38 40 43 40 52 Z" fill="#fff"/></svg>')).png().toFile(join(movil, "assets", "aviso.png"));
console.log(`${filas.length} frutas, 5 íconos`);
