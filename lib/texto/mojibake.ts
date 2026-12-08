/**
 * Repara texto UTF-8 que se leyó como Windows-1252 y se volvió a guardar
 * como UTF-8 (una o más veces): "ChillÃƒÂ¡n" → "Chillán", "Ãƒâ€˜" → "Ñ".
 *
 * Existe porque algunas filas en Postgres llegaron así (la tabla de zonas y
 * especies de árboles de usuarios). La migración 0049 corrige el origen;
 * esto evita que la pantalla muestre basura mientras tanto o si vuelve a
 * entrar un dato mal importado. Si el texto no está dañado, se devuelve igual.
 */

// Windows-1252 0x80–0x9F → código Unicode (el resto coincide con Latin-1).
const CP1252_ALTO: Record<number, number> = {
  0x20ac: 0x80, 0x201a: 0x82, 0x0192: 0x83, 0x201e: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02c6: 0x88, 0x2030: 0x89, 0x0160: 0x8a,
  0x2039: 0x8b, 0x0152: 0x8c, 0x017d: 0x8e, 0x2018: 0x91, 0x2019: 0x92,
  0x201c: 0x93, 0x201d: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02dc: 0x98, 0x2122: 0x99, 0x0161: 0x9a, 0x203a: 0x9b, 0x0153: 0x9c,
  0x017e: 0x9e, 0x0178: 0x9f,
};

// Señal de daño: Ã, Â o â (inicio de —, “, ”, …, ₂) seguidas de un carácter que solo aparece al
// decodificar mal un byte de continuación UTF-8.
const SOSPECHA = /[ÃÂâ][\u0080-¿ŒœŠšŸŽžƒˆ˜–-›€™]/;

const decoder = new TextDecoder("utf-8", { fatal: true });

function unaVuelta(s: string): string | null {
  const bytes: number[] = [];
  for (const ch of s) {
    const cp = ch.codePointAt(0)!;
    if (cp < 0x100) bytes.push(cp);
    else if (CP1252_ALTO[cp] !== undefined) bytes.push(CP1252_ALTO[cp]);
    else return null; // no viene de cp1252: no es mojibake
  }
  try {
    return decoder.decode(new Uint8Array(bytes));
  } catch {
    return null;
  }
}

export function repararTexto<T extends string | null | undefined>(texto: T): T {
  if (!texto || !SOSPECHA.test(texto)) return texto;
  let actual: string = texto;
  for (let i = 0; i < 3 && SOSPECHA.test(actual); i++) {
    const siguiente = unaVuelta(actual);
    if (siguiente === null || siguiente === actual) break;
    actual = siguiente;
  }
  return actual as T;
}

/** Repara todas las columnas de texto de una fila leída de la base. */
export function repararFila<T extends Record<string, unknown>>(fila: T): T {
  let cambio = false;
  const out: Record<string, unknown> = { ...fila };
  for (const [k, v] of Object.entries(fila)) {
    if (typeof v === "string") {
      const r = repararTexto(v);
      if (r !== v) {
        out[k] = r;
        cambio = true;
      }
    }
  }
  return cambio ? (out as T) : fila;
}
