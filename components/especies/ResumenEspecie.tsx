import Link from "next/link";

import { Button } from "@/components/ui/button";
import { deEspecie, type PreguntaEspecie } from "@/lib/agronomy/resumenEspecie";

/**
 * Lo esencial de la especie, a la vista de quien llega sin cuenta. Va en el
 * HTML que entrega el servidor: es lo que leen los buscadores, que no abren
 * pestañas ni inician sesión. El detalle sigue en la ficha.
 */
export function ResumenEspecie({
  nombre,
  slug,
  preguntas,
  bloqueada,
}: {
  nombre: string;
  slug: string;
  preguntas: PreguntaEspecie[];
  /** La ficha completa pide cuenta: se ofrece crearla. */
  bloqueada: boolean;
}) {
  if (preguntas.length === 0) return null;
  return (
    <section aria-labelledby="resumen-especie" className="mt-10 flex flex-col gap-6 sm:mt-14">
      <div className="flex flex-col gap-2">
        <h2 id="resumen-especie" className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
          Lo esencial {deEspecie(nombre)}
        </h2>
        <p className="max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">
          Poda, riego, cosecha y cuidados, tal como están en la ficha técnica. Las fechas son para Chile y cambian según la zona.
        </p>
      </div>
      <dl className="grid gap-4 lg:grid-cols-2">
        {preguntas.map((p) => (
          <div key={p.pregunta} className="flex flex-col gap-2 rounded-3xl border bg-card p-5 sm:p-6">
            <dt>
              <h3 className="font-heading text-lg leading-snug font-bold tracking-tight">{p.pregunta}</h3>
            </dt>
            <dd className="text-[15px] leading-relaxed text-foreground/85">{p.respuesta}</dd>
          </div>
        ))}
      </dl>
      {bloqueada ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-primary/8 p-5 sm:p-6">
          <p className="max-w-[52ch] text-[15px] leading-relaxed">
            La ficha completa {deEspecie(nombre)} suma el calendario mes a mes, los litros de riego según tu suelo, la fertilización y el manejo de cada plaga.
          </p>
          <Button render={<Link href={`/registro?next=/especies/${slug}`} />}>Ver la ficha completa gratis</Button>
        </div>
      ) : null}
    </section>
  );
}
