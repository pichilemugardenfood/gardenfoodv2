import Link from "next/link";
import { Check, ChevronDown, ChevronRight, Play } from "lucide-react";

import { etiquetaModulo, hechasEn, pasosDe, rutaDeLeccion } from "@/lib/aprende/logica";
import type { LeccionResumen, Modulo, Progreso } from "@/lib/aprende/tipos";
import { cn } from "@/lib/utils";

/**
 * El punto de una lección en el camino: hecha (tinta), la que toca ahora
 * (verde, igual que el mes en curso en las tiras) o pendiente (su número).
 */
function Punto({ estado, numero }: { estado: "hecha" | "ahora" | "pendiente"; numero: number }) {
  return (
    <span
      className={cn(
        "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold tabular-nums",
        estado === "hecha" && "bg-foreground text-background",
        estado === "ahora" && "bg-primary text-primary-foreground",
        estado === "pendiente" && "border border-input bg-background text-muted-foreground",
      )}
      aria-hidden
    >
      {estado === "hecha" ? <Check className="size-3.5" strokeWidth={3} /> : estado === "ahora" ? <Play className="size-3 fill-current" /> : numero}
    </span>
  );
}

export function FilaLeccion({
  leccion,
  numero,
  progreso,
  ahora,
  detalle,
}: {
  leccion: LeccionResumen;
  numero: number;
  progreso: Progreso;
  /** Es la lección que toca: lleva el punto verde. */
  ahora: boolean;
  /** Texto bajo el título (p. ej. la especie y el nivel). */
  detalle?: string;
}) {
  const hecha = progreso[leccion.id];
  const estado = hecha ? "hecha" : ahora ? "ahora" : "pendiente";
  return (
    <li>
      <Link
        href={rutaDeLeccion(leccion.id)}
        aria-current={ahora ? "step" : undefined}
        className="press -mx-2 flex min-h-14 items-center gap-3 rounded-xl px-2 py-2 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Punto estado={estado} numero={numero} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={cn("text-[15px] leading-snug text-pretty", ahora ? "font-semibold" : "font-medium")}>{leccion.titulo}</span>
          {detalle ? <span className="text-[13px] text-muted-foreground">{detalle}</span> : null}
        </span>
        <span className="shrink-0 text-[13px] whitespace-nowrap text-muted-foreground tabular-nums">
          {hecha ? (
            <>
              {hecha.aciertos} de {leccion.preguntas}
              <span className="sr-only"> al primer intento, lección hecha</span>
            </>
          ) : (
            `${pasosDe(leccion)} pasos`
          )}
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
    </li>
  );
}

/** Lecciones unidas por una línea: se leen como un camino, de arriba abajo. */
export function CaminoLecciones({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <ol className={cn("relative flex flex-col before:absolute before:top-7 before:bottom-7 before:left-[13px] before:w-px before:bg-border", className)}>
      {children}
    </ol>
  );
}

/**
 * Un módulo (una semana del plan o un bloque «Para profundizar») que se abre
 * para mostrar sus lecciones. Es un `<details>`: funciona sin JavaScript y el
 * navegador ya sabe anunciarlo y abrirlo con el teclado.
 */
export function ModuloLecciones({
  modulo,
  progreso,
  abierto,
  ahoraId,
}: {
  modulo: Modulo;
  progreso: Progreso;
  abierto: boolean;
  ahoraId: string | null;
}) {
  const hechas = hechasEn(modulo.lecciones, progreso);
  const total = modulo.lecciones.length;
  const completo = hechas === total;
  return (
    <details open={abierto} className="group border-b border-border last:border-b-0">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[16px] leading-snug font-semibold tracking-tight text-pretty">{modulo.titulo}</span>
          <span className="text-[13px] text-muted-foreground tabular-nums">
            {etiquetaModulo(modulo)} · {completo ? "completa" : `${hechas} de ${total}`}
          </span>
        </span>
        {completo ? (
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-background" aria-hidden>
            <Check className="size-3.5" strokeWidth={3} />
          </span>
        ) : null}
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
      </summary>
      <CaminoLecciones className="pb-3">
        {modulo.lecciones.map((l, i) => (
          <FilaLeccion key={l.id} leccion={l} numero={i + 1} progreso={progreso} ahora={l.id === ahoraId} />
        ))}
      </CaminoLecciones>
    </details>
  );
}
