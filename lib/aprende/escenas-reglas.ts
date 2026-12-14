/**
 * Qué dibujo acompaña a un texto de Yema, según de qué habla.
 *
 * Lo usa el generador de la migración: el resultado queda guardado en la base
 * (`aprende_lecciones.ilustracion`, `aprende_tarjetas.ilustracion`), así la
 * app no adivina nada al mostrar una tarjeta. El orden importa: gana la
 * primera regla que calza.
 */
export const ESCENAS = [
  "yema", "raiz", "hoja", "flor", "abeja", "fruto", "helada", "sol", "agua", "suelo",
  "poda", "bicho", "hongo", "termo", "cosecha", "arbol", "citrico", "palta", "olivo", "carga",
] as const;

export type Escena = (typeof ESCENAS)[number];

const REGLAS: [Escena, RegExp][] = [
  ["helada", /helad|escarcha|bajo cero|congel/i],
  ["termo", /horas frío|horas de frío|grados día|temperatura|°c|calor|frío/i],
  ["abeja", /abeja|poliniz|polen|abejorro|insecto/i],
  ["raiz", /raíz|raíces|portainjerto|raicilla/i],
  ["agua", /riego|regar|agua|gotero|sequía|sed\b|sal\b|salinidad/i],
  ["suelo", /suelo|compost|lombri|arcill|arena|mulch|camellón|ph\b|materia orgánica|drenaje/i],
  ["poda", /poda|cortar|corte|despunt/i],
  ["carga", /raleo|ralea|carga|añerismo|vecería|alterna/i],
  ["bicho", /plaga|bicho|pulgón|arañita|chanchito|polilla|mosca|conchuela/i],
  ["hongo", /hongo|enfermedad|pudrición|phytophthora|mancha|bacteria/i],
  ["cosecha", /cosech|madur|postcosecha|conservación|guarda/i],
  ["flor", /flor|florec|floración|cuaja/i],
  ["yema", /yema|dardo|brote|brindilla|ramilla|madera/i],
  ["citrico", /cítric|limon|naranj|mandarin|pomelo/i],
  ["palta", /palto|palta|hass/i],
  ["olivo", /olivo|aceitun/i],
  ["hoja", /hoja|estoma|fotosíntesis|clorofila|nitrógeno|potasio|fósforo|nutrient|carencia/i],
  ["sol", /sol\b|luz|sombra|golpe de sol|color/i],
  ["fruto", /fruto|fruta|semilla|carozo|calibre/i],
];

export function escenaPara(texto: string, respaldo: Escena = "arbol"): Escena {
  for (const [escena, regla] of REGLAS) if (regla.test(texto)) return escena;
  return respaldo;
}
