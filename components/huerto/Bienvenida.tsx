"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CloudSun,
  GraduationCap,
  MapPinned,
  NotebookPen,
  Sprout,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { NOMBRE_PLAN } from "@/lib/planes/logica";
import { fijarBienvenidaOculta } from "@/lib/huerto/actions";
import { cn } from "@/lib/utils";

/**
 * Bienvenida: recorrido corto de la app para quien recién entra.
 *
 * Se abre sola en Mi huerto mientras la persona no marque «No volver a
 * mostrar» (se guarda en `perfiles.bienvenida_oculta_at`). Si la cierra sin
 * marcarlo, no reaparece en la misma sesión del navegador, pero sí la próxima
 * vez que entre. Desde Perfil se puede volver a abrir con `?bienvenida=1`.
 *
 * No reemplaza al asistente del huerto: ese arma el terreno paso a paso; esta
 * explica dónde está cada cosa y termina invitando a abrir el asistente.
 */

const CLAVE_SESION = "gf-bienvenida-vista";
/** Evento que escucha `AsistenteFlotante` para abrirse desde fuera. */
export const EVENTO_ABRIR_ASISTENTE = "gf:abrir-asistente";

const sinSuscripcion = () => () => {};

function vistaEnSesion(): boolean {
  try {
    return sessionStorage.getItem(CLAVE_SESION) === "1";
  } catch {
    return false;
  }
}

function pedidaPorUrl(): boolean {
  return new URLSearchParams(window.location.search).get("bienvenida") === "1";
}

interface BienvenidaProps {
  nombre: string | null;
  comuna: string | null;
  zona: string | null;
  /** «gratuito», «basico», «intermedio», «full» o «admin». */
  plan: string;
  /** true si ya marcó «No volver a mostrar». */
  ocultaInicial: boolean;
}

type Paso = {
  icono: typeof Sprout;
  titulo: string;
  bajada: ReactNode;
  puntos?: { icono: typeof Sprout; titulo: string; texto: string }[];
};

