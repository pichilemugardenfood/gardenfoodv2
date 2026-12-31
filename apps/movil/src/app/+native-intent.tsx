/**
 * Mercado Pago devuelve a `agrofrutal://pago`. Con la app abierta, quien espera
 * el pago ya va a esa pantalla: abrirla otra vez la pondría dos veces. Si el
 * teléfono cerró la app mientras se pagaba, el enlace sí la abre ahí.
 */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }): string | null {
  return !initial && /^(agrofrutal:\/\/|\/)?\/?pago\b/.test(path) ? null : path;
}
