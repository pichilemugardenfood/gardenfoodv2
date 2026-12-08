/**
 * Fotos de especies tomadas de Wikimedia Commons (2026-12-08). Las CC BY-SA
 * exigen crédito visible: se muestran en /legal/creditos. Las editamos
 * (fondo blanqueado, recorte, webp); la licencia de cada una se mantiene.
 */
export interface CreditoFoto {
  especie: string;
  archivo: string;
  titulo: string;
  autor: string;
  licencia: string;
  licenciaUrl: string | null;
  fuente: string;
}

export const CREDITOS_FOTOS: CreditoFoto[] = [
  {
    "especie": "Frutilla",
    "archivo": "/frutas/frutilla-v2.webp",
    "titulo": "Strawberry on white background.jpg",
    "autor": "Joselodos",
    "licencia": "CC0",
    "licenciaUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "fuente": "https://commons.wikimedia.org/wiki/File:Strawberry_on_white_background.jpg"
  },
  {
    "especie": "Frambuesa",
    "archivo": "/frutas/frambuesa-v2.webp",
    "titulo": "Three Raspberries.jpg",
    "autor": "Petr Kratochvil",
    "licencia": "CC0",
    "licenciaUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "fuente": "https://commons.wikimedia.org/wiki/File:Three_Raspberries.jpg"
  },
  {
    "especie": "Ciruelo",
    "archivo": "/frutas/ciruelo-v2.webp",
    "titulo": "Red-Plums.jpg",
    "autor": "Evan-Amos",
    "licencia": "CC0",
    "licenciaUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "fuente": "https://commons.wikimedia.org/wiki/File:Red-Plums.jpg"
  },
  {
    "especie": "Palto",
    "archivo": "/frutas/palto-v2.webp",
    "titulo": "Persea americana from Canadian supermarket.jpg",
    "autor": "Wilfredo Rodríguez (Wilfredor)",
    "licencia": "CC0",
    "licenciaUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "fuente": "https://commons.wikimedia.org/wiki/File:Persea_americana_from_Canadian_supermarket.jpg"
  },
  {
    "especie": "Cerezo",
    "archivo": "/frutas/cerezo-v2.webp",
    "titulo": "Cherry fruit on white background.jpg",
    "autor": "Paolo Neo",
    "licencia": "Public domain",
    "licenciaUrl": null,
    "fuente": "https://commons.wikimedia.org/wiki/File:Cherry_fruit_on_white_background.jpg"
  },
  {
    "especie": "Níspero",
    "archivo": "/frutas/nispero-japones-v2.webp",
    "titulo": "Nísperos entero y partido.jpg",
    "autor": "Serg!o",
    "licencia": "Public domain",
    "licenciaUrl": null,
    "fuente": "https://commons.wikimedia.org/wiki/File:N%C3%ADsperos_entero_y_partido.jpg"
  },
  {
    "especie": "Lúcumo",
    "archivo": "/frutas/lucuma-v2.webp",
    "titulo": "Lucuma 1.JPG",
    "autor": "Dtarazona",
    "licencia": "Public domain",
    "licenciaUrl": null,
    "fuente": "https://commons.wikimedia.org/wiki/File:Lucuma_1.JPG"
  },
  {
    "especie": "Damasco",
    "archivo": "/frutas/damasco-v2.webp",
    "titulo": "Apricot whole444.jpg",
    "autor": "Benjamint444",
    "licencia": "CC BY-SA 3.0",
    "licenciaUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "fuente": "https://commons.wikimedia.org/wiki/File:Apricot_whole444.jpg"
  },
  {
    "especie": "Mora",
    "archivo": "/frutas/mora-v2.webp",
    "titulo": "Blackberry (Rubus fruticosus).jpg",
    "autor": "Ivar Leidus",
    "licencia": "CC BY-SA 4.0",
    "licenciaUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "fuente": "https://commons.wikimedia.org/wiki/File:Blackberry_(Rubus_fruticosus).jpg"
  },
  {
    "especie": "Avellano",
    "archivo": "/frutas/avellano-europeo-v2.webp",
    "titulo": "Haselnuss Gr 99.jpg",
    "autor": "Horst Frank",
    "licencia": "CC BY-SA 3.0",
    "licenciaUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "fuente": "https://commons.wikimedia.org/wiki/File:Haselnuss_Gr_99.jpg"
  },
  {
    "especie": "Chirimoyo",
    "archivo": "/frutas/chirimoya-v2.webp",
    "titulo": "Custard-Apple-Cherimoya.jpeg",
    "autor": "Tgdileep",
    "licencia": "CC BY-SA 4.0",
    "licenciaUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "fuente": "https://commons.wikimedia.org/wiki/File:Custard-Apple-Cherimoya.jpeg"
  },
  {
    "especie": "Nectarino",
    "archivo": "/frutas/nectarino-v2.webp",
    "titulo": "Nectarine on white.jpg",
    "autor": "Rhododendrites",
    "licencia": "CC BY-SA 4.0",
    "licenciaUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "fuente": "https://commons.wikimedia.org/wiki/File:Nectarine_on_white.jpg"
  },
  {
    "especie": "Papayo chileno",
    "archivo": "/frutas/papayo-chileno-v2.webp",
    "titulo": "Mountain papaya (Vasconcellea pubescens).jpg",
    "autor": "Michael Hermann",
    "licencia": "CC BY-SA 3.0",
    "licenciaUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "fuente": "https://commons.wikimedia.org/wiki/File:Mountain_papaya_(Vasconcellea_pubescens).jpg"
  }
];
