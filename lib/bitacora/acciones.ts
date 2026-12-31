"use server";

import { z } from "zod";

import { sugerenciasDelMes } from "@/lib/calendario/sugerencias";
import { hoyLocal } from "@/lib/climate/alertas";
import { createClient } from "@/lib/supabase/server";
import { anotarSugerenciasVistas } from "./vistas";

const ENTRADA = z.object({ anio: z.number().int().min(2024).max(2100), mes: z.number().int().min(1).max(12) });

/**
 * Deja constancia de las sugerencias que la agenda le mostró a la persona en
 * un mes. Es el dato que permite decir, después, cuáles vio y no agendó.
 *
 * Solo vale para el mes en curso (hora de Chile): hojear otro mes no cuenta
 * como haber recibido esas sugerencias. Se vuelven a calcular aquí, sin
 * confiar en lo que mande el navegador, y si ya estaban anotadas se conserva
 * la primera vez.
 */
export async function registrarSugerenciasVistas(input: { anio: number; mes: number }): Promise<{ ok: boolean }> {
  const parsed = ENTRADA.safeParse(input);
  if (!parsed.success) return { ok: false };
  if (`${parsed.data.anio}-${String(parsed.data.mes).padStart(2, "0")}` !== hoyLocal().slice(0, 7)) return { ok: false };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const sugerencias = await sugerenciasDelMes(user.id, parsed.data.mes);
  return { ok: await anotarSugerenciasVistas(supabase, user.id, hoyLocal(), sugerencias) };
}
