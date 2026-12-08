/**
 * Navegación del usuario con sesión: tres secciones, cada una con sus
 * sub-pestañas.
 *
 * Antes eran cinco destinos sueltos (Mi huerto, Recomendadas, Calendario,
 * Cosechas, Biblioteca) más la ficha y el índice de especies colgando de
 * ninguno. Se agrupan por lo que el usuario viene a hacer:
 *
 * - Mi huerto: su terreno y lo que produce.
 * - Agenda: lo que toca hacer y cuándo.
 * - Aprende: qué plantar en su zona y cómo cuidarlo.
 *
 * Las rutas no cambian de nombre (siguen existiendo /cosechas, /calendario,
 * /recomendadas, /explorar) para no romper enlaces guardados ni los que
 * apuntan desde correos y notificaciones; lo que cambia es dónde se agrupan.
 */

export type SubSeccion = { href: string; label: string };

export type SeccionId = "huerto" | "agenda" | "aprende";

export type Seccion = {
  id: SeccionId;
  label: string;
  /** Destino del botón principal: la primera sub-pestaña. */
  href: string;
  subs: SubSeccion[];
  /**
   * Prefijos de rutas que pertenecen a la sección sin ser una sub-pestaña
   * (p. ej. la ficha de una especie cae en Aprende).
   */
  extras?: string[];
};

export const SECCIONES: Seccion[] = [
  {
    id: "huerto",
    label: "Mi huerto",
    href: "/huerto",
    subs: [
      { href: "/huerto", label: "Mapa" },
      { href: "/cosechas", label: "Bitácora de cosechas" },
      { href: "/cosechas/logros", label: "Logros" },
    ],
    extras: ["/especie"],
  },
  {
    id: "agenda",
    label: "Agenda",
    href: "/calendario",
    subs: [
      { href: "/calendario", label: "Calendario" },
      { href: "/calendario/tareas", label: "Tareas sugeridas" },
      { href: "/calendario/clima", label: "Clima del huerto" },
    ],
  },
  {
    id: "aprende",
    label: "Aprende",
    href: "/recomendadas",
    subs: [
      { href: "/recomendadas", label: "Aptas para mi zona" },
      { href: "/explorar", label: "Biblioteca" },
      { href: "/fenologia", label: "Fenología y quiz" },
    ],
    extras: ["/especies"],
  },
];

function coincide(pathname: string, prefijo: string): boolean {
  return pathname === prefijo || pathname.startsWith(`${prefijo}/`);
}

/**
 * Sub-pestaña activa: la de prefijo más largo. Así `/cosechas/logros` activa
 * «Logros» y no «Bitácora» (que también es prefijo).
 */
export function subActiva(pathname: string): { seccion: Seccion; sub: SubSeccion | null } | null {
  let mejor: { seccion: Seccion; sub: SubSeccion | null; largo: number } | null = null;
  for (const seccion of SECCIONES) {
    for (const sub of seccion.subs) {
      if (coincide(pathname, sub.href) && (!mejor || sub.href.length > mejor.largo)) {
        mejor = { seccion, sub, largo: sub.href.length };
      }
    }
    for (const extra of seccion.extras ?? []) {
      if (coincide(pathname, extra) && (!mejor || extra.length > mejor.largo)) {
        mejor = { seccion, sub: null, largo: extra.length };
      }
    }
  }
  return mejor ? { seccion: mejor.seccion, sub: mejor.sub } : null;
}

export function seccionActiva(pathname: string): SeccionId | null {
  return subActiva(pathname)?.seccion.id ?? null;
}
