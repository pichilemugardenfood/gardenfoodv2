import type { Metadata } from "next";

import { CREDITOS_FOTOS } from "@/lib/landing/creditos-fotos";

export const metadata: Metadata = {
  title: "Créditos de fotos — GardenFood",
};

export default function CreditosPage() {
  return (
    <article className="max-w-none">
      <h1 className="mb-1 text-2xl font-semibold">Créditos de fotos</h1>
      <p className="mb-6 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
        Estas fotos de especies vienen de Wikimedia Commons. Las adaptamos (fondo, recorte y
        formato) y cada una mantiene su licencia original. Las fotos que no aparecen aquí son
        propias de GardenFood.
      </p>

      <ul className="divide-y divide-border border-y border-border">
        {CREDITOS_FOTOS.map((c) => (
          <li key={c.archivo} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 text-sm">
            <span className="min-w-32 font-medium">{c.especie}</span>
            <span className="text-muted-foreground">
              <a href={c.fuente} className="underline underline-offset-4 hover:text-foreground" rel="noopener" target="_blank">
                {c.titulo}
              </a>
              {" · "}
              {c.autor}
              {" · "}
              {c.licenciaUrl ? (
                <a href={c.licenciaUrl} className="underline underline-offset-4 hover:text-foreground" rel="noopener license" target="_blank">
                  {c.licencia}
                </a>
              ) : (
                c.licencia
              )}
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}
