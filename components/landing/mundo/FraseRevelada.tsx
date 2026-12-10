"use client";

import { useEffect, useRef } from "react";

/* La frase se enciende palabra por palabra a medida que cruza la pantalla.
   Con movimiento reducido aparece completa. */
export function FraseRevelada({ lineas }: { lineas: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const bloque = ref.current;
    if (!bloque) return;
    const palabras = [...bloque.querySelectorAll<HTMLElement>("[data-palabra]")];
    const encender = (n: number) => palabras.forEach((p, i) => p.toggleAttribute("data-encendida", i < n));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      encender(palabras.length);
      return;
    }
    let cuadro = 0;
    const medir = () => {
      cuadro = 0;
      const r = bloque.getBoundingClientRect();
      const alto = window.innerHeight;
      // Empieza cuando el bloque asoma al 80 % de la pantalla y termina cuando su base pasa el 45 %.
      const avance = (alto * 0.8 - r.top) / (r.height + alto * 0.35);
      encender(Math.round(Math.min(1, Math.max(0, avance)) * palabras.length));
    };
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      if (cuadro) cancelAnimationFrame(cuadro);
    };
  }, []);

  return (
    <>
      <p className="sr-only">{lineas.join(" ")}</p>
      <p ref={ref} aria-hidden className="display text-[2.6rem] sm:text-6xl lg:text-7xl">
        {lineas.map((linea) => (
          <span key={linea} className="block">
            {linea.split(" ").map((palabra, i) => (
              <span key={i}>
                <span data-palabra className="frase-palabra">
                  {palabra}
                </span>{" "}
              </span>
            ))}
          </span>
        ))}
      </p>
    </>
  );
}
