"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, GraduationCap, ShieldCheck, Sprout } from "lucide-react";
import { SECCIONES, seccionActiva, type SeccionId } from "@/lib/navegacion";
import { cn } from "@/lib/utils";

/**
 * Barra inferior en móvil: los tres botones de sección (Mi huerto, Agenda,
 * Aprende). Las sub-pestañas de cada sección viven en `SeccionTabs`, arriba
 * del contenido, así que aquí no hace falta un destino por pantalla.
 */
const ICONOS: Record<SeccionId, typeof Sprout> = {
  huerto: Sprout,
  agenda: CalendarDays,
  aprende: GraduationCap,
};

export function BottomNav({ esAdmin }: { esAdmin?: boolean }) {
  const pathname = usePathname();
  const activa = seccionActiva(pathname);
  const adminActivo = pathname.startsWith("/admin");

  return (
    <nav
      aria-label="Navegación principal"
      /* Sube a lg (1024) y no md (768): entre 768 y 1024 la nav de links de
         arriba ya no se muestra, así que la inferior tiene que seguir
         presente o ese rango se queda sin navegación. */
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border/70 bg-background/90 backdrop-blur-xl backdrop-saturate-150 lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className={cn("mx-auto grid w-full max-w-2xl", esAdmin ? "grid-cols-4" : "grid-cols-3")}>
        {SECCIONES.map((s) => (
          <ItemNav
            key={s.id}
            href={s.href}
            label={s.label}
            icon={ICONOS[s.id]}
            activo={activa === s.id}
          />
        ))}
        {esAdmin ? <ItemNav href="/admin" label="Admin" icon={ShieldCheck} activo={adminActivo} /> : null}
      </div>
    </nav>
  );
}

function ItemNav({
  href,
  label,
  icon: Icon,
  activo,
}: {
  href: string;
  label: string;
  icon: typeof Sprout;
  activo: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={cn(
        // select-none + estado presionado: mantener el dedo no selecciona la
        // etiqueta y el ícono se hunde al tocar, como en una barra nativa.
        "group/nav relative flex h-16 flex-col items-center justify-center gap-1 text-[12px] font-medium tracking-tight transition-colors select-none",
        activo ? "text-foreground" : "text-muted-foreground hover:text-foreground active:text-foreground",
      )}
    >
      {activo ? <span className="absolute top-0 h-0.5 w-10 rounded-full bg-primary" aria-hidden /> : null}
      <Icon
        className={cn(
          "size-[22px] transition-transform duration-150 ease-out group-active/nav:scale-90 motion-reduce:group-active/nav:scale-100",
          activo && "text-primary",
        )}
        strokeWidth={activo ? 2.25 : 1.75}
        aria-hidden
      />
      <span>{label}</span>
    </Link>
  );
}
