"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/* El año del duraznero, recorrido con el scroll.

   Cada parada tiene un clip que lleva hasta la siguiente; el scroll lo hace
   avanzar y retroceder. Debajo va el primer cuadro de cada clip, con el mismo
   encuadre, así el video entra sin que se note. Sin clip (carga lenta, ahorro
   de datos o movimiento reducido) esos cuadros se funden entre sí y el
   recorrido igual funciona. La última parada no tiene clip: se queda en el
   cuadro final del anterior. */

export type ParadaMundo = {
  id: string;
  /** Nombre corto de la etapa, para el riel y el contador. */
  etapa: string;
  /** Meses de la etapa según la base; null si la base no los registra. */
  cuando: string | null;
  /** Punto horizontal (0–100) que debe quedar a la vista al recortar en vertical. */
  foco: number;
  contenido: ReactNode;
};

const MEDIOS = "/landing/paseo";
/* Versión de los archivos de `public/landing/paseo`. Con ella en la dirección
   el navegador los guarda un año (ver `next.config.ts`); al reemplazar una
   foto o un clip hay que subir este número para que todos bajen el nuevo. */
const V = "?v=2";
/* En teléfonos basta la foto de 960 px: es el mismo tamaño que su clip. */
const TAMANOS = "(max-width: 767px) 320px, (min-aspect-ratio: 16/9) 100vw, 178vh";

const acotar = (n: number) => Math.min(1, Math.max(0, n));

type Clave = { y: number; v: number };
function porTramos(y: number, claves: Clave[]): number {
  if (y <= claves[0].y) return claves[0].v;
  for (let i = 1; i < claves.length; i++) {
    const a = claves[i - 1];
    const b = claves[i];
    if (y <= b.y) return a.v + (b.v - a.v) * ((y - a.y) / (b.y - a.y || 1));
  }
  return claves[claves.length - 1].v;
}

