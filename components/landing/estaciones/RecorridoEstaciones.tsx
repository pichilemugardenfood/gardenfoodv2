"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Droplets, FlaskConical, ShieldCheck } from "lucide-react";

import { TiraMeses } from "@/components/marca/TiraMeses";
import { Button } from "@/components/ui/button";
import {
  DIAS_ANIO,
  INICIO_MES,
  estacionDe,
  semanaDe,
  type VentanasFenologia,
} from "@/lib/landing/fenologia3d";
import type { MarcaMes } from "@/lib/landing/tira";
import { cn } from "@/lib/utils";
import type { EscenaEstaciones } from "./escena";

/**
 * El primer tramo de la portada: un huerto de durazneros a pantalla completa.
 *
 * La escena 3D queda fija detrás y ocupa toda la ventana. Encima pasa el
 * contenido: primero el titular con el buscador de comuna y después una
 * tarjeta por mes, empezando por el de hoy. El scroll es el calendario: al
 * bajar avanza el día, la cámara rodea el árbol y el huerto florece, da
 * fruto, bota la hoja y se poda en las fechas que la base tiene para él.
 *
 * Las tarjetas son HTML normal que fluye con la página: no se secuestra el
 * scroll y todo se puede leer sin el 3D.
 */

export type CapituloMes = {
  /** Mes del calendario, 0–11. */
  mes: number;
  nombre: string;
  etapa: string;
  riego: string;
  nutricion: string;
  sanidad: string;
  alerta: string;
};

type Props = {
  /** Titular, buscador de comuna y llamada a la acción. */
  children: ReactNode;
  /** Los doce meses, ya ordenados desde el mes actual. */
  capitulos: CapituloMes[];
  ventanas: VentanasFenologia;
  /** Intensidad de riego por mes del calendario (0–11). */
  riego: number[];
  tira: MarcaMes[];
  /** Día del año de hoy (0–364). */
  diaHoy: number;
  especie: { nombre: string; slug: string; grupo: string; foto: string | null };
  isAuthenticated: boolean;
};

const NADA = /^ningun/i;
// Alinea el contenido con el resto del sitio (max-w-7xl) aunque la sección vaya a sangre.
const MARGEN = "px-4 sm:px-6 lg:pr-10 lg:pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]";
const TARJETA = "pointer-events-auto w-full rounded-[1.5rem] border border-border bg-background p-6 sm:max-w-md lg:p-8";
const PASO = "flex min-h-[112svh] items-end pb-6 lg:min-h-[105svh] lg:items-center lg:pb-0";

