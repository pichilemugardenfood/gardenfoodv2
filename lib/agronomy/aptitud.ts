import { getEspeciePorDbKey, resolverZonaDeComuna, VIABILIDAD, type Viabilidad } from "./index";
import { comunaMasCercana } from "./centroides";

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
}

export function evaluarEspecieEnZona(
  dbKey: string,
  comuna: string | null | undefined,
): AptitudEspecie {
  const { zonaId, esDefault } = resolverZonaDeComuna(comuna);
  if (esDefault) {
    return { estado: null, razon: null, zonaId, esDefault, bloqueada: false };
  }
  const entrada = VIABILIDAD[dbKey]?.[zonaId];
  if (!entrada) {
    return { estado: null, razon: null, zonaId, esDefault, bloqueada: false };
  }
  return {
    estado: entrada.v,
    razon: entrada.razon || null,
    zonaId,
    esDefault,
    bloqueada: entrada.v === "no",
  };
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
