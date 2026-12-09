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
 * El primer tramo de la portada: el sobre del duraznero, pero vivo.
 *
 * A la derecha (arriba en el teléfono) queda fija una tarjeta con el árbol en
 * 3D; a la izquierda pasan los doce meses del año, empezando por el de hoy.
 * El scroll es el calendario: al bajar avanza el día, y el árbol florece, da
 * fruto, bota la hoja y se poda en las fechas que la base tiene para él.
 *
 * El contenido de cada mes es HTML normal que fluye con la página: no se
 * secuestra el scroll y todo se puede leer sin el 3D.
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
  const tarjeta = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLOListElement>(null);
  const escena = useRef<EscenaEstaciones | null>(null);
  const [lista3d, setLista3d] = useState(false);
  const [activo, setActivo] = useState(0);
  const [semana, setSemana] = useState(() => semanaDe(diaHoy));

  const total = capitulos.length;
  const mesCursor = activo < total ? capitulos[activo].mes : capitulos[0].mes;

  // El scroll marca el día. Cada capítulo equivale a la mitad de su mes; el
  // primero es hoy y el cierre vuelve a hoy, un año después.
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
      // teléfono, el centro de lo que queda libre bajo la tarjeta fija.
      const movil = window.innerWidth < 1024;
      const techo = movil ? (tarjeta.current?.getBoundingClientRect().bottom ?? 0) : 0;
      const linea = techo + (window.innerHeight - techo) * (movil ? 0.42 : 0.5);
      const centros = items.map((el) => {
        const r = el.getBoundingClientRect();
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

  // Three.js se carga aparte, cuando la tarjeta está por verse.
  useEffect(() => {
    const canvas = lienzo.current;
    const caja = tarjeta.current;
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

  return (
    <section className="mx-auto grid w-full max-w-7xl gap-x-14 px-4 pt-8 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:px-10 lg:pt-16">
      <div className="flex min-w-0 flex-col gap-7 pb-12 lg:min-h-[calc(100svh-10rem)] lg:pb-24">{children}</div>

      <div className="lg:contents">
        <aside
          className="sticky top-14 z-20 -mx-4 bg-background px-4 pt-3 pb-3 sm:top-16 sm:-mx-6 sm:px-6 lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0"
          aria-label={`${especie.nombre} a lo largo del año`}
        >
          <div
            ref={tarjeta}
            className="relative h-[38svh] min-h-[15rem] overflow-hidden rounded-[1.5rem] bg-stage lg:h-[min(62svh,40rem)] lg:rounded-t-[2rem] lg:rounded-b-none"
          >
            {especie.foto ? (
              <Image
                src={especie.foto}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 92vw"
                className={cn(
                  "object-contain p-[14%] mix-blend-multiply transition-opacity duration-700 dark:mix-blend-normal motion-reduce:transition-none",
                  lista3d && "opacity-0",
                )}
              />
            ) : null}
            <canvas
              ref={lienzo}
              aria-hidden
              className={cn(
                "absolute inset-0 size-full transition-opacity duration-700 motion-reduce:transition-none",
                lista3d ? "opacity-100" : "opacity-0",
              )}
            />
            <span className="absolute top-4 right-4 rounded-full bg-background px-3 py-1.5 text-[12px] font-semibold lg:top-5 lg:right-5">
              {enCierre ? "Un año después" : estacionDe(capActivo.mes)}
            </span>
            <p className="absolute top-3.5 left-5 flex items-baseline gap-2 lg:top-5 lg:left-6">
              <span className="display text-3xl tabular-nums lg:text-[2.75rem]">Semana {String(semana).padStart(2, "0")}</span>
              <span className="text-[13px] font-semibold text-foreground/70">
                {activo === 0 || enCierre ? "hoy" : capActivo.nombre.toLowerCase()}
              </span>
            </p>
          </div>

          <div className="mt-2.5 lg:mt-0 lg:rounded-b-[2rem] lg:border lg:border-t-0 lg:border-border lg:bg-background lg:px-7 lg:pt-5 lg:pb-6">
            <div className="hidden items-start justify-between gap-4 lg:flex">
              <div className="min-w-0">
                <p className="font-heading text-2xl font-bold tracking-tight">{especie.nombre}</p>
                <p className="mt-1 text-[14px] text-muted-foreground">{especie.grupo} · datos de la zona central</p>
              </div>
              <Link
                href={`/especies/${especie.slug}`}
                className="inline-flex shrink-0 items-center gap-1 pt-1 text-[14px] font-semibold text-primary hover:underline"
              >
                Ficha
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <TiraMeses className="lg:mt-5 max-lg:[&_tbody]:hidden" meses={tira} mesActual={mesCursor} conEtiquetas={false} />
          </div>
        </aside>

        <ol ref={lista} className="min-w-0 pb-16 lg:col-start-1 lg:pb-28">
          {capitulos.map((c, i) => {
            const datos = [
              { icono: Droplets, etiqueta: "Riego", valor: c.riego },
              { icono: FlaskConical, etiqueta: "Nutrición", valor: c.nutricion },
              { icono: ShieldCheck, etiqueta: "Sanidad", valor: c.sanidad },
            ].filter((d) => d.valor && !NADA.test(d.valor));
            return (
              <li
                key={c.mes}
                className={cn(
                  "flex min-h-[52svh] flex-col justify-center gap-5 border-t border-border py-10 transition-opacity duration-500 motion-reduce:transition-none lg:min-h-[74svh] lg:py-16",
                  activo === i ? "opacity-100" : "opacity-35",
                )}
              >
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                  <h2 className="display text-[3.25rem] sm:text-7xl lg:text-[5.5rem]">{c.nombre}</h2>
                  {i === 0 ? (
                    <span className="rounded-full bg-primary px-3 py-1 text-[12px] font-semibold text-primary-foreground">Hoy</span>
                  ) : null}
                </div>
                <p className="max-w-[40ch] text-[19px] leading-snug font-semibold sm:text-[22px]">{c.etapa}</p>
                <p className="flex max-w-[46ch] items-start gap-3 text-[17px] leading-relaxed">
                  <Check className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
                  {c.alerta}
                </p>
                {datos.length > 0 ? (
                  <dl className="grid max-w-xl grid-cols-1 gap-x-6 gap-y-3 border-t border-border pt-5 text-[14px] sm:grid-cols-3">
                    {datos.map(({ icono: Icono, etiqueta, valor }) => (
                      <div key={etiqueta} className="flex items-start gap-2.5 sm:flex-col sm:gap-1.5">
                        <Icono className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                        <div>
                          <dt className="text-muted-foreground">{etiqueta}</dt>
                          <dd className="font-semibold">{valor}</dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </li>
            );
          })}

          <li
            className={cn(
              "flex min-h-[52svh] flex-col justify-center gap-6 border-t border-border py-10 transition-opacity duration-500 motion-reduce:transition-none lg:min-h-[74svh] lg:py-16",
              enCierre ? "opacity-100" : "opacity-35",
            )}
          >
            <h2 className="display max-w-[11ch] text-[3.25rem] sm:text-7xl lg:text-[5.5rem]">Y tu árbol, ¿en qué semana va?</h2>
            <p className="max-w-[46ch] text-[17px] leading-relaxed text-foreground/75 sm:text-[19px]">
              Este es un duraznero en la zona central. En tu comuna las fechas cambian con las heladas, la lluvia y tu
              suelo: tu huerto tiene su propio calendario.
            </p>
            <div>
              <Button size="lg" variant="ink" render={<Link href={isAuthenticated ? "/huerto" : "/registro"} />}>
                {isAuthenticated ? "Ir a mi huerto" : "Crear mi huerto gratis"}
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
