import { ESPECIES } from "@/lib/agronomy";
import { SITE_URL } from "@/lib/sitio";

/**
 * /llms.txt: un índice en texto plano para asistentes de IA, con qué es el
 * sitio y dónde está cada ficha. Sale de la misma lista de especies que el
 * catálogo y el sitemap.
 */
export function GET() {
  const lineas = [
    "# AgroFrutal",
    "",
    "> Guía de frutales para huertos de casa en Chile: cuándo podar, regar, fertilizar y cosechar cada especie, según la comuna y el tipo de suelo.",
    "",
    "AgroFrutal es de GardenFood. Cada ficha de especie resume poda, riego, cosecha, suelo y clima, plantación y plagas, con fechas para Chile (hemisferio sur).",
    "",
    "## Páginas principales",
    "",
    `- [Catálogo de especies](${SITE_URL}/explorar): los ${ESPECIES.length} frutales con ficha y calendario.`,
    `- [Planes](${SITE_URL}/pricing): qué incluye la cuenta gratuita y los planes de pago.`,
    "",
    "## Fichas por especie",
    "",
    ...ESPECIES.map((e) => `- [${e.nombre}](${SITE_URL}/especies/${e.slug}): ${e.descripcion}`),
    "",
  ];
  return new Response(lineas.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
