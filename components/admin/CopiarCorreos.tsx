"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

/** Copia los correos de la lista, separados por coma, para pegarlos en el envío del aviso. */
export function CopiarCorreos({ correos }: { correos: string[] }) {
  return (
    <Button
      type="button"
      variant="outline"
      className="min-h-11 self-start"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(correos.join(", "));
          toast.success(`${correos.length} ${correos.length === 1 ? "correo copiado" : "correos copiados"}.`);
        } catch {
          toast.error("No se pudo copiar. Selecciónalos a mano desde la lista.");
        }
      }}
    >
      <Copy className="size-4" aria-hidden /> Copiar correos
    </Button>
  );
}