export function RecorridoEstaciones({
  children,
  capitulos,
  ventanas,
  riego,
  tira,
  diaHoy,
  especie,
  isAuthenticated,
}: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const escenario = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLOListElement>(null);
  const escena = useRef<EscenaEstaciones | null>(null);
  const [lista3d, setLista3d] = useState(false);
  const [activo, setActivo] = useState(0);
  const [semana, setSemana] = useState(() => semanaDe(diaHoy));

  const total = capitulos.length;

  // El scroll marca el día. Cada tarjeta equivale a la mitad de su mes; la
  // primera es hoy y el cierre vuelve a hoy, un año después.
  useEffect(() => {
    const dias = capitulos.map((c, i) => {
      if (i === 0) return diaHoy;
      const medio = INICIO_MES[c.mes] + 15;
      return medio > diaHoy ? medio : medio + DIAS_ANIO;
    });
    dias.push(diaHoy + DIAS_ANIO);

    let cuadro = 0;
    const medir = () => {
      cuadro = 0;
      const ol = lista.current;
      if (!ol) return;
      const items = Array.from(ol.children) as HTMLElement[];
      // La línea de lectura: el centro de la pantalla en escritorio; en el
      // teléfono más abajo, porque las tarjetas entran por el borde inferior.
      const linea = window.innerHeight * (window.innerWidth < 1024 ? 0.72 : 0.5);
      const centros = items.map((el) => {
        const r = (el.firstElementChild ?? el).getBoundingClientRect();
        return r.top + r.height / 2;
      });
      let pos = 0;
      if (linea >= centros[centros.length - 1]) pos = centros.length - 1;
      else if (linea > centros[0]) {
        const i = centros.findIndex((c, k) => k < centros.length - 1 && linea >= c && linea < centros[k + 1]);
        pos = i + (linea - centros[i]) / (centros[i + 1] - centros[i]);
      }
      const i = Math.min(dias.length - 2, Math.floor(pos));
      const dia = dias[i] + (dias[i + 1] - dias[i]) * (pos - i);
      escena.current?.fijar(dia, pos / total, Math.max(0, pos - (total - 1)));
      setActivo(Math.round(pos));
      setSemana(semanaDe(dia));
    };
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      if (cuadro) cancelAnimationFrame(cuadro);
    };
  }, [capitulos, diaHoy, total, lista3d]);

  // Three.js se carga aparte, cuando el escenario está por verse.
  useEffect(() => {
    const canvas = lienzo.current;
    const caja = escenario.current;
    if (!canvas || !caja) return;
    let cancelado = false;
    let creada: EscenaEstaciones | null = null;

    const visible = new IntersectionObserver(
      ([entrada]) => {
        creada?.activar(entrada.isIntersecting);
        if (!entrada.isIntersecting || creada || cancelado) return;
        void import("./escena").then(({ crearEscena }) => {
          if (cancelado || creada) return;
          const nav = navigator as Navigator & { deviceMemory?: number };
          const lite =
            window.innerWidth < 768 || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
          try {
            creada = crearEscena(canvas, {
              ventanas,
              riego,
              lite,
              quieta: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
            });
            escena.current = creada;
            setLista3d(true);
          } catch {
            // Sin WebGL queda la foto de estudio: el contenido no depende del 3D.
          }
        });
      },
      { rootMargin: "200px" },
    );
    visible.observe(caja);
    return () => {
      cancelado = true;
      visible.disconnect();
      creada?.destruir();
      escena.current = null;
    };
  }, [ventanas, riego]);

  const enCierre = activo >= total;
  const capActivo = capitulos[Math.min(activo, total - 1)];
  const esHoy = activo === 0 || enCierre;

  return (
    <section className="relative" aria-label={`El año del ${especie.nombre.toLowerCase()}, mes a mes`}>
      {/* El escenario: fijo detrás de todo el recorrido */}
      <div className="absolute inset-0">
        <div
          ref={escenario}
          className="sticky top-14 h-[calc(100svh-3.5rem)] overflow-hidden bg-stage sm:top-16 sm:h-[calc(100svh-4rem)]"
        >
          {especie.foto ? (
            <div
              className={cn(
                "absolute inset-x-0 top-0 h-[55%] transition-opacity duration-700 motion-reduce:transition-none lg:inset-y-0 lg:right-0 lg:left-auto lg:h-auto lg:w-[44%]",
                lista3d && "opacity-0",
              )}
            >
              <Image
                src={especie.foto}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 44vw, 100vw"
                className="object-contain p-[18%] mix-blend-multiply dark:mix-blend-normal"
              />
            </div>
          ) : null}
          <canvas
            ref={lienzo}
            aria-hidden
            className={cn(
              "absolute inset-0 size-full transition-opacity duration-1000 motion-reduce:transition-none",
              lista3d ? "opacity-100" : "opacity-0",
            )}
          />

          {/* Contador y calendario: el scroll se lee aquí */}
          <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3 sm:inset-x-6 lg:inset-x-auto lg:top-8 lg:right-10 lg:w-[22rem] lg:flex-col lg:items-end lg:gap-2">
            <p className="flex items-baseline gap-2 rounded-full bg-background px-3.5 py-1.5 lg:rounded-none lg:bg-transparent lg:p-0">
              <span className="display text-2xl tabular-nums lg:text-6xl">Semana {String(semana).padStart(2, "0")}</span>
              <span className="text-[13px] font-semibold text-foreground/70 lg:hidden">
                {esHoy ? "hoy" : capActivo.nombre.toLowerCase()}
              </span>
            </p>
            <span className="rounded-full bg-background px-3 py-1.5 text-[12px] font-semibold">
              {enCierre ? "Un año después" : `${estacionDe(capActivo.mes)}${esHoy ? " · hoy" : ""}`}
            </span>
          </div>
          <div className="absolute right-10 bottom-8 hidden w-[22rem] rounded-[1.5rem] border border-border bg-background px-6 pt-5 pb-5 lg:block">
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-[14px]">
                <span className="font-heading text-lg font-bold tracking-tight">{especie.nombre}</span>
                <span className="text-muted-foreground"> · zona central</span>
              </p>
              <Link
                href={`/especies/${especie.slug}`}
                className="inline-flex shrink-0 items-center gap-1 text-[14px] font-semibold text-primary hover:underline"
              >
                Ficha
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <TiraMeses className="mt-4" meses={tira} mesActual={enCierre ? capitulos[0].mes : capActivo.mes} conEtiquetas={false} />
          </div>
        </div>
      </div>

      {/* El contenido: pasa por encima del escenario */}
      <div className="pointer-events-none relative">
        <div
          className={cn(
            "pointer-events-auto flex flex-col justify-center gap-7 bg-background pt-8 pb-12 sm:pt-14 lg:min-h-[calc(100svh-4rem)] lg:w-[56%] lg:py-16",
            MARGEN,
          )}
        >
          {children}
        </div>

        <ol ref={lista} className={cn("pb-[40svh]", MARGEN)}>
          {capitulos.map((c, i) => {
            const datos = [
              { icono: Droplets, etiqueta: "Riego", valor: c.riego },
              { icono: FlaskConical, etiqueta: "Nutrición", valor: c.nutricion },
              { icono: ShieldCheck, etiqueta: "Sanidad", valor: c.sanidad },
            ].filter((d) => d.valor && !NADA.test(d.valor));
            return (
              <li key={c.mes} className={PASO}>
                <article className={cn(TARJETA, "flex flex-col gap-4")}>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
                    <h2 className="display text-5xl lg:text-6xl">{c.nombre}</h2>
                    {i === 0 ? (
                      <span className="rounded-full bg-primary px-3 py-1 text-[12px] font-semibold text-primary-foreground">Hoy</span>
                    ) : null}
                  </div>
                  <p className="text-[19px] leading-snug font-semibold">{c.etapa}</p>
                  <p className="flex items-start gap-3 text-[16px] leading-relaxed">
                    <Check className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
                    {c.alerta}
                  </p>
                  {datos.length > 0 ? (
                    <dl className="flex flex-col gap-2.5 border-t border-border pt-4 text-[14px]">
                      {datos.map(({ icono: Icono, etiqueta, valor }) => (
                        <div key={etiqueta} className="flex items-baseline gap-2.5">
                          <Icono className="size-4 shrink-0 self-center text-muted-foreground" aria-hidden />
                          <dt className="w-20 shrink-0 text-muted-foreground">{etiqueta}</dt>
                          <dd className="font-semibold">{valor}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </article>
              </li>
            );
          })}

          <li className={PASO}>
            <article className={cn(TARJETA, "flex flex-col gap-5")}>
              <h2 className="display text-5xl lg:text-6xl">Y tu huerto, ¿en qué semana va?</h2>
              <p className="text-[16px] leading-relaxed text-foreground/75">
                Estos son durazneros en la zona central. En tu comuna las fechas cambian con las heladas, la lluvia y
                tu suelo: tu huerto tiene su propio calendario.
              </p>
              <div>
                <Button size="lg" variant="ink" render={<Link href={isAuthenticated ? "/huerto" : "/registro"} />}>
                  {isAuthenticated ? "Ir a mi huerto" : "Crear mi huerto gratis"}
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </div>
            </article>
          </li>
        </ol>
      </div>
    </section>
  );
}
