/**
 * Fotos de especies tomadas de Wikimedia Commons (25 reemplazadas el 2026-12-08, más el kiwi, que ya estaba). Las CC BY-SA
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
    "especie": "Avellano",
    "archivo": "/frutas/avellano-europeo-v2.webp",
    "titulo": "Haselnuss Gr 99.jpg",
    "autor": "Horst Frank",
    "licencia": "CC BY-SA 3.0",
    "licenciaUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "fuente": "https://commons.wikimedia.org/wiki/File:Haselnuss_Gr_99.jpg"
  },
  {
    "especie": "Caqui",
    "archivo": "/frutas/caqui-v2.webp",
    "titulo": "Хурма жёлтая (yellow persimmon) 02.jpg",
    "autor": "Retired electrician",
    "licencia": "CC0",
    "licenciaUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "fuente": "https://commons.wikimedia.org/wiki/File:%D0%A5%D1%83%D1%80%D0%BC%D0%B0_%D0%B6%D1%91%D0%BB%D1%82%D0%B0%D1%8F_(yellow_persimmon)_02.jpg"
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
    "especie": "Chirimoyo",
    "archivo": "/frutas/chirimoya-v2.webp",
    "titulo": "Custard-Apple-Cherimoya.jpeg",
    "autor": "Tgdileep",
    "licencia": "CC BY-SA 4.0",
    "licenciaUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "fuente": "https://commons.wikimedia.org/wiki/File:Custard-Apple-Cherimoya.jpeg"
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
    "especie": "Damasco",
    "archivo": "/frutas/damasco-v2.webp",
    "titulo": "Apricot whole444.jpg",
    "autor": "Benjamint444",
    "licencia": "CC BY-SA 3.0",
    "licenciaUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
    "fuente": "https://commons.wikimedia.org/wiki/File:Apricot_whole444.jpg"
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
    "especie": "Frutilla",
    "archivo": "/frutas/frutilla-v2.webp",
    "titulo": "Strawberry on white background.jpg",
    "autor": "Joselodos",
    "licencia": "CC0",
    "licenciaUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "fuente": "https://commons.wikimedia.org/wiki/File:Strawberry_on_white_background.jpg"
  },
  {
    "especie": "Granado",
    "archivo": "/frutas/granado-v2.webp",
    "titulo": "Pomegranate on white.jpg",
    "autor": "Rhododendrites",
    "licencia": "CC BY-SA 4.0",
    "licenciaUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "fuente": "https://commons.wikimedia.org/wiki/File:Pomegranate_on_white.jpg"
  },
  {
    "especie": "Higuera",
    "archivo": "/frutas/higuera-v2.webp",
    "titulo": "Fig (Ficus carica) fruit halved.jpg",
    "autor": "Ivar Leidus",
    "licencia": "CC BY-SA 4.0",
    "licenciaUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "fuente": "https://commons.wikimedia.org/wiki/File:Fig_(Ficus_carica)_fruit_halved.jpg"
  },
  {
    "especie": "Kiwi",
    "archivo": "/frutas/kiwi.webp",
    "titulo": "Kiwi aka.jpg",
    "autor": "André Karwath aka Aka",
    "licencia": "CC BY-SA 2.5",
    "licenciaUrl": "https://creativecommons.org/licenses/by-sa/2.5",
    "fuente": "https://commons.wikimedia.org/wiki/File:Kiwi_aka.jpg"
  },
  {
    "especie": "Limonero",
    "archivo": "/frutas/limonero-v2.webp",
    "titulo": "Lemon with white background.jpg",
    "autor": "Bordercolliez",
    "licencia": "CC0",
    "licenciaUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "fuente": "https://commons.wikimedia.org/wiki/File:Lemon_with_white_background.jpg"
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
    "especie": "Mandarino",
    "archivo": "/frutas/mandarino-v2.webp",
    "titulo": "Mandarin fruit on white background.jpg",
    "autor": "Paolo Neo",
    "licencia": "Public domain",
    "licenciaUrl": null,
    "fuente": "https://commons.wikimedia.org/wiki/File:Mandarin_fruit_on_white_background.jpg"
  },
  {
    "especie": "Manzano",
    "archivo": "/frutas/manzano-v2.webp",
    "titulo": "Red Apple.jpg",
    "autor": "Abhijit Tembhekar from Mumbai, India",
    "licencia": "CC BY 2.0",
    "licenciaUrl": "https://creativecommons.org/licenses/by/2.0",
    "fuente": "https://commons.wikimedia.org/wiki/File:Red_Apple.jpg"
  },
  {
    "especie": "Membrillo",
    "archivo": "/frutas/membrillo-v2.webp",
    "titulo": "Quitte.png",
    "autor": "Zimtstern 2k",
    "licencia": "Public domain",
    "licenciaUrl": null,
    "fuente": "https://commons.wikimedia.org/wiki/File:Quitte.png"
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
    "especie": "Naranjo",
    "archivo": "/frutas/naranjo-v2.webp",
    "titulo": "Orange Sliced White Background.jpg",
    "autor": "AGermanBeck",
    "licencia": "CC BY-SA 4.0",
    "licenciaUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "fuente": "https://commons.wikimedia.org/wiki/File:Orange_Sliced_White_Background.jpg"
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
    "especie": "Níspero",
    "archivo": "/frutas/nispero-japones-v2.webp",
    "titulo": "Nísperos entero y partido.jpg",
    "autor": "Serg!o",
    "licencia": "Public domain",
    "licenciaUrl": null,
    "fuente": "https://commons.wikimedia.org/wiki/File:N%C3%ADsperos_entero_y_partido.jpg"
  },
  {
    "especie": "Olivo",
    "archivo": "/frutas/olivo-v2.webp",
    "titulo": "Olives vertes, fruit entier et coupé.jpg",
    "autor": "Habib M'henni",
    "licencia": "CC BY-SA 4.0",
    "licenciaUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "fuente": "https://commons.wikimedia.org/wiki/File:Olives_vertes,_fruit_entier_et_coup%C3%A9.jpg"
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
    "especie": "Papayo chileno",
    "archivo": "/frutas/papayo-chileno-v2.webp",
    "titulo": "Mountain papaya (Vasconcellea pubescens).jpg",
    "autor": "Michael Hermann",
    "licencia": "CC BY-SA 3.0",
    "licenciaUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "fuente": "https://commons.wikimedia.org/wiki/File:Mountain_papaya_(Vasconcellea_pubescens).jpg"
  },
  {
    "especie": "Peral",
    "archivo": "/frutas/peral-v2.webp",
    "titulo": "Conference pear 2017 A1.jpg",
    "autor": "Fructibus",
    "licencia": "CC0",
    "licenciaUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "fuente": "https://commons.wikimedia.org/wiki/File:Conference_pear_2017_A1.jpg"
  },
  {
    "especie": "Pomelo",
    "archivo": "/frutas/pomelo-v2.webp",
    "titulo": "Grapefruit-Whole-&-Split.jpg",
    "autor": "Evan-Amos",
    "licencia": "Public domain",
    "licenciaUrl": null,
    "fuente": "https://commons.wikimedia.org/wiki/File:Grapefruit-Whole-%26-Split.jpg"
  },
  {
    "especie": "Vid",
    "archivo": "/frutas/vid-v2.webp",
    "titulo": "Grapes (2).jpg",
    "autor": "Renee Comet (Photographer)",
    "licencia": "Public domain",
    "licenciaUrl": null,
    "fuente": "https://commons.wikimedia.org/wiki/File:Grapes_(2).jpg"
  }
];
