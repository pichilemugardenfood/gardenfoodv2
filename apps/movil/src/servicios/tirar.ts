import { useState } from "react";

/**
 * «Desliza para actualizar». El indicador sale solo si la persona deslizó: las
 * actualizaciones de fondo (al marcar algo, al volver a la app) no se anuncian.
 */
export function useTirar(actualizar: () => Promise<unknown>) {
  const [tirando, setTirando] = useState(false);
  const tirar = () => {
    setTirando(true);
    void actualizar().finally(() => setTirando(false));
  };
  return { tirando, tirar };
}
