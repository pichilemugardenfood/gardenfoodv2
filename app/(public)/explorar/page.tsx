import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { NativeAdSlot } from "@/components/ads/NativeAdSlot";
import { SobreEspecie } from "@/components/marca/SobreEspecie";
import { Button } from "@/components/ui/button";
import { getActiveSponsorships } from "@/lib/ads/sponsorships";
import { ESPECIES, esMuestraGratuis } from "@/lib/agronomy";
import { CATALOGO, GRUPO_ORDEN } from "@/lib/landing/catalogo";
import { createClient } from "@/lib/supabase/server";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";
import { metadatosPagina } from "@/lib/sitio";
import { leerCupoEspecies } from "@/lib/planes/lectura";
import { bloqueoDeEspecie } from "@/lib/planes/logica";

export const metadata = metadatosPagina({
  titulo: "30 frutales para cultivar en Chile",
  descripcion:
    "Duraznero, manzano, limonero, palto, arándano y 25 frutales más: ficha técnica, calendario mensual de poda, riego y cosecha, y en qué zonas de Chile se dan.",
  ruta: "/explorar",
});

export default async function ExplorarPage() {
  await asegurarBaseAgro();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [sponsorships, cupo] = await Promise.all([
    getActiveSponsorships("explorar", user?.id),
    user ? leerCupoEspecies(supabase) : Promise.resolve(null),
  ]);
  const esAnonimo = !user;
  const cupoCompleto = !!cupo && cupo.limite !== null && cupo.elegidas.length >= cupo.limite;
  const bloqueo = (dbKey: string) => (cupo ? bloqueoDeEspecie(dbKey, cupo) : null);
  const textoPlan = (texto: string) => (cupo?.soloFaciles ? `${texto} Las especies moderadas y avanzadas se abren desde el plan Intermedio.` : texto);
  const mesActual = new Date().getMonth();

  // CATALOGO ya viene ordenado por grupo: los números 01–30 corren seguidos.
  const grupos = GRUPO_ORDEN.map((g) => ({
    grupo: g,
    especies: CATALOGO.filter((e) => e.grupo === g),
  })).filter((g) => g.especies.length > 0);

  return (
    <div className="flex flex-col gap-12 sm:gap-16">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="display text-[3.25rem] sm:text-7xl lg:text-[5.5rem]">Especies</h1>
          <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-foreground/75">
            {esAnonimo
              ? `${ESPECIES.length} frutales con ficha técnica y calendario. El duraznero está abierto como muestra; con una cuenta gratis eliges tus primeras especies.`
              : cupoCompleto
                ? textoPlan(`${ESPECIES.length} frutales con ficha técnica y calendario agronómico. Tu plan abre las fichas de tus ${cupo.limite} especies; las demás, con un plan mayor.`)
                : cupo && cupo.limite !== null
                  ? textoPlan(`${ESPECIES.length} frutales con ficha técnica y calendario agronómico. Léelas para decidir: tu plan incluye ${cupo.limite} especies${cupo.soloFaciles ? " fáciles" : ""} a elección, y al completarlas solo quedan abiertas las tuyas.`)
                  : `${ESPECIES.length} frutales con ficha técnica y calendario agronómico.`}
          </p>
        </div>
        {esAnonimo ? (
          <Button size="lg" className="shrink-0 self-start sm:self-auto" render={<Link href="/registro?next=/explorar" />}>
            Crear mi cuenta gratis
            <ArrowRight data-icon="inline-end" />
          </Button>
        ) : null}
      </header>

      <nav aria-label="Grupos" className="-mx-4 -mt-4 flex gap-2 overflow-x-auto scrollbar-none px-4 sm:mx-0 sm:-mt-8 sm:flex-wrap sm:px-0">
        {grupos.map(({ grupo, especies }) => (
          <a
            key={grupo}
            href={`#grupo-${grupo.toLowerCase().replace(/\s+/g, "-")}`}
            className="press inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-input px-4 text-[14px] font-medium transition-colors hover:border-foreground"
          >
            {grupo}
            <span className="text-muted-foreground tabular-nums">{especies.length}</span>
          </a>
        ))}
      </nav>

      {grupos.map(({ grupo, especies }, gi) => (
        <section
          key={grupo}
          id={`grupo-${grupo.toLowerCase().replace(/\s+/g, "-")}`}
          className="scroll-mt-24 border-t border-ink pt-6"
          aria-labelledby={`t-${grupo}`}
        >
          <h2 id={`t-${grupo}`} className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            {grupo}
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5">
            {especies.map((especie, ei) => (
              <li key={especie.slug}>
                <SobreEspecie
                  especie={especie}
                  mesActual={mesActual}
                  prioridad={gi === 0 && ei < 5}
                  bloqueada={(esAnonimo && !esMuestraGratuis(especie.slug)) || bloqueo(especie.dbKey) !== null}
                  etiquetaBloqueo={esAnonimo ? "Con cuenta" : bloqueo(especie.dbKey) === "dificultad" ? "Desde Intermedio" : "Plan mayor"}
                  sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw"
                />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {sponsorships.length > 0 ? (
        <div className="flex flex-col gap-3">
          {sponsorships.map((sponsorship) => (
            <NativeAdSlot key={sponsorship.id} sponsorship={sponsorship} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
