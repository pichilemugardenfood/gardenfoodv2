import type { DatosContenido } from "./contenido-tipos";
import type { DatosFertilizacion } from "./fertilizacion-tipos";
import type { DatosAptitud } from "./aptitud-comuna-tipos";

/**
 * Lo que llegó de la base y reemplaza a las copias generadas.
 *
 * Va aparte, sin importar las copias, a propósito: lo usa el proveedor
 * <BaseAgro> del layout raíz, y todo lo que ese proveedor importa viaja en el
 * bundle de todas las páginas. Las copias (contenido.generado.ts,
 * fertilizacion.generado.ts) pesan cientos de KB y solo deben cargarse en las
 * páginas que las usan; contenido.ts y fertilizacion.ts las combinan con esto.
 */
let contenidoCompleto: DatosContenido | null = null;
let contenidoParcial: DatosContenido = {};
let fertilizacion: { datos: DatosFertilizacion; firma: string } | null = null;
let aptitud: { datos: DatosAptitud; firma: string } | null = null;

export const vigente = {
  /** Servidor: el contenido completo leído de la base (reemplaza la copia). */
  fijarContenido(d: DatosContenido): void {
    contenidoCompleto = d;
  },
  /** Navegador: solo las especies que difieren de la copia. */
  agregarContenido(d: DatosContenido | null | undefined): void {
    if (!d) return;
    const cambios = Object.entries(d).filter(([k, c]) => contenidoParcial[k] !== c);
    if (cambios.length) contenidoParcial = { ...contenidoParcial, ...Object.fromEntries(cambios) };
  },
  contenido(): { completo: DatosContenido | null; parcial: DatosContenido } {
    return { completo: contenidoCompleto, parcial: contenidoParcial };
  },
  /** Guía de fertilización leída de la base, con su firma. Idempotente. */
  fijarFertilizacion(datos: DatosFertilizacion | null | undefined, firma: string | null | undefined): void {
    if (!datos || !firma || fertilizacion?.firma === firma) return;
    if (!Array.isArray(datos.macrozonas) || typeof datos.especies !== "object") return;
    fertilizacion = { datos, firma };
  },
  fertilizacion(): { datos: DatosFertilizacion; firma: string } | null {
    return fertilizacion;
  },
  /** Aptitud por comuna leída de la base, con su firma. Idempotente. */
  fijarAptitud(datos: DatosAptitud | null | undefined, firma: string | null | undefined): void {
    if (!datos || !firma || aptitud?.firma === firma) return;
    if (!Array.isArray(datos.especies) || !Array.isArray(datos.comunas)) return;
    aptitud = { datos, firma };
  },
  aptitud(): { datos: DatosAptitud; firma: string } | null {
    return aptitud;
  },
};
