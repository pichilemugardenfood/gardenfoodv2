import Link from "next/link";

import { claseBajadaPagina, claseTituloPagina } from "@/components/layout/PageHeader";
import { LineaVidaArbol } from "@/components/fenologia/LineaVidaArbol";
import { QuizFenologia } from "@/components/fenologia/QuizFenologia";
import { ESPECIES, getEspeciePorDbKey, getFenologia, resolverZonaDeComuna } from "@/lib/agronomy";
import { getZonaDeComuna } from "@/lib/agronomy/catalogos";
import { construirLineaVida, esSiempreverde } from "@/lib/agronomy/lineaVida";
import { getArboles, getCultivos, getPerfil } from "@/lib/huerto/data";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

export const metadata = { title: "Fenología y quiz" };

/**
 * Academy · Fenología y quiz: la línea de vida de las especies del usuario en
 * su zona, y un quiz para aprender a reconocer cada etapa. Si todavía no tiene
 * árboles, puede elegir entre todas las especies.
 */
export default async function FenologiaPage({
  searchParams,
}: {
  searchParams: Promise<{ especie?: string }>;
}) {
  await asegurarBaseAgro();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [params, perfil, cultivos, arboles] = await Promise.all([
    searchParams,
    getPerfil(user.id),
    getCultivos(user.id),
    getArboles(user.id),
  ]);

  const { zonaId, esDefault } = resolverZonaDeComuna(perfil?.comuna);
  const zona = await getZonaDeComuna(perfil?.comuna);

  // Especies del usuario (cultivos y árboles), sin repetir y con fenología en
  // su zona. Sin ninguna, el catálogo completo.
  const propias = [...new Set([...cultivos.map((c) => c.especie), ...arboles.map((a) => a.especie)])]
    .map((k) => getEspeciePorDbKey(k))
    .filter((e): e is NonNullable<typeof e> => !!e);
  const conDatos = (lista: typeof ESPECIES) => lista.filter((e) => getFenologia(e.dbKey, zonaId));
  const delUsuario = conDatos(propias);
  const opciones = delUsuario.length > 0 ? delUsuario : conDatos(ESPECIES);

  const especie = opciones.find((e) => e.dbKey === params.especie) ?? opciones[0] ?? null;
  const entrada = especie ? getFenologia(especie.dbKey, zonaId) : null;
  const linea = especie && entrada
    ? construirLineaVida(entrada, { siempreverde: esSiempreverde(especie.grupo) })
    : null;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1.5">
        <h1 className={claseTituloPagina}>Fenología y quiz</h1>
        <p className={claseBajadaPagina}>
          Las etapas de tu árbol en orden, con dónde está hoy según tu comuna. Toca una etapa para ver cómo
          reconocerla y qué hacer, y pon a prueba lo aprendido abajo.
        </p>
        {esDefault ? (
          <p className="text-sm">
            Sin comuna en tu perfil: mostramos la zona central.{" "}
            <Link href="/perfil" className="font-medium text-primary underline underline-offset-4">
              Configura tu comuna
            </Link>
          </p>
        ) : null}
      </header>

      {opciones.length > 1 ? (
        <nav aria-label="Especie" className="-mx-4 flex gap-2 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0">
          {opciones.map((e) => {
            const activa = e.dbKey === especie?.dbKey;
            return (
              <Link
                key={e.dbKey}
                href={`/fenologia?especie=${encodeURIComponent(e.dbKey)}`}
                scroll={false}
                aria-current={activa ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-[14px] font-medium transition-colors",
                  activa ? "border-primary bg-primary text-primary-foreground" : "border-input hover:border-foreground",
                )}
              >
                {e.nombre}
              </Link>
            );
          })}
        </nav>
      ) : null}
      {delUsuario.length === 0 ? (
        <p className="-mt-2 text-xs text-muted-foreground">
          Aún no tienes árboles en tu huerto: elige cualquier especie del catálogo.
        </p>
      ) : null}

      {especie && linea ? (
        <>
          {/* `key`: al cambiar de especie la etapa elegida vuelve a la de hoy. */}
          <LineaVidaArbol key={especie.dbKey} linea={linea} especieNombre={especie.nombre} especieSlug={especie.slug} zonaNombre={zona?.nombre ?? null} />
          <section className="flex flex-col gap-4 rounded-3xl border bg-card p-4 sm:p-6" aria-labelledby="quiz-titulo">
            <div>
              <h2 id="quiz-titulo" className="font-heading text-xl font-bold tracking-tight">
                Quiz: reconoce la etapa
              </h2>
              <p className="text-sm text-muted-foreground">{especie.nombre} · 5 preguntas</p>
            </div>
            <QuizFenologia key={especie.dbKey} etapas={linea.etapas} especieNombre={especie.nombre} />
          </section>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">No hay datos de fenología para tu zona todavía.</p>
      )}
    </div>
  );
}
