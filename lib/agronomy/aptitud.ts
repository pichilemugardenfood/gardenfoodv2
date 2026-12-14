import { getEspeciePorDbKey, resolverZonaDeComuna, viabilidades, type Viabilidad } from "./index";
import { comunaMasCercana } from "./centroides";
import { razonEnComuna, veredictoEnComuna } from "./aptitud-comuna";
import { buscarComuna } from "./comunas";
import { ESPECIES } from "./especies";
import type { EspeciePorZona } from "./index";

/**
 * Aptitud de una especie para la comuna del usuario.
 *
 * Es la regla única que usan el servidor (para rechazar altas) y la interfaz
 * (para deshabilitar especies en los selectores y avisar en el mapa):
 *
 * - `no`: la especie no se puede agregar. Ejemplo: un mango donde hiela.
 * - `riesgo`: se permite, pero se avisa con la razón.
 * - `si` / `null`: sin restricción. `null` = la tabla no tiene dato para esa
 *   especie y zona, y sin dato no se bloquea.
 *
 * El veredicto es el de la COMUNA (fact_aptitud_comuna: grados día, horas
 * frío y heladas medidos ahí). Dos comunas de la misma zona agroclimática
 * pueden recibir veredictos distintos. Solo si la comuna no tiene dato propio
 * se usa la matriz por zona (fact_viabilidad_zona).
 *
 * Sin comuna en el perfil (`esDefault`) nunca se bloquea: la zona sería la
 * neutra de respaldo, no la del usuario, y bloquear con ella sería inventar.
 */
export interface AptitudEspecie {
  estado: Viabilidad | null;
  razon: string | null;
  zonaId: number;
  esDefault: boolean;
  /** `true` solo cuando el alta debe rechazarse. */
  bloqueada: boolean;
  /** De dónde salió el veredicto: el clima de la comuna o la matriz de su zona. */
  fuente?: "comuna" | "zona";
}

export function evaluarEspecieEnZona(
  dbKey: string,
  comuna: string | null | undefined,
): AptitudEspecie {
  const { zonaId, esDefault } = resolverZonaDeComuna(comuna);
  if (esDefault) {
    return { estado: null, razon: null, zonaId, esDefault, bloqueada: false };
  }
  const oficial = comuna ? buscarComuna(comuna)?.comuna : null;
  const enComuna = oficial ? veredictoEnComuna(dbKey, oficial) : null;
  if (oficial && enComuna) {
    return {
      estado: enComuna,
      // La razón de la matriz por zona no sirve acá: puede decir «Viable»
      // para una comuna donde el veredicto es «riesgo».
      razon: razonEnComuna(dbKey, oficial),
      zonaId,
      esDefault,
      bloqueada: enComuna === "no",
      fuente: "comuna",
    };
  }
  const entrada = viabilidades()[dbKey]?.[zonaId];
  if (!entrada) {
    return { estado: null, razon: null, zonaId, esDefault, bloqueada: false };
  }
  return {
    estado: entrada.v,
    razon: entrada.razon || null,
    zonaId,
    esDefault,
    bloqueada: entrada.v === "no",
    fuente: "zona",
  };
}

/**
 * Las especies del catálogo clasificadas para una comuna, con su razón (si
 * ya se cargaron las razones de esa comuna, ver `asegurarComuna`).
 */
export function getEspeciesPorComuna(comuna: string | null | undefined): {
  si: EspeciePorZona[];
  riesgo: EspeciePorZona[];
  no: EspeciePorZona[];
} {
  const grupos = { si: [] as EspeciePorZona[], riesgo: [] as EspeciePorZona[], no: [] as EspeciePorZona[] };
  for (const especie of ESPECIES) {
    const a = evaluarEspecieEnZona(especie.dbKey, comuna);
    if (!a.estado) continue;
    grupos[a.estado].push({ ...especie, viabilidad: a.estado, viabRazon: a.razon || undefined });
  }
  return grupos;
}

/** Mensaje de rechazo para una especie bloqueada. */
export function mensajeEspecieNoApta(
  dbKey: string,
  comuna: string | null | undefined,
  aptitud: AptitudEspecie,
): string {
  const nombre = getEspeciePorDbKey(dbKey)?.nombre ?? dbKey;
  const donde = comuna?.trim() ? `${comuna.trim()} (zona ${aptitud.zonaId})` : `tu zona`;
  const razon = aptitud.razon ? `: ${aptitud.razon}` : "";
  return `${nombre} no se recomienda en ${donde}${razon}. Elige una especie apta para esa zona.`;
}

