import type { Metadata } from "next";

/**
 * La dirección pública del sitio, en un solo lugar. La usan los metadatos, el
 * sitemap, robots.txt y los datos estructurados: si cada archivo la arma por
 * su cuenta, basta que uno quede con otro dominio para que Google reciba dos
 * versiones del mismo sitio.
 *
 * Las variables de entorno de Vercel llegan con comillas literales cuando se
 * guardan así en el dashboard; `new URL('"https://..."')` lanza Invalid URL y
 * tumba el build entero en «Collecting page data». Se normalizan comillas,
 * espacios y la barra final.
 */
const crudo = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.agrofrutal.cl";
export const SITE_URL = crudo.trim().replace(/^["']|["']$/g, "").replace(/\/+$/, "");

export const NOMBRE_SITIO = "AgroFrutal";

/**
 * Metadatos de una página pública: título, descripción, URL canónica y la
 * tarjeta para redes. `openGraph` se arma completo porque Next no mezcla el del
 * layout con el de la página: si la página define uno, reemplaza al otro.
 */
export function metadatosPagina({
  titulo,
  descripcion,
  ruta,
  imagen = "/og.png",
}: {
  /** Sin el sufijo «· AgroFrutal»: lo pone la plantilla del layout (salvo en la portada). */
  titulo: string;
  descripcion: string;
  /** Ruta canónica, con barra inicial: «/explorar». */
  ruta: string;
  imagen?: string;
}): Metadata {
  const conMarca = titulo.includes(NOMBRE_SITIO) ? titulo : `${titulo} · ${NOMBRE_SITIO}`;
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: {
      type: "website",
      locale: "es_CL",
      siteName: NOMBRE_SITIO,
      url: ruta,
      title: conMarca,
      description: descripcion,
      images: [{ url: imagen, alt: titulo }],
    },
    twitter: {
      card: "summary_large_image",
      title: conMarca,
      description: descripcion,
      images: [imagen],
    },
  };
}
