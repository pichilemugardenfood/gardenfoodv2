import type { createAdminClient } from "@/lib/supabase/admin";

type Admin = ReturnType<typeof createAdminClient>;

export interface EleccionGuardada {
  user_id: string | null;
  device_id: string;
  legitimate_interest_opposed: boolean | null;
  consent_precise_geo: boolean | null;
  consent_timestamp: string;
}

/** La elección más reciente manda sobre las anteriores. */
export function masReciente<T extends { consent_timestamp: string }>(filas: T[]): T | null {
  return filas.reduce<T | null>((a, b) => (!a || Date.parse(b.consent_timestamp) > Date.parse(a.consent_timestamp) ? b : a), null);
}

/**
 * ¿Se opuso la persona a la analítica en este dispositivo? Cuenta la última
 * elección hecha en el dispositivo y, con sesión, también la última hecha por
 * la cuenta en cualquier otro: la oposición es de la persona, no del equipo.
 */
export function hayOposicion(filas: EleccionGuardada[], deviceId: string, userId: string | null): boolean {
  const delDispositivo = masReciente(filas.filter((f) => f.device_id === deviceId));
  const deLaCuenta = userId ? masReciente(filas.filter((f) => f.user_id === userId)) : null;
  return !!delDispositivo?.legitimate_interest_opposed || !!deLaCuenta?.legitimate_interest_opposed;
}

/** GPS solo con permiso de esta misma identidad (cuenta o anónimo) en este dispositivo. */
export function permiteGps(filas: EleccionGuardada[], deviceId: string, userId: string | null): boolean {
  return filas.some((f) => f.device_id === deviceId && f.user_id === userId && f.consent_precise_geo === true);
}

/** Elecciones vigentes que aplican a estos dispositivos y a esta cuenta. Lanza si no se pueden leer. */
export async function leerElecciones(admin: Admin, deviceIds: string[], userId: string | null): Promise<EleccionGuardada[]> {
  const vigentes = () =>
    admin
      .from("gf_user_consents")
      .select("user_id, device_id, legitimate_interest_opposed, consent_precise_geo, consent_timestamp")
      .gt("expires_at", new Date().toISOString());
  const respuestas = await Promise.all(
    userId
      ? [vigentes().eq("user_id", userId), vigentes().in("device_id", deviceIds).is("user_id", null)]
      : [vigentes().in("device_id", deviceIds)],
  );
  return respuestas.flatMap(({ data, error }) => {
    if (error) throw new Error(error.message);
    return data ?? [];
  });
}

/** Cuentas con un bloqueo temporal pedido o aceptado y sin levantar. Lanza si no se pueden leer. */
export async function cuentasBloqueadas(admin: Admin, userId?: string): Promise<Set<string>> {
  const consulta = admin
    .from("gf_solicitudes_datos")
    .select("user_id")
    .eq("tipo", "bloqueo")
    .neq("estado", "rechazada")
    .is("levantado_at", null)
    .not("user_id", "is", null);
  const { data, error } = await (userId ? consulta.eq("user_id", userId) : consulta);
  if (error) throw new Error(error.message);
  return new Set((data ?? []).flatMap((f) => (f.user_id ? [f.user_id] : [])));
}
