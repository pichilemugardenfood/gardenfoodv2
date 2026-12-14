import Link from "next/link";
import { Sprout } from "lucide-react";

import { Ilustracion } from "@/components/aprende/Ilustracion";
import { CaminoLecciones, FilaLeccion, ModuloLecciones } from "@/components/aprende/ListaLecciones";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { etiquetaModulo, hechasEn, leccionesDeEspecies, leccionesEnOrden, pasosDe, rutaDeLeccion, semillasDe, siguienteLeccion } from "@/lib/aprende/logica";
import type { Indice, Progreso } from "@/lib/aprende/tipos";
import { cn } from "@/lib/utils";

export const BAJADA_YEMA =
  "Aprende a cuidar tus frutales en lecciones de tres minutos: una idea por tarjeta, preguntas de situaciones reales y algo para mirar en tu árbol.";

/**
 * Aprende · Yema: el camino de lecciones. Arriba, la que toca ahora; después
 * las que hablan de los árboles que la persona tiene plantados; y todas,
 * ordenadas por nivel y semana.
 */
export function PantallaYema({
  indice,
  progreso: progresoLeido,
  nivelPedido,
  especies,
  base = "/aprende",
}: {
  indice: Indice;
  progreso: Progreso;
  /** Nivel elegido en la URL; sin él se abre el de la lección que toca. */
  nivelPedido?: string;
  /** Especies plantadas: dbKey → nombre para mostrar. */
  especies: Record<string, string>;
  /** Ruta de la pantalla, para los enlaces de nivel. */
  base?: string;
}) {
  const todas = leccionesEnOrden(indice);
  // Solo cuenta el avance de lecciones que siguen existiendo.
  const progreso = Object.fromEntries(Object.entries(progresoLeido).filter(([id]) => todas.some((u) => u.leccion.id === id)));
  const hechas = Object.keys(progreso).length;
  const semillas = semillasDe(progreso);
  const ahora = siguienteLeccion(indice, progreso);
  const nivel = indice.find((n) => n.id === nivelPedido) ?? ahora?.nivel ?? indice[0];

  const especiesMias = Object.keys(especies);
  const deMisArboles = leccionesDeEspecies(indice, especiesMias, progreso)
    .filter((u) => !progreso[u.leccion.id] && u.leccion.id !== ahora?.leccion.id)
    .slice(0, 3);
  const nombreEspecie = (dbKey: string) => especies[dbKey] ?? dbKey;

  // Abierto: el módulo de la lección que toca; si es de otro nivel, el primero sin terminar.
  const moduloAbierto =
    nivel.modulos.find((m) => m.id === ahora?.modulo.id) ??
    nivel.modulos.find((m) => hechasEn(m.lecciones, progreso) < m.lecciones.length) ??
    nivel.modulos[0];

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        titulo="Yema"
        descripcion={BAJADA_YEMA}
        acciones={
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-input px-3 text-[13px] font-semibold tabular-nums">
            <Sprout className="size-4" aria-hidden />
            {semillas} {semillas === 1 ? "semilla" : "semillas"}
          </span>
        }
      />

      <section aria-labelledby="yema-ahora" className="flex flex-col gap-4 rounded-[1.65rem] bg-stage p-4 sm:p-5">
        {ahora ? (
          <div className="flex items-center gap-4">
            <Ilustracion escena={ahora.leccion.ilustracion} className="hidden size-24 shrink-0 rounded-2xl min-[380px]:block sm:size-28" />
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <div className="flex flex-col gap-1">
                <h2 id="yema-ahora" className="font-heading text-xl leading-tight font-semibold tracking-tight text-balance">
                  {ahora.leccion.titulo}
                </h2>
                <p className="text-[13px] text-muted-foreground">
                  {ahora.nivel.nombre} · {etiquetaModulo(ahora.modulo)} · {pasosDe(ahora.leccion)} pasos
                </p>
              </div>
              <Button size="lg" className="h-12 self-start px-6 text-[15px]" render={<Link href={rutaDeLeccion(ahora.leccion.id)} />}>
                {hechas === 0 ? "Empezar" : "Continuar"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <h2 id="yema-ahora" className="font-heading text-xl leading-tight font-semibold tracking-tight">
              Terminaste las {todas.length} lecciones
            </h2>
            <p className="text-[15px] text-muted-foreground">Puedes repetir cualquiera: se guarda tu mejor resultado.</p>
          </div>
        )}
        <div className="flex items-center gap-3">
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10"
            role="progressbar"
            aria-label="Lecciones hechas"
            aria-valuemin={0}
            aria-valuemax={todas.length}
            aria-valuenow={hechas}
          >
            <div className="h-full rounded-full bg-foreground" style={{ width: `${(hechas / todas.length) * 100}%` }} />
          </div>
          <p className="shrink-0 text-[13px] text-muted-foreground tabular-nums">
            {hechas} de {todas.length} lecciones
          </p>
        </div>
      </section>

      {deMisArboles.length ? (
        <section aria-labelledby="yema-mis-arboles" className="flex flex-col gap-1">
          <h2 id="yema-mis-arboles" className="font-heading text-lg font-semibold tracking-tight">
            Sobre tus árboles
          </h2>
          <CaminoLecciones>
            {deMisArboles.map((u, i) => (
              <FilaLeccion
                key={u.leccion.id}
                leccion={u.leccion}
                numero={i + 1}
                progreso={progreso}
                ahora={false}
                detalle={`${u.leccion.especies.filter((e) => especiesMias.includes(e)).map(nombreEspecie).join(", ")} · ${u.nivel.nombre}`}
              />
            ))}
          </CaminoLecciones>
        </section>
      ) : null}

      <section aria-labelledby="yema-todas" className="flex flex-col gap-3">
        <h2 id="yema-todas" className="font-heading text-lg font-semibold tracking-tight">
          Todas las lecciones
        </h2>
        <nav aria-label="Nivel" className="-mx-4 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:px-0">
          <ul className="inline-flex gap-1 rounded-full bg-stage p-1">
            {indice.map((n) => {
              const activo = n.id === nivel.id;
              return (
                <li key={n.id}>
                  <Link
                    href={`${base}?nivel=${n.id}`}
                    scroll={false}
                    aria-current={activo ? "true" : undefined}
                    className={cn(
                      "press inline-flex min-h-11 items-center rounded-full px-4 text-[14px] font-medium whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      activo ? "bg-ink text-ink-foreground" : "text-foreground/80 hover:text-foreground",
                    )}
                  >
                    {n.nombre}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <p className="text-sm text-muted-foreground">
          {nivel.bajada} · {hechasEn(nivel.modulos.flatMap((m) => m.lecciones), progreso)} de{" "}
          {nivel.modulos.reduce((s, m) => s + m.lecciones.length, 0)} lecciones
        </p>
        {/* `key`: al cambiar de nivel los módulos vuelven a su estado inicial. */}
        <div key={nivel.id} className="border-t border-border">
          {nivel.modulos.map((m) => (
            <ModuloLecciones key={m.id} modulo={m} progreso={progreso} abierto={m.id === moduloAbierto.id} ahoraId={ahora?.leccion.id ?? null} />
          ))}
        </div>
      </section>

      <p className="max-w-prose text-[13px] text-muted-foreground">
        Contenido de las clases de fruticultura de la PUCV y fuentes abiertas, en lenguaje simple. Cada lección cita su fuente al final. Revisión de
        agrónomo pendiente.
      </p>
    </div>
  );
}
