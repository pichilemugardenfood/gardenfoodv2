import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ReproductorLeccion } from "@/components/aprende/ReproductorLeccion";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { leerIndice, leerLeccion, leerProgreso } from "@/lib/aprende/lectura";
import { UpsellCard } from "@/components/cosechas/UpsellCard";
import { idDeSlug, indiceAbierto, leccionAbierta, leccionesEnOrden, siguienteLeccion } from "@/lib/aprende/logica";
import { leerAcceso } from "@/lib/planes/lectura";
import type { Leccion } from "@/lib/aprende/tipos";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ leccion: string }> };

const CODIGO = /^[A-Z]{1,2}\d{1,2}\.\d{1,2}$/;

async function cargar(slug: string): Promise<Leccion | null | "error"> {
  const id = idDeSlug(slug);
  if (!CODIGO.test(id)) return null;
  try {
    return await leerLeccion(id);
  } catch (e) {
    console.error("[aprende]", e instanceof Error ? e.message : e);
    return "error";
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const leccion = await cargar((await params).leccion);
  return { title: leccion && leccion !== "error" ? `${leccion.titulo} · Yema` : "Yema: lecciones" };
}

/** Una lección de Yema. Ocupa toda la pantalla, sin la navegación de la app. */
export default async function LeccionPage({ params }: Props) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [leccion, indiceEntero, progreso, acceso] = await Promise.all([
    cargar((await params).leccion),
    leerIndice(),
    leerProgreso(user.id),
    leerAcceso(supabase),
  ]);
  if (!leccion) notFound();
  if (leccion === "error") {
    return (
      <div className="flex flex-col items-start gap-4">
        <PageHeader titulo="No pudimos abrir la lección" descripcion="Revisa tu conexión y vuelve a intentar en unos minutos." />
        <Button variant="outline" render={<Link href="/aprende" />}>
          Volver a Yema
        </Button>
      </div>
    );
  }

  // Lección de un módulo que el plan no abre: no se entrega el contenido.
  if (!leccionAbierta(indiceEntero, leccion.id, acceso.yemaCompleto)) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader titulo={leccion.titulo} descripcion="Esta lección es parte de Yema completo." />
        <UpsellCard titulo="Yema completo" descripcion="Los 3 niveles y todas sus lecciones se abren con el plan Full." plan="full" origen="yema" />
        <Button variant="outline" className="self-start" render={<Link href="/aprende" />}>
          Volver a Yema
        </Button>
      </div>
    );
  }
  const indice = indiceAbierto(indiceEntero, acceso.yemaCompleto);

  const aqui = leccionesEnOrden(indice).find((u) => u.leccion.id === leccion.id);
  // La que sigue una vez terminada esta: la próxima sin hacer en el plan.
  const despues = siguienteLeccion(indice, { ...progreso, [leccion.id]: { aciertos: 0, semillas: 0, cuando: "" } }, leccion.id);

  return (
    <ReproductorLeccion
      key={leccion.id}
      leccion={leccion}
      volver={aqui ? `/aprende?nivel=${aqui.nivel.id}` : "/aprende"}
      siguiente={despues ? { id: despues.leccion.id, titulo: despues.leccion.titulo } : null}
    />
  );
}
