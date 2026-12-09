"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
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
import { CIERRE, PARADAS, anclasDe, puntoDeVideo, ritmoDe } from "@/lib/landing/recorrido-video";
import type { MarcaMes } from "@/lib/landing/tira";
import { cn } from "@/lib/utils";

/**
 * El primer tramo de la portada: un huerto de durazneros filmado a pantalla
 * completa.
 *
 * La cinta queda fija detrás y ocupa toda la ventana. Encima pasa el
 * contenido: primero el titular con el buscador de comuna y después una
 * tarjeta por mes, empezando por el de hoy. El scroll es el calendario: al
 * bajar avanza el día y la cinta se mueve hasta el punto del año que le toca,
 * según las fechas de poda, flor y cosecha que la base tiene para el árbol.
 *
 * Son diez clips encadenados (cada uno termina en el cuadro donde empieza el
 * siguiente) y una foto fija por parada. En la última tarjeta entra el cierre:
 * la cosecha llega a la mesa de la familia. La foto se ve de inmediato; los
 * clips se bajan después, empezando por el de hoy. Con ahorro de datos o
 * movimiento reducido quedan solo las fotos.
 *
 * Las tarjetas son HTML normal que fluye con la página: no se secuestra el
 * scroll y todo se puede leer sin el video.
 */

