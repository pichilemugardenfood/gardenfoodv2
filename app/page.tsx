import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { TelemetryProvider } from "@/components/analytics/TelemetryProvider";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { TopBar } from "@/components/layout/top-bar";
import { BottomNav } from "@/components/layout/BottomNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ZoneWidget } from "@/components/landing/zone-widget";
import { MapaChile } from "@/components/landing/mapa-chile";
import { TiraMeses } from "@/components/marca/TiraMeses";
import { SobreEspecie } from "@/components/marca/SobreEspecie";
import { CATALOGO, numeroDe } from "@/lib/landing/catalogo";
import { ESPECIES, esMuestraGratuis } from "@/lib/agronomy";
import { tiraDeEspecie } from "@/lib/landing/tira";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

export default async function Home() {
  await asegurarBaseAgro();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isAuthenticated = !!user;

  const mesActual = new Date().getMonth();
  const durazno = ESPECIES.find((e) => e.slug === "duraznero") ?? ESPECIES[0];
  const tiraDurazno = tiraDeEspecie(durazno.dbKey);
  const rail = CATALOGO.slice(0, 12);

  return (
    <TelemetryProvider>
      <div className="flex min-h-full flex-col bg-background">
        <TopBar />

        <main className="flex-1">
          {/* ── Primer viewport: la pregunta + la respuesta en vivo + el sobre ── */}
          <section className="mx-auto grid w-full max-w-7xl gap-12 px-4 pt-8 pb-16 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-14 lg:px-10 lg:pt-16 lg:pb-24">
            <div className="flex min-w-0 flex-col gap-7">
              <h1 className="display text-[3.4rem] sm:text-[5.25rem] lg:text-[6rem]">
                Qué hacer esta semana en tu huerto
              </h1>
              <p className="max-w-[46ch] text-[17px] leading-relaxed text-foreground/75 sm:text-[19px]">
                Poda, riego y fertilización para tus frutales, calculados para tu comuna, tu suelo y tus heladas.
              </p>

              <ZoneWidget isAuthenticated={isAuthenticated} />

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                <Button size="lg" variant="ink" render={<Link href={isAuthenticated ? "/huerto" : "/registro"} />}>
                  {isAuthenticated ? "Ir a mi huerto" : "Crear mi huerto gratis"}
                  <ArrowRight data-icon="inline-end" />
                </Button>
                {!isAuthenticated ? (
                  <p className="text-[13px] text-muted-foreground">
                    Gratis con 3 cultivos · Sin tarjeta · Desde $9.990/mes si necesitas más
                  </p>
                ) : null}
              </div>
            </div>

            {/* El sobre del duraznero: foto al frente, calendario al reverso */}
            <article className="flex min-w-0 flex-col gap-0 lg:pt-2" aria-label="Ejemplo: sobre del duraznero">
              <Link
                href={`/especies/${durazno.slug}`}
                className="group relative block aspect-[5/4] overflow-hidden rounded-t-[2rem] bg-stage outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:aspect-[4/3.4]"
              >
                {durazno.imagen ? (
                  <Image
                    src={durazno.imagen}
                    alt={`${durazno.nombre}, fruta entera con hoja`}
                    fill
                    loading="eager"
                    sizes="(min-width: 1024px) 40vw, 92vw"
                    className="object-contain p-[10%] mix-blend-multiply dark:mix-blend-normal transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                ) : null}
                <span className="display absolute top-5 left-6 text-4xl tabular-nums">{String(numeroDe(durazno.slug)).padStart(2, "0")}</span>
                <span className="absolute top-5 right-5 rounded-full bg-background px-3 py-1.5 text-[12px] font-semibold">
                  Muestra gratis
                </span>
              </Link>
              <div className="rounded-b-[2rem] border border-t-0 border-border bg-background px-5 pt-5 pb-6 sm:px-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="font-heading text-2xl font-bold tracking-tight">{durazno.nombre}</h2>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-muted-foreground">
                      {durazno.grupo} · {durazno.dificultad}
                      <span className="inline-flex h-6 items-center rounded-full border border-input px-2.5 text-[12px] font-semibold text-foreground">
                        Zona central
                      </span>
                    </p>
                  </div>
                  <Link href={`/especies/${durazno.slug}`} className="inline-flex shrink-0 items-center gap-1 pt-1 text-[14px] font-semibold text-primary hover:underline">
                    Ficha
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
                <TiraMeses className="mt-5" meses={tiraDurazno.meses} mesActual={mesActual} />
                <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4 text-[13px]">
                  {[
                    ["Poda", tiraDurazno.poda],
                    ["Flor", tiraDurazno.flor],
                    ["Cosecha", tiraDurazno.cosecha],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="font-semibold">{v ?? "—"}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          </section>

          {/* ── Catálogo: la alineación de sobres ── */}
          <section className="border-t border-border py-16 sm:py-24" aria-labelledby="catalogo">
            <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-6 px-4 sm:px-6 lg:px-10">
              <h2 id="catalogo" className="display max-w-[14ch] text-[2.75rem] sm:text-6xl lg:text-7xl">
                {ESPECIES.length} frutales, cada uno con su sobre
              </h2>
              <Button variant="outline" className="hidden shrink-0 sm:inline-flex" render={<Link href="/explorar" />}>
                Ver las {ESPECIES.length}
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
            <ul className="relative mx-auto mt-10 flex w-full max-w-7xl snap-x snap-mandatory gap-3 overflow-x-auto scrollbar-none px-4 pb-2 sm:gap-4 sm:px-6 lg:px-10">
              {rail.map((e) => (
                <li key={e.slug} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[calc((100%-3rem)/4.3)]">
                  <SobreEspecie
                    especie={e}
                    mesActual={mesActual}
                    bloqueada={!isAuthenticated && !esMuestraGratuis(e.slug)}
                    sizes="(min-width: 1024px) 23vw, (min-width: 640px) 30vw, 44vw"
                  />
                </li>
              ))}
            </ul>
            <div className="mt-8 px-4 sm:hidden">
              <Button variant="outline" className="w-full" render={<Link href="/explorar" />}>
                Ver las {ESPECIES.length} especies
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          </section>

          {/* ── Chile por bandas ── */}
          <section className="border-t border-border bg-stage" aria-labelledby="bandas">
            <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
              <h2 id="bandas" className="display max-w-[14ch] text-[2.75rem] sm:text-6xl lg:text-7xl">¿Qué se da fácil en tu zona?</h2>
              <div className="mt-10">
                <MapaChile />
              </div>
            </div>
          </section>

          {/* ── Cierre ── */}
          {!isAuthenticated ? (
            <section className="bg-ink text-ink-foreground">
              <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:px-10">
                <div>
                  <h2 className="display max-w-[12ch] text-[3rem] sm:text-7xl lg:text-[5.5rem]">Tu huerto, semana a semana.</h2>
                  <p className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-ink-foreground/70 sm:text-[19px]">
                    Crea tu huerto en dos minutos, elige tus árboles y recibe cada semana lo que toca hacer en tu comuna.
                  </p>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Button size="lg" render={<Link href="/registro" />}>
                      Crear mi huerto gratis
                      <ArrowRight data-icon="inline-end" />
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-ink-foreground/30 bg-transparent text-ink-foreground hover:border-ink-foreground hover:text-ink-foreground dark:bg-transparent"
                      render={<Link href="/pricing" />}
                    >
                      Ver planes
                    </Button>
                  </div>
                </div>
                <ul className="flex flex-col divide-y divide-ink-foreground/15 border-y border-ink-foreground/15">
                  {[
                    "Calendario semanal por especie y comuna",
                    "Avisos de helada, sequía y lluvia con pronóstico real",
                    "Cálculo de riego y fertilización",
                    "Registro de cosechas y tareas",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3 py-3.5 text-[15px]">
                      <Check className="size-4 shrink-0 text-primary" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}
        </main>

        <SiteFooter className={isAuthenticated ? "pb-24 lg:pb-0" : undefined} />
        {isAuthenticated ? <BottomNav /> : null}
      </div>
    </TelemetryProvider>
  );
}
