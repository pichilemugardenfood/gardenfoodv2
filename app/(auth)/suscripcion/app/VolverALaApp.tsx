"use client";

import { useEffect } from "react";

/** Abre la app sin que haya que tocar nada, donde el navegador lo permite. */
export function VolverALaApp() {
  useEffect(() => {
    window.location.href = "agrofrutal://pago";
  }, []);
  return null;
}
