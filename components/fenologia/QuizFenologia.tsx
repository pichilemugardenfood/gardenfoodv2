"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { EtapaLinea } from "@/lib/agronomy/lineaVida";
import { cn } from "@/lib/utils";

/**
 * Quiz corto: «¿En qué etapa ves esto?». Las preguntas salen de las señales
 * de «Cómo reconocerla» de cada etapa, así que siempre coinciden con lo que
 * muestra la línea de vida de arriba.
 *
 * El orden se baraja con una semilla y no con `Math.random()`: el servidor y
 * el navegador tienen que pintar lo mismo en el primer render. «Otra ronda»
 * cambia la semilla.
 */

const PREGUNTAS = 5;
const OPCIONES = 4;

/** Generador pseudoaleatorio determinista (mulberry32). */
function rng(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function barajar<T>(lista: T[], azar: () => number): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

type Pregunta = { pista: string; correcta: string; opciones: string[] };

function armarPreguntas(etapas: EtapaLinea[], semilla: number): Pregunta[] {
  const azar = rng(semilla + 1);
  const nombres = etapas.map((e) => e.nombre);
  // Una señal por etapa y sin repetir etapa mientras alcancen.
  const elegidas = barajar(etapas, azar).slice(0, Math.min(PREGUNTAS, etapas.length));
  return elegidas.map((e) => {
    const pista = e.ver[Math.floor(azar() * e.ver.length)];
    const distractores = barajar(nombres.filter((n) => n !== e.nombre), azar).slice(0, OPCIONES - 1);
    return { pista, correcta: e.nombre, opciones: barajar([e.nombre, ...distractores], azar) };
  });
}

export function QuizFenologia({ etapas, especieNombre }: { etapas: EtapaLinea[]; especieNombre: string }) {
  const [semilla, setSemilla] = useState(0);
  const [idx, setIdx] = useState(0);
  const [respuesta, setRespuesta] = useState<string | null>(null);
  const [puntos, setPuntos] = useState(0);
  const preguntas = useMemo(() => armarPreguntas(etapas, semilla), [etapas, semilla]);

  if (preguntas.length < 2) return null;

  const terminado = idx >= preguntas.length;

  function reiniciar() {
    setSemilla((s) => s + 1);
    setIdx(0);
    setRespuesta(null);
    setPuntos(0);
  }

  if (terminado) {
    const todo = puntos === preguntas.length;
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="font-heading text-2xl font-bold">
          {puntos} de {preguntas.length}
        </p>
        <p className="text-[15px] text-muted-foreground">
          {todo
            ? `Reconoces todas las etapas de tu ${especieNombre.toLowerCase()}. Sal al huerto y compruébalo.`
            : "Toca las etapas de la línea de vida de arriba para repasar cómo reconocerlas, y vuelve a intentarlo."}
        </p>
        <Button className="min-h-11 rounded-full" onClick={reiniciar}>
          <RotateCcw data-icon="inline-start" /> Otra ronda
        </Button>
      </div>
    );
  }

  const p = preguntas[idx];
  const respondida = respuesta !== null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-semibold text-muted-foreground">
          Pregunta {idx + 1} de {preguntas.length}
        </span>
        <span className="text-[13px] tabular-nums text-muted-foreground">{puntos} correctas</span>
      </div>
      <p className="text-lg leading-snug font-semibold">
        ¿En qué etapa está el árbol si ves esto?{" "}
        <span className="font-normal text-foreground/80">«{p.pista}»</span>
      </p>
      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Opciones">
        {p.opciones.map((o) => {
          const esCorrecta = o === p.correcta;
          const elegida = o === respuesta;
          return (
            <button
              key={o}
              type="button"
              disabled={respondida}
              aria-pressed={elegida}
              onClick={() => {
                setRespuesta(o);
                if (esCorrecta) setPuntos((n) => n + 1);
              }}
              className={cn(
                "flex min-h-12 items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-2.5 text-left text-[15px] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                !respondida && "hover:border-foreground/40",
                respondida && esCorrecta && "border-primary bg-primary/8 text-primary",
                respondida && elegida && !esCorrecta && "border-destructive bg-destructive/5 text-destructive",
                respondida && !elegida && !esCorrecta && "opacity-60",
              )}
            >
              {o}
              {respondida && esCorrecta ? <CheckCircle2 className="size-4 shrink-0" aria-label="Correcta" /> : null}
              {respondida && elegida && !esCorrecta ? <XCircle className="size-4 shrink-0" aria-label="Incorrecta" /> : null}
            </button>
          );
        })}
      </div>
      {respondida ? (
        <div className="flex flex-wrap items-center justify-between gap-3" aria-live="polite">
          <p className="text-sm text-muted-foreground">
            {respuesta === p.correcta ? "¡Correcto!" : `Era «${p.correcta}».`}
          </p>
          <Button
            className="min-h-11 rounded-full"
            onClick={() => {
              setIdx((i) => i + 1);
              setRespuesta(null);
            }}
          >
            {idx + 1 === preguntas.length ? "Ver resultado" : "Siguiente"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
