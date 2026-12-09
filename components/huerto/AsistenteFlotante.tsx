"use client";

import { useEffect, useState } from "react";
import { Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AsistenteHuerto, type PasoAsistente } from "@/components/huerto/AsistenteHuerto";
import { EVENTO_ABRIR_ASISTENTE } from "@/components/huerto/Bienvenida";

interface AsistenteFlotanteProps {
  pasos: PasoAsistente[];
  pasoInicial: number;
  /** false cuando el usuario ya lo corrió (no re-marca completado). */
  marcarCompletado: boolean;
  /** Action server serializable (debe venir de un server component). */
  onCompletar: () => Promise<{ ok: boolean } | { error: string }>;
  /** True si el asistente ya fue completado una vez: no vuelve a marcar. */
  skipCompletado?: boolean;
}

/**
 * «Abrir asistente otra vez» del modo modular (Propuesta E): los 4 pasos
 * de la C en un modal, retomando lo pendiente. Deja de marcar completado
 * si ya lo estaba (es la puerta de vuelta, no una repetición obligatoria).
 */
export function AsistenteFlotante({ pasos, pasoInicial, marcarCompletado, onCompletar, skipCompletado = false }: AsistenteFlotanteProps) {
  const [abierto, setAbierto] = useState(false);

  // «Dibujar mi terreno» en la bienvenida abre este mismo modal.
  useEffect(() => {
    const abrir = () => setAbierto(true);
    window.addEventListener(EVENTO_ABRIR_ASISTENTE, abrir);
    return () => window.removeEventListener(EVENTO_ABRIR_ASISTENTE, abrir);
  }, []);

  const alCompletar = skipCompletado
    ? async () => ({ ok: true })
    : onCompletar;

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger render={<Button variant="ghost" size="sm" className="rounded-full text-muted-foreground hover:text-foreground" />}>
        <Wand2 data-icon="inline-start" />
        <span className="hidden sm:inline">Abrir asistente</span>
      </DialogTrigger>
      <DialogContent variant="panel" fill className="sm:w-[min(96vw,56rem)]">
        <DialogHeader>
          <DialogTitle>Asistente del huerto</DialogTitle>
          <DialogDescription>
            Terreno → Árboles → Posicionar → Listo. Retoma donde quedaste; nada se repite.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <AsistenteHuerto
            pasos={pasos}
            pasoInicial={pasoInicial}
            marcarCompletado={marcarCompletado}
            alCompletar={alCompletar}
          />
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
