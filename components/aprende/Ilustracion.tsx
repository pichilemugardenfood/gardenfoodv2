import type { Escena } from "@/lib/aprende/escenas-reglas";
import { cn } from "@/lib/utils";

import { DIBUJOS } from "./dibujos";

/**
 * El dibujo de una lección o tarjeta de Yema, sobre el gris de escenario.
 * Es decorativo: lo que enseña está en el texto de al lado.
 */
export function Ilustracion({ escena, className }: { escena: Escena; className?: string }) {
  return (
    <span className={cn("block overflow-hidden bg-stage", className)}>
      <svg
        viewBox="0 0 200 140"
        aria-hidden="true"
        className="block size-full"
        preserveAspectRatio="xMidYMid meet"
        // Trazos fijos del repositorio (components/aprende/dibujos.ts), no texto de la base.
        dangerouslySetInnerHTML={{ __html: DIBUJOS[escena] ?? DIBUJOS.arbol }}
      />
    </span>
  );
}