const MEDIOS = "/landing/recorrido";
const N = PARADAS.length;
/** Diferencia más corta entre dos puntos de una cinta que da la vuelta. */
const vuelta = (a: number, b: number) => ((((a - b) % N) + N + N / 2) % N) - N / 2;
/** Tramo de la última tarjeta en que ya se ve el cierre. */
const CIERRE_DESDE = 0.3;
/** Último tramo de cada clip en que se funde con el siguiente, para tapar el empalme. */
const FUNDIDO = 0.06;
/** Cuánto se acerca la cinta al scroll en cada cuadro: alto para que no se sienta atrasada. */
const SEGUIMIENTO = 0.35;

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
  tira,
  diaHoy,
  especie,
  isAuthenticated,
}: Props) {
  const escenario = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLOListElement>(null);
  /** Punto de la cinta que pide el scroll: clip + avance. */
  const meta = useRef(0);
  /** Avance del cierre, 0–1. */
  const metaCierre = useRef(0);
  const [verCierre, setVerCierre] = useState(false);
  const [cierreListo, setCierreListo] = useState(false);
  const [foto, setFoto] = useState(() => {
    const p = puntoDeVideo(diaHoy, ventanas);
    return (p.clip + (ritmoDe(p.clip, p.t) < 0.5 ? 0 : 1)) % N;
  });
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
    const anclas = anclasDe(ventanas);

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
      const p = puntoDeVideo(dia, ventanas, anclas);
      const r = ritmoDe(p.clip, p.t);
      meta.current = p.clip + r;
      setFoto((p.clip + (r < 0.5 ? 0 : 1)) % N);
      const cierre = Math.max(0, pos - (total - 1));
      metaCierre.current = Math.max(0, (cierre - CIERRE_DESDE) / (1 - CIERRE_DESDE));
      setVerCierre(cierre > CIERRE_DESDE);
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
  }, [capitulos, diaHoy, total, ventanas]);

  // Los clips: se bajan de a uno, el más cercano primero, y se mueven al
  // punto que pide el scroll con un poco de inercia.
  useEffect(() => {
    const caja = escenario.current;
    if (!caja) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || nav.connection?.saveData) return;

    const videos = Array.from(caja.querySelectorAll<HTMLVideoElement>("video[data-clip]"));
    const final = caja.querySelector<HTMLVideoElement>("video[data-cierre]");
    let finalListo = false;
    let actualCierre = 0;
    const listos = videos.map(() => false);
    let cancelado = false;
    let empezado = false;
    let enPantalla = false;
    let cuadro = 0;
    let actual = meta.current;

    // En pantallas chicas va la versión de 540p: pesa menos de la mitad y no se nota.
    const liviano = window.innerWidth < 768;
    const cargar = async (v: HTMLVideoElement) => {
      const ok = await new Promise<boolean>((resolver) => {
        v.addEventListener("loadeddata", () => resolver(true), { once: true });
        v.addEventListener("error", () => resolver(false), { once: true });
        v.preload = "auto";
        v.src = (v.dataset.src ?? "").replace(/\.mp4$/, liviano ? "-m.mp4" : ".mp4");
        v.load();
      });
      if (!ok || cancelado) return false;
      // En iOS un video no acepta saltos hasta que se reprodujo una vez.
      await v.play().catch(() => {});
      v.pause();
      return true;
    };

    const bajar = async () => {
      while (!cancelado) {
        const aqui = Math.floor(meta.current) % N;
        // Primero el clip en que está el visitante, luego los que siguen.
        const i = videos
          .map((_, k) => k)
          .filter((k) => !listos[k] && !videos[k].dataset.fallo)
          .sort((a, b) => ((a - aqui + N) % N) - ((b - aqui + N) % N))[0];
        if (i === undefined) break;
        if (await cargar(videos[i])) listos[i] = true;
        else videos[i].dataset.fallo = "1";
      }
      // El cierre va al final: es lo último que se ve.
      if (!cancelado && final && (await cargar(final))) {
        finalListo = true;
        setCierreListo(true);
      }
    };

    const pintar = () => {
      cuadro = enPantalla ? requestAnimationFrame(pintar) : 0;
      if (final && finalListo && Number.isFinite(final.duration)) {
        actualCierre += (metaCierre.current - actualCierre) * SEGUIMIENTO;
        const tc = actualCierre * (final.duration - 0.05);
        if (!final.seeking && Math.abs(final.currentTime - tc) > 0.02) final.currentTime = tc;
      }
      actual = (actual + vuelta(meta.current, actual) * SEGUIMIENTO + N) % N;
      const clip = Math.min(N - 1, Math.floor(actual));
      const sig = (clip + 1) % N;
      const ant = (clip + N - 1) % N;
      const v = videos[clip];
      if (!listos[clip] || !Number.isFinite(v.duration) || v.readyState < 2) {
        // Sin el clip a mano se ven las fotos.
        for (const otro of videos) otro.style.opacity = "0";
        return;
      }
      const avance = actual - clip;
      const t = avance * (v.duration - 0.05);
      if (!v.seeking && Math.abs(v.currentTime - t) > 0.015) v.currentTime = t;
      // Los vecinos quedan parados en el cuadro de empalme.
      if (listos[sig] && !videos[sig].seeking && videos[sig].currentTime > 0.02) videos[sig].currentTime = 0;
      const fin = videos[ant].duration - 0.05;
      if (listos[ant] && !videos[ant].seeking && Math.abs(videos[ant].currentTime - fin) > 0.02) {
        videos[ant].currentTime = fin;
      }
      // Al final del clip entra el siguiente fundido encima (o sale este, si
      // el siguiente está antes en la pila: pasa al cerrar la vuelta).
      const mezcla = listos[sig] ? Math.max(0, (avance - (1 - FUNDIDO)) / FUNDIDO) : 0;
      videos.forEach((otro, k) => {
        let o = 0;
        if (k === clip) o = sig > clip ? 1 : 1 - mezcla;
        else if (k === sig && mezcla > 0) o = sig > clip ? mezcla : 1;
        otro.style.opacity = String(o);
      });
    };

    const visible = new IntersectionObserver(
      ([entrada]) => {
        enPantalla = entrada.isIntersecting;
        if (!enPantalla) return;
        if (!empezado) {
          empezado = true;
          void bajar();
        }
        if (!cuadro) cuadro = requestAnimationFrame(pintar);
      },
      { rootMargin: "200px" },
    );
    visible.observe(caja);
    return () => {
      cancelado = true;
      visible.disconnect();
      if (cuadro) cancelAnimationFrame(cuadro);
      for (const v of final ? [...videos, final] : videos) {
        v.removeAttribute("src");
        v.load();
      }
    };
  }, []);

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
          {PARADAS.map((p, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- fondo decorativo a sangre; next/image no aporta con seis fotos apiladas
            <img
              key={p}
              src={`${MEDIOS}/${p}.webp`}
              alt=""
              decoding="async"
              loading={i === foto ? "eager" : "lazy"}
              fetchPriority={i === foto ? "high" : "auto"}
              className={cn(
                "absolute inset-0 size-full object-cover object-[62%_50%] transition-opacity duration-700 motion-reduce:transition-none lg:object-center",
                i === foto ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
          {PARADAS.map((p) => (
            <video
              key={p}
              data-clip
              data-src={`${MEDIOS}/${p}.mp4`}
              muted
              playsInline
              preload="none"
              disablePictureInPicture
              disableRemotePlayback
              tabIndex={-1}
              aria-hidden
              className="absolute inset-0 size-full object-cover object-[62%_50%] opacity-0 lg:object-center"
            />
          ))}

          {/* El cierre: entra fundido sobre la cinta en la última tarjeta */}
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-1000 motion-reduce:transition-none",
              verCierre ? "opacity-100" : "opacity-0",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- fondo decorativo a sangre */}
            <img
              src={`${MEDIOS}/${CIERRE}.webp`}
              alt=""
              decoding="async"
              loading="lazy"
              className="absolute inset-0 size-full object-cover object-[35%_50%] lg:object-center"
            />
            <video
              data-cierre
              data-src={`${MEDIOS}/${CIERRE}.mp4`}
              muted
              playsInline
              preload="none"
              disablePictureInPicture
              disableRemotePlayback
              tabIndex={-1}
              aria-hidden
              className={cn(
                "absolute inset-0 size-full object-cover object-[35%_50%] lg:object-center",
                cierreListo ? "visible" : "invisible",
              )}
            />
          </div>

          {/* Contador y calendario: el scroll se lee aquí */}
          <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3 sm:inset-x-6 lg:inset-x-auto lg:top-8 lg:right-10 lg:w-[22rem] lg:flex-col lg:items-end lg:gap-2">
            <p className="flex items-baseline gap-2 rounded-full bg-background px-3.5 py-1.5 lg:px-5 lg:py-2">
              <span className="display text-2xl tabular-nums lg:text-4xl">Semana {String(semana).padStart(2, "0")}</span>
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
