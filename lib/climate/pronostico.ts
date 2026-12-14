import { resolverZonaDeComuna } from "@/lib/agronomy";
import { getZonaDeComuna } from "@/lib/agronomy/catalogos";
import { puntoDeConsulta } from "@/lib/agronomy/centroides";
import { mesEnChile, resolverClima, umbralHelada, type Pronostico } from "./alertas";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";
import { pronosticoDesdeMet, type RespuestaMet } from "./met-norway";

/**
 * Pronóstico real, de MET Norway (el servicio meteorológico de Noruega, el
 * mismo que alimenta Yr).
 *
 * Por qué MET Norway: entrega pronóstico por coordenada para cualquier lugar
 * del mundo, gratis y con licencia CC BY 4.0, que permite el uso comercial con
 * solo dar crédito. La API abierta de Open-Meteo, que se usaba antes, es solo
 * para uso no comercial. La DMC publica estaciones, no pronóstico por punto.
 *
 * Sus condiciones (api.met.no/doc/TermsOfService) piden tres cosas, y las tres
 * se cumplen acá:
 *  - identificarse en el User-Agent con el dominio y un correo de contacto;
 *  - no repetir la misma consulta antes de que venza (se guarda una hora);
 *  - coordenadas con 4 decimales como máximo.
 *
 * No da garantía de servicio: si no responde, la pantalla cae al perfil de la
 * zona, igual que antes.
 *
 * La CSP de `proxy.ts` no se toca: este fetch es server-side.
 */
const URL_API = "https://api.met.no/weatherapi/locationforecast/2.0/complete";

/** Quién consulta. Se puede cambiar por entorno sin tocar el código. */
const USER_AGENT = process.env.MET_NORWAY_USER_AGENT?.trim() || "agrofrutal.cl johan@agrofrutal.cl";

/** Una hora. MET Norway actualiza Chile cada 6 horas y pide no consultar de más. */
const REVALIDATE_S = 3600;

const cuatroDecimales = (n: number) => Math.round(n * 10_000) / 10_000;

/**
 * Pronóstico por punto. Devuelve `null` ante cualquier fallo: quien llama tiene
 * el respaldo del perfil de zona y `/huerto` no puede romperse por un tercero.
 */
export async function fetchPronostico(
  lat: number,
  lng: number,
): Promise<Pronostico | null> {
  const url = `${URL_API}?lat=${cuatroDecimales(lat)}&lon=${cuatroDecimales(lng)}`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      next: { revalidate: REVALIDATE_S },
    });
    if (!res.ok) return null;
    return pronosticoDesdeMet((await res.json()) as RespuestaMet, lat, lng);
  } catch {
    return null;
  }
}

export interface ClimaDeComuna {
  pronostico: Pronostico | null;
  /** `true` si la coordenada es el centro de la zona y no el de la comuna. */
  puntoAproximado: boolean;
}

/**
 * Atribución que la licencia CC BY 4.0 de los datos exige mostrar: dar crédito
 * a MET Norway e indicar los cambios (la ET₀ la estima la app). Una pantalla de
 * clima sin atribución es un incumplimiento de licencia.
 */
export const ATRIBUCION = "MET Norway";
export const ATRIBUCION_URL = "https://www.met.no/en/free-meteorological-data/Licensing-and-crediting";

/**
 * Pronóstico de la comuna del usuario, con caída al centro de su zona.
 *
 * Devuelve `null` si no hay ni coordenada de comuna ni de zona, en vez de
 * consultar un punto inventado: una alerta en el lugar equivocado es peor que
 * no tener alerta.
 */
export async function pronosticoDeComuna(
  comuna?: string | null,
  zonaId?: number | null,
): Promise<ClimaDeComuna | null> {
  await asegurarBaseAgro();
  const objetivo = puntoDeConsulta(comuna, zonaId);
  if (!objetivo) return null;
  const pronostico = await fetchPronostico(objetivo.punto.lat, objetivo.punto.lng);
  return { pronostico, puntoAproximado: objetivo.deZona };
}

/**
 * Clima listo para la vista: pronóstico si se pudo, respaldo del perfil si no.
 *
 * Es el único punto donde se junta zona + pronóstico + alertas, para que la
 * página no tenga que saber de respaldos.
 */
export async function climaDePerfil(
  comuna?: string | null,
): Promise<{
  pronostico: Pronostico | null;
  alertas: import("./alertas").AlertaClimatica[];
  fuente: import("./alertas").FuenteClima;
  zonaNombre: string;
  puntoAproximado: boolean;
  /** `true` cuando el usuario no tiene comuna: el pronóstico es el de la zona neutra. */
  sinComuna: boolean;
  /** Umbral de helada de la zona, para la línea de referencia del gráfico. */
  umbralHelada: number;
} | null> {
  await asegurarBaseAgro();
  const { zonaId, esDefault } = resolverZonaDeComuna(comuna);
  const zona = await getZonaDeComuna(comuna);
  if (!zona) return null;

  const clima = await pronosticoDeComuna(comuna, zonaId);
  // Mes en hora de Chile. `getMonth()` daba el mes del servidor, que en Vercel
  // (UTC) es el mes siguiente cuando Chile todavía está en el anterior.
  const mes = mesEnChile();
  const resuelto = resolverClima(clima?.pronostico ?? null, zona, mes);

  return {
    pronostico: resuelto.pronostico,
    alertas: resuelto.alertas,
    fuente: resuelto.fuente,
    zonaNombre: zona.nombre,
    puntoAproximado: clima?.puntoAproximado ?? false,
    sinComuna: esDefault,
    umbralHelada: umbralHelada(zona),
  };
}