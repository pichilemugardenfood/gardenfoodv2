/**
 * `fetch` que se rinde. React Native no pone límite de espera: si el servidor no
 * contesta, la app quedaría cargando para siempre.
 */
export const ESPERA_MS = 12_000;

export async function pedir(url: RequestInfo | URL, init: RequestInit = {}, espera = ESPERA_MS): Promise<Response> {
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), espera);
  const cancelar = () => corte.abort();
  init.signal?.addEventListener("abort", cancelar);
  try {
    return await fetch(url, { ...init, signal: corte.signal });
  } finally {
    clearTimeout(reloj);
    init.signal?.removeEventListener("abort", cancelar);
  }
}
