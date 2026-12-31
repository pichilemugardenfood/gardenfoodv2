import { NextResponse } from "next/server";
import { z } from "zod";

import { getEspeciePorDbKey } from "@/lib/agronomy";
import { comunaDeUbicacion, evaluarEspecieEnZona } from "@/lib/agronomy/aptitud";
import { asegurarBaseAgro, asegurarComuna } from "@/lib/agronomy/base-servidor";
import { getComunas, getZonaPorId } from "@/lib/agronomy/catalogos";
import { indicePorComuna, normalizar } from "@/lib/agronomy/catalogo";
import { nombreOficialComuna } from "@/lib/agronomy/comunas";
import { hoyEnChile } from "@/lib/agronomy/lineaVida";
import { centroDeHuerto } from "@/lib/huerto/aptitud-servidor";
import { getPerfil } from "@/lib/huerto/data";
import { armarFicha } from "@/lib/movil/ficha";
import { bloqueoDeEspecie } from "@/lib/planes/logica";
import { cupoDeEspecies, leerAcceso, leerEspeciesElegidas } from "@/lib/planes/lectura";
import type { SueloId, ZonaRiegoId } from "@/lib/riego";
import { getRiegoBase } from "@/lib/riego/actions";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * La ficha de una especie, evaluada donde está el árbol (`huerto`) o en la
 * comuna del perfil. Como en el mapa de la web, la de un árbol propio siempre
 * está abierta; las demás, según el plan.
 */
export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const parametros = new URL(request.url).searchParams;
  const pedido = parametros.get("huerto");
  const huerto = pedido === null ? null : z.uuid().safeParse(pedido);
  if (huerto && !huerto.success) return NextResponse.json({ error: "Huerto inválido" }, { status: 400 });

  await asegurarBaseAgro();
  const especie = getEspeciePorDbKey(parametros.get("especie") ?? "")?.dbKey;
  if (!especie) return NextResponse.json({ error: "No conocemos esa especie" }, { status: 404 });

  const [perfil, centro, acceso, elegidas, comunas, base, plantados] = await Promise.all([
    getPerfil(user.id),
    huerto ? centroDeHuerto(supabase, user.id, huerto.data) : null,
    leerAcceso(supabase),
    leerEspeciesElegidas(supabase, user.id),
    getComunas(),
    getRiegoBase(especie),
    supabase.from("gf_arboles").select("id").eq("user_id", user.id).eq("especie", especie).limit(1),
  ]);
  const { comuna } = comunaDeUbicacion(centro, perfil?.comuna);
  await asegurarComuna(comuna);
  const aptitud = evaluarEspecieEnZona(especie, comuna);
  const zona = aptitud.esDefault ? null : await getZonaPorId(aptitud.zonaId);
  const deCatalogo = comuna ? indicePorComuna(comunas).get(normalizar(nombreOficialComuna(comuna))) : undefined;

  const ficha = armarFicha({
    especie,
    comuna,
    aptitud,
    region: zona?.region ?? null,
    zonaRiego: (deCatalogo?.zonaRiegoId as ZonaRiegoId | undefined) ?? "C1",
    suelo: (perfil?.tipoSuelo as SueloId | null | undefined) ?? null,
    base,
    cerrada: plantados.data?.length ? null : bloqueoDeEspecie(especie, cupoDeEspecies(acceso, elegidas)),
    mes: hoyEnChile().mes + 1,
  });
  if (!ficha) return NextResponse.json({ error: "No tenemos la ficha de esa especie" }, { status: 404 });
  return NextResponse.json(ficha, { headers: { "Cache-Control": "private, no-store" } });
}
