import Image from "next/image";
import Link from "next/link";
import { Leaf, Lock } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Especie } from "@/lib/agronomy/especies";
import { numeroDe, tipoFoto } from "@/lib/landing/catalogo";
import { tiraDeEspecie } from "@/lib/landing/tira";

/**
 * Foto de la especie montada en el escenario gris según lo que es:
 * un recorte va centrado con aire; una foto de campo va a sangre; si la
 * foto actual no muestra la fruta, el escenario queda limpio con una hoja.
 */
export function FotoSobre({
  especie,
  sizes,
  prioridad = false,
  bloqueada = false,
  className,
}: {
  especie: Especie;
  sizes: string;
  prioridad?: boolean;
  bloqueada?: boolean;
  className?: string;
}) {
  const tipo = tipoFoto(especie.imagen);
  if (tipo === "ninguna" || !especie.imagen) {
    return (
      <span className="absolute inset-0 flex items-center justify-center text-foreground/15" aria-hidden>
        <Leaf className="size-1/4" strokeWidth={1.25} />
      </span>
    );
  }
  return (
    <Image
      src={especie.imagen}
      alt=""
      fill
      sizes={sizes}
      loading={prioridad ? "eager" : undefined}
      className={cn(
        "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none",
        tipo === "recorte" ? "object-contain p-[12%] mix-blend-multiply dark:mix-blend-normal" : "object-cover",
        bloqueada && "opacity-85 grayscale-[30%]",
        className,
      )}
    />
  );
}

/**
 * El sobre de semillas: foto al frente en el escenario gris y su número de
 * lámina (01–30, el mismo en todo el sitio). Debajo, nombre, grupo y cosecha,
 * más la tira de 12 meses: cosecha en tinta, el mes en curso en verde.
 */
export function SobreEspecie({
  especie,
  mesActual,
  bloqueada = false,
  etiquetaBloqueo = "Con cuenta",
  prioridad = false,
  className,
  sizes = "(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 50vw",
}: {
  especie: Especie;
  mesActual: number;
  bloqueada?: boolean;
  /** Qué abre la ficha: una cuenta (sin sesión) o un plan mayor (cupo de especies completo). */
  etiquetaBloqueo?: string;
  prioridad?: boolean;
  className?: string;
  sizes?: string;
}) {
  const tira = tiraDeEspecie(especie.dbKey);
  const campo = tipoFoto(especie.imagen) === "campo";
  return (
    <Link
      href={`/especies/${especie.slug}`}
      className={cn("group relative flex flex-col gap-3 outline-none", className)}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-stage group-focus-visible:ring-3 group-focus-visible:ring-ring/50">
        <FotoSobre especie={especie} sizes={sizes} prioridad={prioridad} bloqueada={bloqueada} />
        <span
          className={cn(
            "display absolute top-3 left-3 text-[1.35rem] tabular-nums",
            campo ? "rounded-full bg-background px-2 pt-1 pb-0.5" : "text-foreground/85",
          )}
        >
          {String(numeroDe(especie.slug)).padStart(2, "0")}
        </span>
        {bloqueada ? (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-background px-2.5 py-1 text-[11px] font-medium">
            <Lock className="size-3" aria-hidden />
            {etiquetaBloqueo}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-1 px-0.5">
        <h3 className="truncate font-sans text-[15px] font-semibold tracking-tight sm:text-base">
          {especie.nombre}
          {bloqueada ? <span className="sr-only"> (ficha bloqueada)</span> : null}
        </h3>
        <p className="truncate text-[13px] text-muted-foreground">
          {especie.grupo} · {especie.dificultad}
          {tira.cosecha ? <> · Cosecha {tira.cosecha}</> : null}
        </p>
        <div className="mt-1.5 grid grid-cols-12 items-center gap-[3px]" aria-hidden>
          {tira.meses.map((m, i) => (
            <span
              key={i}
              className={cn(
                "rounded-full",
                i === mesActual ? "h-2 bg-primary" : cn("h-1", m.cosecha ? "bg-ink/70" : "bg-muted"),
              )}
            />
          ))}
        </div>
      </div>
    </Link>
  );
}
