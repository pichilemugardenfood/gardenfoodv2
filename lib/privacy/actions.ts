"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cancelarSuscripciones } from "./cancelar-suscripciones";

export type ResultadoSupresion = { ok: true } | { ok: false; error: string };

const NO_BORRADA =
  "No pudimos terminar de eliminar tu cuenta. Vuelve a intentar; si tenías una suscripción, ya quedó cancelada.";

export async function eliminarMiCuenta(
  confirmacion: string,
): Promise<ResultadoSupresion> {
  if (confirmacion !== "ELIMINAR") {
    return { ok: false, error: "Confirma escribiendo ELIMINAR." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, error: "No autenticado." };
  }
  const uid = user.id;

  const admin = createAdminClient();

  // Primero los cobros: sin cuenta no habría desde dónde cancelarlos.
  try {
    await cancelarSuscripciones(admin, uid);
  } catch (err) {
    console.error("[privacidad] cancelar suscripción antes de borrar", err);
    return {
      ok: false,
      error: "No pudimos cancelar tu suscripción en Mercado Pago, así que no borramos nada. Vuelve a intentar en unos minutos.",
    };
  }

  // Telemetría de la cuenta y la anónima de sus dispositivos: no cae en cascada.
  const { error: rastroError } = await admin.rpc("gf_borrar_rastro", { p_user: uid });
  if (rastroError) {
    console.error("[privacidad] borrar rastro", rastroError.message);
    return { ok: false, error: NO_BORRADA };
  }

  // Todo lo demás cuelga de auth.users con on delete cascade: se borra junto o no se borra.
  const { error: deleteError } = await admin.auth.admin.deleteUser(uid);
  if (deleteError) {
    console.error("[privacidad] borrar usuario", deleteError.message);
    return { ok: false, error: NO_BORRADA };
  }
  return { ok: true };
}