export function MundoHuerto({ paradas }: { paradas: ParadaMundo[] }) {
  const raiz = useRef<HTMLElement>(null);
  const total = paradas.length;
  const dos = (n: number) => String(n).padStart(2, "0");

  useEffect(() => {
    const mundo = raiz.current;
    if (!mundo) return;
    const escena = mundo.querySelector<HTMLElement>("[data-escena]")!;
    const articulos = [...mundo.querySelectorAll<HTMLElement>("[data-parada]")];
    const fotos = [...mundo.querySelectorAll<HTMLElement>("[data-foto]")];
    const clips = [...mundo.querySelectorAll<HTMLVideoElement>("[data-clip]")];
    const capaClips = mundo.querySelector<HTMLElement>("[data-clips]")!;
    const enlaces = [...mundo.querySelectorAll<HTMLAnchorElement>("[data-ir]")];
    const relleno = mundo.querySelector<HTMLElement>("[data-riel]");
    const pista = mundo.querySelector<HTMLElement>("[data-pista]");
    const ultima = articulos.length - 1;
    const focos = articulos.map((a) => Number(a.dataset.foco ?? 50));

    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.registerPlugin(ScrollTrigger);

    let lenis: Lenis | null = null;
    const latido = (t: number) => lenis?.raf(t * 1000);
    // En pantallas táctiles el scroll nativo ya es suave y Lenis no lo toca:
    // solo sumaría trabajo en cada cuadro.
    const tactil = window.matchMedia("(pointer: coarse)").matches;
    if (!quieto && !tactil) {
      lenis = new Lenis({ autoRaf: false });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(latido);
      gsap.ticker.lagSmoothing(0);
    }

    const listo = clips.map(() => false);
    const urls: string[] = [];
    let w = 0;
    let activo = 0;
    let visto = -1;
    let tiempo = 0;
    let actual = -1;
    let vivo = true;

    const marcas = articulos.map((a) => ScrollTrigger.create({ trigger: a, start: "top top" }));

    const fijarActual = (i: number) => {
      if (i === actual) return;
      actual = i;
      articulos.forEach((a, k) => a.toggleAttribute("data-actual", k === i));
      enlaces.forEach((e, k) => e.setAttribute("aria-current", k === i ? "step" : "false"));
    };

    /* El clip solo se muestra cuando ya buscó su cuadro; así nunca asoma un
       cuadro viejo al cambiar de tramo. */
    const mostrar = () => {
      if (visto === activo) return;
      visto = activo;
      clips.forEach((c, i) => (c.style.visibility = i === activo ? "visible" : "hidden"));
      pintar();
    };

    const sincronizar = () => {
      const clip = clips[activo];
      if (!clip || !listo[activo] || clip.seeking) return;
      if (Math.abs(clip.currentTime - tiempo) > 0.01) clip.currentTime = tiempo;
      else mostrar();
    };

    const pintar = () => {
      const conClip = listo[activo] && visto === activo;
      capaClips.style.opacity = conClip ? "1" : "0";

      fotos.forEach((foto, i) => {
        foto.style.opacity = String(i === 0 ? 1 : acotar((w - i + 0.5) / 0.5));
        // Sin clip, la foto se acerca despacio mientras se avanza.
        if (!quieto) foto.style.transform = `scale(${1 + (conClip ? 0 : 0.06) * acotar(w - i)})`;
      });
    };

    const dibujar = (self: ScrollTrigger) => {
      const y = self.scroll();
      w = porTramos(y, [...marcas.map((m, i) => ({ y: m.start, v: i })), { y: self.end, v: articulos.length }]);
      const en = Math.min(w, ultima);

      fijarActual(Math.round(en));
      escena.style.setProperty("--foco", `${porTramos(y, marcas.map((m, i) => ({ y: m.start, v: focos[i] })))}%`);
      if (relleno) relleno.style.transform = `scaleY(${en / ultima})`;
      if (pista) pista.style.opacity = String(acotar(1 - w * 4));

      const antes = activo;
      activo = Math.min(clips.length - 1, Math.floor(w));
      if (antes !== activo) visto = -1;
      const clip = clips[activo];
      if (clip && listo[activo]) {
        const d = clip.duration;
        tiempo = Math.min((w - activo) * d, d - 0.05);
      }
      pintar();
      sincronizar();
    };

    const alBuscar = clips.map((clip, i) => {
      const fn = () => {
        if (i !== activo) return;
        if (Math.abs(clip.currentTime - tiempo) > 0.01) sincronizar();
        else mostrar();
      };
      clip.addEventListener("seeked", fn);
      return fn;
    });

    const tramo = ScrollTrigger.create({
      trigger: mundo,
      start: "top top",
      end: "bottom bottom",
      onUpdate: dibujar,
      onRefresh: dibujar,
    });
    mundo.toggleAttribute("data-vivo", true);
    dibujar(tramo);

    const ir = (e: Event) => {
      const i = enlaces.indexOf(e.currentTarget as HTMLAnchorElement);
      if (i < 0) return;
      e.preventDefault();
      const y = marcas[i].start + 1;
      if (lenis) lenis.scrollTo(y, { duration: 1.4 });
      else window.scrollTo({ top: y });
    };
    enlaces.forEach((e) => e.addEventListener("click", ir));

    /* Los clips bajan de a uno, completos y a memoria, empezando por el del
       tramo a la vista: así el arrastre nunca depende de la red. */
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const liviano = window.innerWidth < 768;
    /* HEVC pesa menos con la misma calidad, pero fuera de Safari depende del
       equipo. Solo se usa si el navegador asegura que lo reproduce. */
    let hevc = document.createElement("video").canPlayType('video/mp4; codecs="hvc1.1.6.L120.90"') === "probably";
    const distancia = (i: number) => (i === activo ? -1 : i > w ? i - w : w - (i + 1) + 0.5);
    const cola = clips.map((_, i) => i);

    /* iOS a veces no avisa que hay datos hasta que el video se reproduce;
       por eso la espera tiene tope y sigue con el intento de reproducir. */
    const cargado = (clip: HTMLVideoElement) =>
      new Promise<boolean>((ok) => {
        if (clip.readyState >= 2) return ok(true);
        const fin = (v: boolean) => {
          window.clearTimeout(tope);
          clip.removeEventListener("loadeddata", si);
          clip.removeEventListener("error", no);
          ok(v);
        };
        const si = () => fin(true);
        const no = () => fin(false);
        const tope = window.setTimeout(si, 4000);
        clip.addEventListener("loadeddata", si);
        clip.addEventListener("error", no);
      });

    /* iOS no pinta los cuadros buscados hasta que el video se reprodujo una
       vez. Si el sistema lo impide (modo de bajo consumo), el clip queda en
       espera y se activa con el primer toque. */
    const enEspera = new Set<number>();
    const activar = async (i: number) => {
      const clip = clips[i];
      try {
        await clip.play();
      } catch {
        return false;
      }
      clip.pause();
      if (!vivo) return true;
      listo[i] = true;
      dibujar(tramo);
      return true;
    };
    const gestos = ["pointerup", "touchend", "click", "keydown"] as const;
    const alTocar = () => {
      for (const i of [...enEspera]) void activar(i).then((ok) => ok && enEspera.delete(i));
    };
    gestos.forEach((g) => window.addEventListener(g, alTocar, { passive: true }));

    const bajar = async () => {
      cola.sort((a, b) => distancia(a) - distancia(b));
      const i = cola.shift();
      if (i === undefined || !vivo) return;
      const clip = clips[i];
      const base = `${MEDIOS}/${clip.dataset.clip}${liviano ? "-m" : ""}`;
      clip.preload = "auto";
      const poner = async (src: string) => {
        try {
          const res = await fetch(src);
          if (!res.ok) throw new Error(res.statusText);
          const datos = await res.blob();
          const url = URL.createObjectURL(datos.type ? datos : new Blob([datos], { type: "video/mp4" }));
          urls.push(url);
          clip.src = url;
        } catch {
          clip.src = src;
        }
        clip.load();
        return cargado(clip);
      };
      let cargo = hevc ? await poner(`${base}.hevc.mp4${V}`) : false;
      if (!vivo) return;
      if (!cargo) {
        // Sin HEVC, o el equipo dijo que podía y falló: H.264 para todos los demás clips.
        hevc = false;
        cargo = await poner(`${base}.mp4${V}`);
      }
      if (!vivo) return;
      if (cargo && !(await activar(i))) enEspera.add(i);
      void bajar();
    };

    /* Lo pesado espera a que la portada esté a la vista: primero la foto
       inicial y la página, después las demás fotos y los clips. Si la persona
       hace scroll o toca antes, parte en ese momento. */
    let arrancado = false;
    const arrancar = () => {
      if (arrancado || !vivo) return;
      arrancado = true;
      inicio.forEach((g) => window.removeEventListener(g, arrancar));
      mundo.querySelectorAll<HTMLSourceElement | HTMLImageElement>("[data-srcset]").forEach((el) => {
        el.srcset = el.dataset.srcset!;
        if (el instanceof HTMLImageElement && el.dataset.src) el.src = el.dataset.src;
      });
      /* Dos descargas a la vez: el tramo a la vista y el que sigue. */
      if (!quieto && !ahorro && clips.length) {
        void bajar();
        void bajar();
      }
    };
    const inicio = ["scroll", "pointerdown", "touchstart", "keydown"] as const;
    inicio.forEach((g) => window.addEventListener(g, arrancar, { passive: true, once: true }));
    const enCalma = () => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(arrancar, { timeout: 2000 });
      else window.setTimeout(arrancar, 300);
    };
    if (document.readyState === "complete") enCalma();
    else window.addEventListener("load", enCalma, { once: true });

    return () => {
      vivo = false;
      inicio.forEach((g) => window.removeEventListener(g, arrancar));
      window.removeEventListener("load", enCalma);
      gestos.forEach((g) => window.removeEventListener(g, alTocar));
      enlaces.forEach((e) => e.removeEventListener("click", ir));
      clips.forEach((c, i) => c.removeEventListener("seeked", alBuscar[i]));
      marcas.forEach((m) => m.kill());
      tramo.kill();
      gsap.ticker.remove(latido);
      lenis?.destroy();
      urls.forEach((u) => URL.revokeObjectURL(u));
      mundo.removeAttribute("data-vivo");
    };
  }, []);

  const nombres = paradas.map((p) => p.id);

  return (
    <section ref={raiz} aria-label="El año de un duraznero, etapa por etapa" className="mundo dark relative bg-background text-foreground">
      <div data-escena className="sticky top-0 h-lvh overflow-hidden bg-background" style={{ ["--foco" as string]: "50%" }}>
        <div aria-hidden className="absolute inset-0">
          {nombres.map((n, i) => {
            // Solo la primera foto viaja con la página; las demás reciben su
            // dirección cuando la portada ya se ve (ver `arrancar`).
            const avif = `${MEDIOS}/${n}-m.avif${V} 960w, ${MEDIOS}/${n}.avif${V} 1920w`;
            const webp = `${MEDIOS}/${n}-m.webp${V} 960w, ${MEDIOS}/${n}.webp${V} 1920w`;
            const src = `${MEDIOS}/${n}.webp${V}`;
            const primera = i === 0;
            return (
              <picture key={n} className="contents">
                <source type="image/avif" sizes={TAMANOS} {...(primera ? { srcSet: avif } : { "data-srcset": avif })} />
                <img
                  data-foto
                  {...(primera ? { src, srcSet: webp } : { "data-src": src, "data-srcset": webp })}
                  sizes={TAMANOS}
                  alt=""
                  fetchPriority={primera ? "high" : "low"}
                  decoding="async"
                  className="mundo-foto absolute inset-0 size-full object-cover"
                  style={primera ? undefined : { opacity: 0 }}
                />
              </picture>
            );
          })}
          <div data-clips className="mundo-clips absolute inset-0" style={{ opacity: 0 }}>
            {paradas.slice(0, -1).map((p) => (
              <video
                key={p.id}
                data-clip={p.id}
                muted
                playsInline
                preload="none"
                disablePictureInPicture
                disableRemotePlayback
                tabIndex={-1}
                className="mundo-foto absolute inset-0 size-full object-cover"
                style={{ visibility: "hidden" }}
              />
            ))}
          </div>
        </div>

        {/* Velos: dejan leer el texto sin tapar la escena. */}
        <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-background/70 to-transparent" />
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-t from-background from-10% via-background/55 via-45% to-transparent to-75% lg:bg-linear-to-r lg:from-background/85 lg:via-background/35 lg:via-30% lg:to-transparent lg:to-65%"
        />
        <div aria-hidden className="absolute inset-x-0 bottom-0 hidden h-1/2 bg-linear-to-t from-background/75 to-transparent lg:block" />

        <nav aria-label="Etapas del año" className="absolute top-1/2 right-6 hidden -translate-y-1/2 lg:block xl:right-8">
          <ol className="relative flex flex-col items-end gap-4">
            <li aria-hidden className="absolute top-3 right-1 bottom-3 w-px translate-x-1/2 bg-foreground/20">
              <span data-riel className="absolute inset-0 origin-top scale-y-0 bg-primary" />
            </li>
            {paradas.map((p, i) => (
              <li key={p.id}>
                <a href={`#${p.id}`} data-ir aria-current={i === 0 ? "step" : "false"} className="mundo-riel group flex h-6 items-center gap-3 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <span className="mundo-riel-nombre rounded-full bg-background/65 px-3 py-1 text-xs font-medium whitespace-nowrap ring-1 ring-foreground/10 backdrop-blur-xl">
                    {p.etapa}
                    {p.cuando ? <span className="text-foreground/60"> · {p.cuando}</span> : null}
                  </span>
                  <span className="mundo-riel-punto block size-2 rounded-full bg-foreground/50" />
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <p data-pista aria-hidden className="absolute right-8 bottom-8 hidden items-center gap-3 text-xs font-medium tracking-widest text-foreground/70 uppercase lg:flex">
          Desliza para recorrer el año
          <span className="mundo-pista relative block h-8 w-px overflow-hidden bg-foreground/20" />
        </p>
      </div>

      <div className="relative z-10 -mt-[100lvh]">
        {paradas.map((p, i) => (
          <article key={p.id} id={p.id} data-parada data-foco={p.foco} className="mundo-parada pointer-events-none flex min-h-[200svh] flex-col justify-end">
            <div className="mundo-cuerpo pointer-events-auto sticky bottom-0 flex w-full max-w-2xl flex-col items-start px-4 pt-32 pb-12 sm:px-6 lg:px-10 lg:pb-16 xl:max-w-3xl">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium tracking-widest text-foreground/65 uppercase">
                <span className="tabular-nums">
                  {dos(i + 1)} / {dos(total)}
                </span>
                <span aria-hidden className="size-1 rounded-full bg-primary" />
                <span>{p.etapa}</span>
                {p.cuando ? (
                  <>
                    <span aria-hidden className="size-1 rounded-full bg-foreground/40" />
                    <span>{p.cuando}</span>
                  </>
                ) : null}
              </p>
              {p.contenido}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
