"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

/** false en el servidor y en el primer render; true ya hidratado. */
const NADA = () => () => {};
const YA_MONTADO = () => true;
const EN_SERVIDOR = () => false;

/* Cambio de tema desde la barra, sin pasar por el perfil. El icono muestra
   el tema al que se va. Antes de hidratar se asume claro, que es el tema por
   defecto; el nombre accesible se corrige al montar. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const montado = useSyncExternalStore(NADA, YA_MONTADO, EN_SERVIDOR);
  const oscuro = montado && resolvedTheme === "dark";
  const Icono = oscuro ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={() => setTheme(oscuro ? "light" : "dark")}
      aria-label={oscuro ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
      title={oscuro ? "Tema claro" : "Tema oscuro"}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-foreground/80 transition-colors outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97] motion-reduce:active:scale-100"
    >
      <Icono className="size-[18px]" aria-hidden />
    </button>
  );
}
