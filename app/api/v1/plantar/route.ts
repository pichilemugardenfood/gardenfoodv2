import { NextResponse } from "next/server";
import { z } from "zod";

import { comunaDeUbicacion } from "@/lib/agronomy/aptitud";
import { asegurarBaseAgro, asegurarComuna } from "@/lib/agronomy/base-servidor";
import { centroDeHuerto } from "@/lib/huerto/aptitud-servidor";
import { getHuertos, getPerfil } from "@/lib/huerto/data";
import type { PlantarMovil } from "@/lib/movil/contrato";
import { especiesParaPlantar } from "@/lib/movil/plantar";
import { cupoDeEspecies, leerAcceso, leerEspeciesElegidas } from "@/lib/planes/lectura";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Qué árboles puede plantar la persona y dónde. Es para mostrar bien las
 * opciones; quien decide al guardar es la base (GF002, GF005 y GF007).
 */
export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const pedido = new URL(request.url).searchParams.get("huerto");
  const huerto = pedido === null ? null : z.uuid().safeParse(pedido);
  if (huerto && !huerto.success) return NextResponse.json({ error: "Huerto inválido" }, { status: 400 });

  await asegurarBaseAgro();
  const [perfil, huertos, acceso, elegidas, centro] = await Promise.all([
    getPerfil(user.id),
    getHuertos(user.id),
    leerAcceso(supabase),
    leerEspeciesElegidas(supabase, user.id),
    huerto ? centroDeHuerto(supabase, user.id, huerto.data) : null,
  ]);
  const { comuna } = comunaDeUbicacion(centro, perfil?.comuna);
  const { clima } = await asegurarComuna(comuna);

  const cupo = cupoDeEspecies(acceso, elegidas);
  return NextResponse.json(
    {
      comuna,
      clima: clima && { horasFrio: clima.horasFrio, heladasAno: clima.heladasAno, minima: clima.tminTipica, maximaEnero: clima.tmaxEnero },
      huertos: huertos.map((h) => ({ id: h.id, nombre: h.nombre })),
      cupo: { limite: cupo.limite, elegidas: elegidas.length },
      especies: especiesParaPlantar(comuna, cupo),
    } satisfies PlantarMovil,
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
