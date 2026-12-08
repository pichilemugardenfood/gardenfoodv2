const DEFAULT_DESTINO = "/huerto";
// Origen fijo para validar la ruta, independiente del dominio de despliegue.
const ORIGEN_VALIDACION = "https://redirect.invalid";

/**
 * Devuelve una ruta interna normalizada o un fallback interno definido por el llamador.
 */
export function nextSeguro(raw: string | null | undefined, fallback: string = DEFAULT_DESTINO): string {
  if (!raw?.startsWith("/") || raw.startsWith("//") || raw.startsWith("/ ") || raw.includes("\\")) {
    return fallback;
  }
  // El parser URL puede eliminar caracteres de control antes de resolver el destino.
  if (/[\x00-\x1f\x7f]/.test(raw)) return fallback;

  const url = new URL(raw, ORIGEN_VALIDACION);
  // Al quitar el origen, una ruta normalizada con "//" cambiaría de origen al volver a parsearse.
  if (url.origin !== ORIGEN_VALIDACION || url.pathname.startsWith("//")) return fallback;
  return url.href.slice(url.origin.length);
}
