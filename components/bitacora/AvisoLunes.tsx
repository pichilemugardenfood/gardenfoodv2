"use client";

import { useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const CLAVE = "agenda-aviso-lunes";
const sinCambios = () => () => {};

/**
 * Aviso de comienzo de semana en la Agenda. El servidor decide si toca (es
 * lunes y no hay nada agendado de lunes a domingo); aquí solo se evita
 * repetirlo ese mismo lunes una vez que la persona lo cerró.
 */
export function AvisoLunes({ hoy, sugerencias, alVerSugeridas }: { hoy: string; sugerencias: number; alVerSugeridas: () => void }) {
  const yaVisto = useSyncExternalStore(
    sinCambios,
    () => {
      try {
        return localStorage.getItem(CLAVE) === hoy;
      } catch {
        return false;
      }
    },
    // En el servidor no se abre: se decide al llegar al navegador.
    () => true,
  );
  const [cerrado, setCerrado] = useState(false);

  function cerrar() {
    try {
      localStorage.setItem(CLAVE, hoy);
    } catch {
      // Sin almacenamiento solo se pierde el «no repetir hoy».
    }
    setCerrado(true);
  }

  return (
    <Dialog open={!yaVisto && !cerrado} onOpenChange={(abrir) => (abrir ? null : cerrar())}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg leading-tight">Esta semana no tienes tareas agendadas</DialogTitle>
          <DialogDescription className="pt-1 text-[15px] leading-relaxed text-foreground/80">
            {sugerencias === 1 ? "Hay 1 tarea sugerida" : `Hay ${sugerencias} tareas sugeridas`} para tus árboles este mes. Agenda las que vas a hacer
            de aquí al domingo y quedan en tu bitácora.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" className="min-h-11" onClick={cerrar}>
            Ahora no
          </Button>
          <Button
            className="min-h-11"
            onClick={() => {
              cerrar();
              alVerSugeridas();
            }}
          >
            Ver las sugeridas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
