import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { esRutaProtegida, esRutaPublica } from "@/proxy";

/**
 * El proxy deja pasar sin sesión todo lo que no esté en su lista de secciones
 * privadas (así una dirección inexistente responde 404). El riesgo de ese
 * diseño es crear una página nueva y olvidar declararla: quedaría abierta.
 * Esta prueba recorre `app/` y exige que cada página esté en una de las dos
 * listas del proxy.
 */
function rutasDeApp(dir: string, tramos: string[] = []): string[] {
  const rutas: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      // Los grupos `(nombre)` no forman parte de la dirección.
      const tramo = /^\(.*\)$/.test(e.name) ? [] : [e.name];
      rutas.push(...rutasDeApp(join(dir, e.name), [...tramos, ...tramo]));
    } else if (/^(page|route)\.tsx?$/.test(e.name)) {
      rutas.push(`/${tramos.join("/")}`);
    }
  }
  return rutas;
}

describe("toda página de app/ está declarada en el proxy", () => {
  const rutas = rutasDeApp(join(process.cwd(), "app"));

  it("encuentra las páginas", () => {
    expect(rutas).toContain("/");
    expect(rutas).toContain("/huerto");
    expect(rutas.length).toBeGreaterThan(15);
  });

  it.each(rutas)("%s es pública o pide sesión", (ruta) => {
    expect(esRutaPublica(ruta) || esRutaProtegida(ruta)).toBe(true);
  });
});
