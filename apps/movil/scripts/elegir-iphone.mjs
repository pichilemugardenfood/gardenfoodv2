// Lee `xcrun simctl list devices available -j` y escribe el id de un iPhone
// normal (ni Pro ni Max) del iOS más nuevo que haya en la máquina.
import { readFileSync } from "node:fs";

const { devices } = JSON.parse(readFileSync(0, "utf8"));
const iphones = Object.entries(devices)
  .filter(([sistema]) => sistema.includes("iOS"))
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .flatMap(([, equipos]) => equipos)
  .filter((e) => e.name.startsWith("iPhone"));
const elegido = iphones.findLast((e) => /^iPhone \d+$/.test(e.name)) ?? iphones.at(-1);
if (!elegido) throw new Error("No hay ningún iPhone simulado en esta máquina");
console.error(`Usando ${elegido.name}`);
console.log(elegido.udid);
