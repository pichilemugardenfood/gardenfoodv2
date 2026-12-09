"use server";

import { revalidatePath } from "next/cache";
import { buscarComuna } from "@/lib/agronomy";
import { createClient } from "@/lib/supabase/server";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

export async function actualizarUbicacion(comuna: string) {
  await asegurarBaseAgro();
  const match = buscarComuna(comuna);
  if (!match) {
    return { error: "No encontramos tu comuna en el catálogo. Revisa la escritura." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { data: actualizadas, error } = await supabase
    .from("perfiles")
    // Región y zona no se guardan: se deducen de la comuna (ubicacionDeComuna).
    .update({ comuna: match.comuna })
    .eq("id", user.id)
    .select("id");

  if (error) return { error: "No se pudo actualizar tu ubicación." };

  // Hay cuentas sin fila en perfiles (registradas sin comuna o que nunca
  // pasaron por /auth/confirm). El update no toca ninguna fila y no da error:
  // sin esto la app decía «actualizada» sin guardar nada.
  if (!actualizadas?.length) {
    if (!user.email) return { error: "No se pudo actualizar tu ubicación." };
    const nombre = (user.user_metadata as { nombre?: unknown } | null)?.nombre;
    const { error: errorAlta } = await supabase.from("perfiles").insert({
      id: user.id,
      email: user.email,
      nombre: typeof nombre === "string" ? nombre : "",
      comuna: match.comuna,
    });
    if (errorAlta) return { error: "No se pudo actualizar tu ubicación." };
  }

  revalidatePath("/huerto");
  revalidatePath("/perfil");
  return { ok: true as const, region: match.region, comuna: match.comuna };
}

const SUELOS = ["G", "MG", "M", "F"] as const;
const ORIGENES_SUELO = ["quiz", "manual"] as const;

export async function actualizarSuelo(tipoSuelo: string, origen: string) {
  if (!(SUELOS as readonly string[]).includes(tipoSuelo)) {
    return { error: "Tipo de suelo inválido. Elige entre las 4 opciones del test de la cinta." };
  }
  if (!(ORIGENES_SUELO as readonly string[]).includes(origen)) {
    return { error: "Origen inválido." };
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { data: actualizadas, error } = await supabase
    .from("perfiles")
    .update({
      tipo_suelo: tipoSuelo,
      suelo_origen: origen,
      suelo_at: new Date().toISOString(),
    })
    .eq("id", user.id)
    .select("id");

  if (error) return { error: "No se pudo guardar tu tipo de suelo." };
  // Sin perfil no hay dónde guardarlo, y el perfil necesita la comuna.
  if (!actualizadas?.length) return { error: "Primero elige tu comuna en Perfil." };

  revalidatePath("/huerto");
  revalidatePath("/perfil");
  return { ok: true as const };
}
