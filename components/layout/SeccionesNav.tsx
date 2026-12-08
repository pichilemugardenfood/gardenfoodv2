"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SECCIONES, seccionActiva } from "@/lib/navegacion";
import { cn } from "@/lib/utils";

/** Los tres botones de sección en el header de escritorio (lg+). */
export function SeccionesNav() {
  const pathname = usePathname();
  const activa = seccionActiva(pathname);

  return (
    <ul className="hidden items-center gap-1 rounded-full bg-muted p-1 lg:flex">
      {SECCIONES.map((s) => (
        <li key={s.id}>
          <Link
            href={s.href}
            aria-current={activa === s.id ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center rounded-full px-4 text-[14px] transition-colors",
              activa === s.id
                ? "bg-primary font-semibold text-primary-foreground"
                : "font-medium text-foreground/80 hover:text-foreground",
            )}
          >
            {s.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