export function Bienvenida({ nombre, comuna, zona, plan, ocultaInicial }: BienvenidaProps) {
  // En el servidor se asume «ya vista»: el modal solo se decide en el cliente,
  // donde existen sessionStorage y la URL.
  const yaVista = useSyncExternalStore(sinSuscripcion, vistaEnSesion, () => true);
  const forzada = useSyncExternalStore(sinSuscripcion, pedidaPorUrl, () => false);
  const [decision, setDecision] = useState<"auto" | "abierta" | "cerrada">("auto");
  const [paso, setPaso] = useState(0);
  const [noMostrar, setNoMostrar] = useState(ocultaInicial);

  const abierta =
    decision === "abierta" || (decision === "auto" && (forzada || (!ocultaInicial && !yaVista)));

  const pasos = armarPasos({ nombre, comuna, zona, plan });
  const ultimo = paso === pasos.length - 1;
  const actual = pasos[paso];
  const Icono = actual.icono;

  function cerrar() {
    try {
      sessionStorage.setItem(CLAVE_SESION, "1");
    } catch {
      // Sin sessionStorage solo se pierde el «no repetir en esta sesión».
    }
    if (forzada) {
      const url = new URL(window.location.href);
      url.searchParams.delete("bienvenida");
      window.history.replaceState(null, "", url);
    }
    setDecision("cerrada");
    if (noMostrar !== ocultaInicial) void fijarBienvenidaOculta(noMostrar);
  }

  function abrirAsistente() {
    cerrar();
    window.dispatchEvent(new Event(EVENTO_ABRIR_ASISTENTE));
  }

  return (
    <Dialog
      open={abierta}
      onOpenChange={(abrir) => {
        if (abrir) setDecision("abierta");
        else cerrar();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icono className="size-5" aria-hidden />
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="text-[12px] font-medium text-muted-foreground tabular-nums">
                {paso + 1} de {pasos.length}
              </span>
              <DialogTitle className="text-lg leading-tight">{actual.titulo}</DialogTitle>
            </div>
          </div>
          <DialogDescription className="pt-2 text-[14px] leading-relaxed text-foreground/80">
            {actual.bajada}
          </DialogDescription>
        </DialogHeader>

        {actual.puntos ? (
          <ul className="flex flex-col gap-2.5">
            {actual.puntos.map((p) => {
              const IconoPunto = p.icono;
              return (
                <li key={p.titulo} className="flex gap-3 rounded-2xl border bg-card p-3">
                  <IconoPunto className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[14px] font-medium">{p.titulo}</span>
                    <span className="text-[13px] leading-relaxed text-muted-foreground">{p.texto}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}

        {ultimo ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button className="h-11 flex-1 rounded-full" onClick={abrirAsistente}>
              <Wand2 data-icon="inline-start" />
              Dibujar mi terreno
            </Button>
            <Button
              variant="outline"
              className="h-11 flex-1 rounded-full"
              render={<Link href="/recomendadas" onClick={cerrar} />}
            >
              Ver qué plantar
            </Button>
          </div>
        ) : null}

        <div className="flex justify-center gap-1.5" aria-hidden>
          {pasos.map((p, i) => (
            <span
              key={p.titulo}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === paso ? "w-5 bg-primary" : "w-1.5 bg-muted-foreground/30",
              )}
            />
          ))}
        </div>

        <DialogFooter className="flex-row items-center justify-between gap-3 sm:justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-[13px] text-muted-foreground">
            <Checkbox checked={noMostrar} onCheckedChange={(v) => setNoMostrar(v === true)} />
            No volver a mostrar
          </label>
          <div className="flex gap-2">
            {paso > 0 ? (
              <Button variant="ghost" size="sm" onClick={() => setPaso(paso - 1)} aria-label="Paso anterior">
                <ArrowLeft />
              </Button>
            ) : null}
            {ultimo ? (
              <Button size="sm" variant="outline" onClick={cerrar}>
                Listo
              </Button>
            ) : (
              <Button size="sm" onClick={() => setPaso(paso + 1)}>
                Siguiente
                <ArrowRight data-icon="inline-end" />
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function armarPasos({
  nombre,
  comuna,
  zona,
  plan,
}: Pick<BienvenidaProps, "nombre" | "comuna" | "zona" | "plan">): Paso[] {
  const saludo = nombre ? `¡Hola, ${nombre}!` : "¡Te damos la bienvenida!";
  const dondeEstas = comuna
    ? `Todo lo que ves está calculado para ${comuna}${zona ? ` (${zona})` : ""}: qué plantar, cuándo regar y qué heladas vienen.`
    : "Todo lo que ves se calcula según tu comuna: qué plantar, cuándo regar y qué heladas vienen. Elígela en Perfil para empezar.";
  const limites =
    plan === "gratuito" || plan === "basico"
      ? `Tu plan ${NOMBRE_PLAN[plan]} incluye un cupo de especies a elección (lo ves al elegir qué plantar): se eligen al plantar el primer árbol de cada una y quedan fijas. Árboles, los que quieras. Si necesitas más especies, revisa Planes.`
      : `Tu plan ${NOMBRE_PLAN[plan] ?? plan} incluye todas las especies, sin límite de árboles.`;

  return [
    {
      icono: Sprout,
      titulo: saludo,
      bajada: (
        <>
          {dondeEstas} En menos de un minuto te mostramos dónde está cada cosa. La app tiene tres
          secciones; en el celular están en la barra de abajo y en el computador, arriba.
        </>
      ),
    },
    {
      icono: Sprout,
      titulo: "Mi huerto: tu terreno y lo que produce",
      bajada: "Es la pantalla donde estás ahora.",
      puntos: [
        {
          icono: MapPinned,
          titulo: "Mapa",
          texto: "Dibuja el borde de tu huerto sobre el satélite y planta árboles tocando el mapa.",
        },
        {
          icono: Wand2,
          titulo: "Asistente",
          texto: "El botón «Abrir asistente», sobre el mapa, te guía paso a paso si no sabes por dónde partir.",
        },
        {
          icono: NotebookPen,
          titulo: "Bitácora",
          texto: "Qué tareas agendaste, cuáles hiciste y cuáles quedaron sin hacer, y lo que cosechas en cada temporada.",
        },
      ],
    },
    {
      icono: CalendarDays,
      titulo: "Agenda: qué toca hacer y cuándo",
      bajada: "Las tareas salen de lo que plantaste y del clima de tu zona.",
      puntos: [
        {
          icono: CalendarDays,
          titulo: "Calendario y tareas",
          texto: "El mes a un lado y, al otro, lo que toca hacer y las tareas sugeridas para agendar.",
        },
        {
          icono: CloudSun,
          titulo: "Clima del huerto",
          texto:
            plan === "gratuito"
              ? "Pronóstico de tu comuna con alertas de heladas, calor y lluvia. Se abre desde el plan Básico."
              : "Pronóstico de tu comuna con alertas de heladas, calor y lluvia.",
        },
      ],
    },
    {
      icono: GraduationCap,
      titulo: "Aprende: qué plantar y cómo cuidarlo",
      bajada: "Fichas hechas para el clima de Chile.",
      puntos: [
        {
          icono: Sprout,
          titulo: "Aptas para mi zona",
          texto: "Las especies que se dan bien donde vives, con la época de siembra.",
        },
        {
          icono: BookOpen,
          titulo: "Biblioteca",
          texto: "Una ficha por especie: riego, nutrición, poda, plagas y cosecha.",
        },
        {
          icono: GraduationCap,
          titulo: "Lecciones",
          texto: "Yema: aprende a cuidar tus frutales en lecciones de tres minutos, con preguntas y algo para mirar en tu árbol.",
        },
      ],
    },
    {
      icono: Wand2,
      titulo: "Empieza por aquí",
      bajada: (
        <>
          El primer paso es dibujar tu terreno: así la app sabe cuánto espacio tienes y dónde está cada
          planta. Después pon tus árboles en el mapa y revisa la Agenda. {limites} Puedes volver a ver esta guía
          desde Perfil.
        </>
      ),
    },
  ];
}
