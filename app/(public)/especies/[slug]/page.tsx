import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FichaEspecieView } from "@/components/especies/FichaEspecieView";
import { ResumenEspecie } from "@/components/especies/ResumenEspecie";
import { resumenEspecie } from "@/lib/agronomy/resumenEspecie";
import { esMuestraGratuis, getEspeciePorSlug, getFicha } from "@/lib/agronomy";
import { getComunas, getZonas } from "@/lib/agronomy/catalogos";
import { createClient } from "@/lib/supabase/server";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";
import { fotoParaRedes } from "@/lib/landing/catalogo";
import { SITE_URL, metadatosPagina } from "@/lib/sitio";
import { leerCupoEspecies } from "@/lib/planes/lectura";
import { bloqueoDeEspecie } from "@/lib/planes/logica";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await asegurarBaseAgro();
  const { slug } = await params;
  const especie = getEspeciePorSlug(slug);
  // Sin especie no hay metadatos propios: la página responde 404 más abajo.
  if (!especie) return {};
  const nombre = especie.nombre.toLowerCase();
  return metadatosPagina({
    titulo: `${especie.nombre}: cuándo podar, regar y fertilizar`,
    descripcion: `${especie.descripcion} Calendario de poda, riego, fertilización y cosecha del ${nombre} según tu comuna.`,
    ruta: `/especies/${especie.slug}`,
    imagen: fotoParaRedes(especie.imagen),
  });
}

export default async function EspeciePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await asegurarBaseAgro();
  const { slug } = await params;
  const especie = getEspeciePorSlug(slug);
  if (!especie) notFound();

  const ficha = getFicha(especie.dbKey);
  if (!ficha) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Con sesión, la ficha se cierra si quedó fuera de su cupo de especies.
  const cupo = user ? await leerCupoEspecies(supabase) : null;
  const bloqueo = cupo ? bloqueoDeEspecie(especie.dbKey, cupo) : null;
  const locked = (!user && !esMuestraGratuis(slug)) || bloqueo !== null;

  // El catálogo lo carga el servidor y viaja por props: son 346 filas con
  // lectura pública, y bajarlas desde el navegador en cada ficha sería un
  // roundtrip que el servidor ya tenía. La ficha necesita la zona de riego de
  // la comuna del visitante, que antes salía de un `if` sobre el número de zona.
  //
  // Las zonas van por props por lo mismo, y son solo 20 filas. Antes eran un
  // `Record` a nivel de módulo y las tabs «Fenología» e «Info» lo leían sin
  // pedir nada.
  const [comunas, zonas] = await Promise.all([getComunas(), getZonas()]);

  // Migas de pan para los buscadores: Inicio › Especies › la especie.
  const migas = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Especies", item: `${SITE_URL}/explorar` },
      { "@type": "ListItem", position: 3, name: especie.nombre, item: `${SITE_URL}/especies/${especie.slug}` },
    ],
  };

  // Sin sesión se suma el resumen público: es lo que leen los buscadores.
  // Con sesión la persona ya tiene la ficha completa en las pestañas.
  const preguntas = user ? [] : resumenEspecie(especie.nombre, ficha);
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: preguntas.map((p) => ({
      "@type": "Question",
      name: p.pregunta,
      acceptedAnswer: { "@type": "Answer", text: p.respuesta },
    })),
  };
  const enJson = (dato: unknown) => ({ __html: JSON.stringify(dato).replace(/</g, "\\u003c") });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={enJson(migas)} />
      {preguntas.length ? <script type="application/ld+json" dangerouslySetInnerHTML={enJson(faq)} /> : null}
      <FichaEspecieView
        enPagina
        especie={especie}
        ficha={ficha}
        locked={locked}
        bloqueoPorPlan={bloqueo && cupo ? { motivo: bloqueo, limite: cupo.limite } : null}
        comunas={comunas}
        zonas={zonas}
      />
      <ResumenEspecie nombre={especie.nombre} slug={especie.slug} preguntas={preguntas} bloqueada={locked} />
    </>
  );
}
