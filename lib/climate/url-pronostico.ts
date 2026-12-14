/**
 * La API abierta de Open-Meteo es solo para uso no comercial. Con una llave
 * de un plan de pago (OPEN_METEO_API_KEY) la app pasa al servicio para
 * clientes, que incluye la licencia de uso comercial: mismos parámetros y
 * misma respuesta, cambia el dominio y se agrega la llave. La llave solo vive
 * en el servidor.
 */
export function urlPronostico(consulta: string, llave = process.env.OPEN_METEO_API_KEY?.trim()): string {
  return llave
    ? `https://customer-api.open-meteo.com/v1/forecast?${consulta}&apikey=${encodeURIComponent(llave)}`
    : `https://api.open-meteo.com/v1/forecast?${consulta}`;
}