/**
 * Lugar donde se planta. `comuna` es la que el usuario fijó para el huerto
 * (columna `gf_huertos.comuna`); cuando viene, manda sobre el centroide más
 * cercano, que en los bordes entre comunas puede elegir la vecina.
 */
export type PuntoGeo = { lat: number; lng: number; comuna?: string | null };

/** Comuna de un huerto: la fijada por el usuario o la del centroide más cercano. */
export function comunaDeHuerto(punto: PuntoGeo | null | undefined): string | null {
  if (!punto) return null;
  return punto.comuna?.trim() ? punto.comuna.trim() : comunaMasCercana(punto);
}

/**
 * Comuna contra la que se evalúa: la del lugar donde se planta.
 *
 * Con un punto (el centro del huerto o el lugar exacto del toque en el mapa)
 * manda la comuna de ese punto, no la del perfil: alguien con perfil en
 * Quillota y un huerto en Pichilemu no puede plantar un palto en Pichilemu
 * porque en Quillota sí se da. Sin punto (cultivos sin huerto) se usa el
 * perfil.
 */
export function comunaDeUbicacion(
  punto: PuntoGeo | null | undefined,
  comunaPerfil: string | null | undefined,
): { comuna: string | null; origen: "huerto" | "perfil" } {
  const deHuerto = comunaDeHuerto(punto);
  if (deHuerto) return { comuna: deHuerto, origen: "huerto" };
  return { comuna: comunaPerfil?.trim() ? comunaPerfil.trim() : null, origen: "perfil" };
}

/** `evaluarEspecieEnZona` para el lugar donde se planta. */
export function evaluarEspecieEnUbicacion(
  dbKey: string,
  punto: PuntoGeo | null | undefined,
  comunaPerfil: string | null | undefined,
): AptitudEspecie & { comuna: string | null } {
  const { comuna } = comunaDeUbicacion(punto, comunaPerfil);
  return { ...evaluarEspecieEnZona(dbKey, comuna), comuna };
}

/** Aptitud de todas las especies para una comuna, indexada por `dbKey`. */
export function aptitudesDeComuna(
  comuna: string | null | undefined,
  dbKeys: readonly string[],
): Record<string, AptitudEspecie> {
  return Object.fromEntries(dbKeys.map((k) => [k, evaluarEspecieEnZona(k, comuna)]));
}

/** [1,2,3,5,9,10] -> "1-3,5,9-10" */
function rangos(zonas: number[]): string {
  const out: string[] = [];
  for (let i = 0; i < zonas.length; ) {
    let j = i;
    while (j + 1 < zonas.length && zonas[j + 1] === zonas[j] + 1) j++;
    out.push(i === j ? `${zonas[i]}` : `${zonas[i]}-${zonas[j]}`);
    i = j + 1;
  }
  return out.join(",");
}

/**
 * "Zonas recomendadas" de una especie, escrito desde la matriz de viabilidad
 * (la misma que bloquea y recomienda), con el formato del Excel:
 * `3-5 SÍ (1,2 RIESGO; resto NO)`. Antes se mostraba un texto libre del Excel
 * que en 51 casos contradecía la matriz (p. ej. decía que el palto es apto en
 * la zona 11 mientras la app lo bloqueaba ahí).
 */
export function textoZonasRecomendadas(dbKey: string): string | null {
  const zonas = viabilidades()[dbKey];
  if (!zonas) return null;
  const por = { si: [] as number[], riesgo: [] as number[], no: [] as number[] };
  for (const [z, e] of Object.entries(zonas)) por[e.v].push(Number(z));
  for (const l of Object.values(por)) l.sort((a, b) => a - b);
  const partes: string[] = [];
  if (por.riesgo.length) partes.push(`${rangos(por.riesgo)} RIESGO`);
  if (por.no.length) partes.push(`${rangos(por.no)} NO`);
  const si = por.si.length ? `${rangos(por.si)} SÍ` : "Ninguna zona SÍ";
  return partes.length ? `${si} (${partes.join("; ")})` : si;
}
