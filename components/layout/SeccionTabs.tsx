"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { subActiva } from "@/lib/navegacion";
import { cn } from "@/lib/utils";

/**
 * Sub-pestañas de la sección actual (p. ej. Mapa · Bitácora · Logros).
 *
 * Son enlaces, no un `Tabs` de estado: cada sub-pestaña es una ruta propia,
 * así se pueden compartir, el botón atrás funciona y cada pantalla carga solo
 * sus datos. Fuera de una sección (perfil, admin) no se pinta nada.
 */
export function SeccionTabs({ className }: { className?: string }) {
  const pathname = usePathname();
  const actual = subActiva(pathname);
  if (!actual) return null;
  const { seccion, sub } = actual;

  return (
    <nav aria-label={`Secciones de ${seccion.label}`} className={cn("-mx-4 sm:mx-0", className)}>
      <ul className="scrollbar-none flex gap-1 overflow-x-auto border-b border-border px-4 sm:px-0">
        {seccion.subs.map((s) => {
          const activa = sub?.href === s.href;
          return (
            <li key={s.href} className="shrink-0">
              <Link
                href={s.href}
                aria-current={activa ? "page" : undefined}
                className={cn(
                  "-mb-px inline-flex min-h-11 items-center border-b-[3px] px-3.5 text-[14px] whitespace-nowrap transition-colors",
                  activa
                    ? "border-primary font-semibold text-foreground"
                    : "border-transparent font-medium text-muted-foreground hover:text-foreground",
                )}
              >
                {s.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
