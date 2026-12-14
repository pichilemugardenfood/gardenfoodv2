"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ArrowLeft, Check, CheckCircle2, Eye, Loader2, Sprout, X, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { completarLeccion, type ResultadoLeccion } from "@/lib/aprende/acciones";
import { pasosDeLeccion, rutaDeLeccion } from "@/lib/aprende/logica";
import type { Leccion, Pregunta } from "@/lib/aprende/tipos";
import { cn } from "@/lib/utils";

import { Ilustracion } from "./Ilustracion";

type Hecha = Extract<ResultadoLeccion, { ok: true }>;

/**
 * Una lección de Yema, a pantalla completa y de a un paso por vez: la portada,
 * cada idea con las preguntas que la ponen a prueba, la misión para mirar en
 * el árbol y el resultado.
 *
 * Una pregunta no deja avanzar hasta acertarla, pero equivocarse no castiga:
 * la opción fallada se apaga, se puede volver a leer la idea y probar otra.
 * Solo cuentan como acierto las que salen al primer intento.
 */
export function ReproductorLeccion({
  leccion,
  volver,
  siguiente,
  alCompletar = completarLeccion,
}: {
  leccion: Leccion;
  /** Adónde lleva cerrar la lección. */
  volver: string;
  /** La lección que sigue en el plan, si queda alguna sin hacer. */
  siguiente: { id: string; titulo: string } | null;
  /** Cómo se guarda la lección terminada. Por defecto, en el avance de la persona. */
  alCompletar?: typeof completarLeccion;
}) {
  const pasos = useMemo(() => pasosDeLeccion(leccion), [leccion]);
  const [i, setI] = useState(0);
  /** Por pregunta: opciones falladas y si ya se acertó. */
  const [respuestas, setRespuestas] = useState<Record<number, { falladas: number[]; resuelta: boolean }>>({});
  const [resultado, setResultado] = useState<Hecha | null>(null);
  const [guardando, guardar] = useTransition();
  const region = useRef<HTMLDivElement>(null);

  const paso = pasos[i];
  const estadoDe = (p: Pregunta) => respuestas[p.n] ?? { falladas: [], resuelta: false };
  const aciertos = leccion.preguntas.filter((p) => {
    const e = respuestas[p.n];
    return e?.resuelta && e.falladas.length === 0;
  }).length;
  const bloqueado = paso.tipo === "pregunta" && !estadoDe(paso.pregunta).resuelta;

  // Al cambiar de paso, el contenido nuevo parte arriba y recibe el foco, para
  // que un lector de pantalla lo anuncie.
  useEffect(() => {
    region.current?.scrollTo({ top: 0 });
    region.current?.focus({ preventScroll: true });
  }, [i]);

  const elegir = useCallback((p: Pregunta, opcion: number) => {
    setRespuestas((r) => {
      const e = r[p.n] ?? { falladas: [], resuelta: false };
      if (e.resuelta || e.falladas.includes(opcion)) return r;
      return { ...r, [p.n]: opcion === p.correcta ? { ...e, resuelta: true } : { ...e, falladas: [...e.falladas, opcion] } };
    });
  }, []);

  const avanzar = useCallback(() => {
    if (bloqueado || guardando) return;
    if (paso.tipo !== "mision") {
      setI((n) => Math.min(n + 1, pasos.length - 1));
      return;
    }
    guardar(async () => {
      const r = await alCompletar({ leccionId: leccion.id, aciertos }).catch(
        (): ResultadoLeccion => ({ ok: false, error: "No se pudo guardar tu avance. Revisa la conexión y vuelve a intentar." }),
      );
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      setResultado(r);
      setI(pasos.length - 1);
    });
  }, [aciertos, alCompletar, bloqueado, guardando, leccion.id, paso.tipo, pasos.length]);

  // Teclado: 1, 2 y 3 eligen una opción; Enter sigue. Sobre un botón o un
  // enlace, Enter ya hace lo suyo.
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (paso.tipo === "pregunta" && ["1", "2", "3"].includes(e.key)) {
        elegir(paso.pregunta, Number(e.key) - 1);
        return;
      }
      const enControl = e.target instanceof HTMLElement && e.target.closest("button, a") && !e.target.closest("[data-opcion]");
      if (e.key === "Enter" && !enControl && paso.tipo !== "resultado") {
        e.preventDefault();
        avanzar();
      }
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [avanzar, elegir, paso]);

  const irATarjeta = (n: number) => {
    const destino = pasos.findIndex((p) => p.tipo === "tarjeta" && p.tarjeta.n === n);
    if (destino >= 0) setI(destino);
  };

  const etiquetaPrincipal =
    paso.tipo === "inicio" ? "Empezar" : paso.tipo === "mision" ? "Terminar lección" : bloqueado ? "Elige una respuesta" : "Continuar";

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-background">
      <header className="mx-auto flex w-full max-w-xl items-center gap-2 px-2 pt-[max(0.5rem,env(safe-area-inset-top))] pr-4 pb-1">
        <Link
          href={volver}
          aria-label="Salir de la lección"
          className="press flex size-11 shrink-0 items-center justify-center rounded-full outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <X className="size-5" aria-hidden />
        </Link>
        <div
          className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label={`Avance de la lección ${leccion.titulo}`}
          aria-valuemin={0}
          aria-valuemax={pasos.length - 1}
          aria-valuenow={i}
        >
          <div
            className="h-full rounded-full bg-foreground transition-[width] duration-300 ease-out motion-reduce:transition-none"
            style={{ width: `${(i / (pasos.length - 1)) * 100}%` }}
          />
        </div>
      </header>

      <div ref={region} tabIndex={-1} className="scrollbar-fino flex-1 overflow-y-auto overscroll-contain outline-none">
        <div key={i} className="paso-entra mx-auto flex w-full max-w-xl flex-col gap-5 px-4 pt-4 pb-8">
          {paso.tipo === "inicio" ? (
            <>
              <Ilustracion escena={leccion.ilustracion} className="aspect-[10/7] max-h-[34dvh] w-full rounded-[1.35rem]" />
              <div className="flex flex-col gap-2">
                <h1 className="font-heading text-[1.75rem] leading-tight font-semibold tracking-tight text-balance">{leccion.titulo}</h1>
                <p className="text-[15px] text-muted-foreground">
                  {leccion.tarjetas.length} {leccion.tarjetas.length === 1 ? "idea" : "ideas"} · {leccion.preguntas.length} preguntas · unos 3 minutos
                </p>
              </div>
              <p className="max-w-prose text-[15px] leading-relaxed text-pretty text-foreground/80">
                Después de cada idea viene una pregunta de una situación real. Si fallas, vuelves a mirar la idea y pruebas otra.
              </p>
            </>
          ) : null}

          {paso.tipo === "tarjeta" ? (
            <>
              <Ilustracion escena={paso.tarjeta.ilustracion} className="aspect-[10/7] max-h-[34dvh] w-full rounded-[1.35rem]" />
              <div className="flex max-w-prose flex-col gap-3">
                {paso.tarjeta.parrafos.map((texto, k) =>
                  k === 0 ? (
                    <h2 key={k} className="font-heading text-2xl leading-snug font-semibold tracking-tight text-pretty">
                      {texto}
                    </h2>
                  ) : (
                    <p key={k} className="text-[17px] leading-relaxed text-pretty text-foreground/85">
                      {texto}
                    </p>
                  ),
                )}
              </div>
            </>
          ) : null}

          {paso.tipo === "pregunta" ? (
            <PasoPregunta
              pregunta={paso.pregunta}
              numero={paso.indice + 1}
              total={leccion.preguntas.length}
              estado={estadoDe(paso.pregunta)}
              alElegir={(o) => elegir(paso.pregunta, o)}
              alRepasar={() => irATarjeta(paso.pregunta.tarjeta)}
            />
          ) : null}

          {paso.tipo === "mision" ? (
            <>
              <span className="flex size-12 items-center justify-center rounded-full bg-ink text-ink-foreground" aria-hidden>
                <Eye className="size-5" />
              </span>
              <h2 className="font-heading text-2xl leading-tight font-semibold tracking-tight">Míralo en tu árbol</h2>
              <p className="rounded-[1.35rem] bg-stage p-5 text-[17px] leading-relaxed text-pretty">{leccion.mision}</p>
              <p className="max-w-prose text-[15px] text-pretty text-muted-foreground">
                Hazlo la próxima vez que estés en tu huerto. Lo que se mira con los propios ojos no se olvida.
              </p>
            </>
          ) : null}

          {paso.tipo === "resultado" && resultado ? (
            <>
              <span className="flex size-12 items-center justify-center rounded-full bg-ink text-ink-foreground" aria-hidden>
                <Check className="size-6" strokeWidth={2.5} />
              </span>
              <div className="flex flex-col gap-2">
                <h2 className="font-heading text-[1.75rem] leading-tight font-semibold tracking-tight text-balance">
                  {resultado.aciertos === leccion.preguntas.length
                    ? `Las ${leccion.preguntas.length} al primer intento`
                    : `${resultado.aciertos} de ${leccion.preguntas.length} al primer intento`}
                </h2>
                <p className="text-[15px] text-muted-foreground">Terminaste «{leccion.titulo}».</p>
              </div>
              <p className="flex items-start gap-3 rounded-[1.35rem] bg-stage p-5 text-[15px] leading-relaxed">
                <Sprout className="mt-0.5 size-5 shrink-0" aria-hidden />
                <span>
                  {resultado.ganadas > 0 ? (
                    <>
                      <strong className="font-semibold tabular-nums">
                        Ganaste {resultado.ganadas} {resultado.ganadas === 1 ? "semilla" : "semillas"}.
                      </strong>{" "}
                      Son 5 por terminar la lección y 2 por cada respuesta al primer intento.
                    </>
                  ) : (
                    "Ya habías hecho esta lección con un resultado igual o mejor: tus semillas no cambian."
                  )}
                </span>
              </p>
              <p className="max-w-prose text-[13px] leading-relaxed text-pretty text-muted-foreground">Fuente: {leccion.fuente}</p>
            </>
          ) : null}
        </div>
      </div>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex w-full max-w-xl items-center gap-2 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {paso.tipo === "resultado" ? (
            siguiente ? (
              <div className="flex w-full flex-col gap-2">
                <Button size="lg" className="h-12 w-full text-[15px]" render={<Link href={rutaDeLeccion(siguiente.id)} />}>
                  <span className="truncate">Siguiente: {siguiente.titulo}</span>
                </Button>
                <Button variant="outline" size="lg" className="h-12 w-full text-[15px]" render={<Link href={volver} />}>
                  Volver a Yema
                </Button>
              </div>
            ) : (
              <Button size="lg" className="h-12 w-full text-[15px]" render={<Link href={volver} />}>
                Volver a Yema
              </Button>
            )
          ) : (
            <>
              {i > 0 ? (
                <Button
                  variant="outline"
                  size="icon-lg"
                  className="shrink-0"
                  aria-label="Paso anterior"
                  disabled={guardando}
                  onClick={() => setI((n) => Math.max(0, n - 1))}
                >
                  <ArrowLeft className="size-5" />
                </Button>
              ) : null}
              <Button size="lg" className="h-12 flex-1 text-[15px]" disabled={bloqueado || guardando} aria-busy={guardando} onClick={avanzar}>
                {guardando ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" data-icon="inline-start" /> : null}
                {etiquetaPrincipal}
              </Button>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}

function PasoPregunta({
  pregunta,
  numero,
  total,
  estado,
  alElegir,
  alRepasar,
}: {
  pregunta: Pregunta;
  numero: number;
  total: number;
  estado: { falladas: number[]; resuelta: boolean };
  alElegir: (opcion: number) => void;
  alRepasar: () => void;
}) {
  const alPrimero = estado.resuelta && estado.falladas.length === 0;
  return (
    <>
      <h2 className="font-heading text-2xl leading-snug font-semibold tracking-tight text-pretty">
        <span className="sr-only">
          Pregunta {numero} de {total}.{" "}
        </span>
        {pregunta.pregunta}
      </h2>
      <div className="flex flex-col gap-2.5" role="group" aria-label="Opciones">
        {pregunta.opciones.map((texto, k) => {
          const correcta = estado.resuelta && k === pregunta.correcta;
          const fallada = estado.falladas.includes(k);
          const apagada = fallada || (estado.resuelta && !correcta);
          return (
            <button
              key={k}
              type="button"
              data-opcion
              aria-disabled={apagada || correcta}
              onClick={() => alElegir(k)}
              className={cn(
                "flex min-h-14 items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3 text-left text-[16px] leading-snug font-medium outline-none transition-[transform,border-color,background-color,opacity] duration-150 ease-out focus-visible:ring-3 focus-visible:ring-ring/50",
                !apagada && !correcta && "border-input hover:border-foreground active:scale-[0.985] motion-reduce:active:scale-100",
                correcta && "border-primary bg-primary/8",
                fallada && "border-destructive/50 text-muted-foreground",
                estado.resuelta && !correcta && !fallada && "border-border opacity-55",
              )}
            >
              <span className={cn(fallada && "line-through decoration-destructive/60")}>{texto}</span>
              {correcta ? <CheckCircle2 className="size-5 shrink-0 text-primary" aria-label="Correcta" /> : null}
              {fallada ? <XCircle className="size-5 shrink-0 text-destructive" aria-label="No es esta" /> : null}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="min-h-24">
        {estado.resuelta ? (
          <div className="paso-entra flex flex-col gap-1 rounded-2xl border border-primary/40 bg-primary/8 p-4">
            <p className="text-[15px] font-semibold">{alPrimero ? "Bien." : "Ahora sí."}</p>
            <p className="text-[15px] leading-relaxed text-pretty">{pregunta.porQue}</p>
          </div>
        ) : estado.falladas.length ? (
          <div className="paso-entra flex flex-col items-start gap-1 rounded-2xl border border-destructive/40 bg-destructive/5 p-4">
            <p className="text-[15px] font-semibold">Esa no.</p>
            <p className="text-[15px] leading-relaxed text-pretty">Piensa en la idea que acabas de leer y prueba otra.</p>
            <Button variant="link" className="h-11 px-0 text-[15px] text-foreground underline" onClick={alRepasar}>
              Volver a leer la idea
            </Button>
          </div>
        ) : null}
      </div>
    </>
  );
}
