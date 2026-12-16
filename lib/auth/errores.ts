// Supabase responde en inglés y con códigos estables (error.code). Se mira el
// código primero y el texto solo como respaldo para versiones viejas.

type ErrorAuth = { code?: string; message?: string; status?: number } | null | undefined;

export function esLimiteEnvios(e: ErrorAuth): boolean {
  if (!e) return false;
  if (e.code === "over_email_send_rate_limit" || e.code === "over_request_rate_limit") return true;
  if (e.status === 429) return true;
  const m = (e.message ?? "").toLowerCase();
  return m.includes("rate limit") || m.includes("security purposes");
}

export function mensajeRegistro(e: ErrorAuth): string {
  if (esLimiteEnvios(e)) {
    return "No pudimos enviar el correo de confirmación: se juntaron muchos registros en poco rato. Espera unos minutos y vuelve a intentarlo. Si ya tienes cuenta, inicia sesión.";
  }
  const code = e?.code ?? "";
  const m = (e?.message ?? "").toLowerCase();
  if (code === "weak_password" || m.includes("password")) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }
  if (code === "email_address_invalid" || (m.includes("email") && m.includes("invalid"))) {
    return "No podemos enviar correos a esa dirección. Revisa la escritura o usa otro correo.";
  }
  if (code === "user_already_exists" || code === "email_exists" || m.includes("already registered")) {
    return "Ese correo ya tiene una cuenta. Inicia sesión o recupera tu contraseña.";
  }
  return "No se pudo completar el registro. Intenta de nuevo.";
}

export function mensajeReenvio(e: ErrorAuth): string {
  if (esLimiteEnvios(e)) {
    return "Ya enviamos varios correos hace poco. Espera unos minutos antes de pedir otro y revisa spam o promociones.";
  }
  if (e?.code === "email_address_invalid") {
    return "No podemos enviar correos a esa dirección. Escríbenos o regístrate con otro correo.";
  }
  return "No pudimos reenviarlo ahora. Espera unos minutos y vuelve a intentarlo.";
}

/** Segundos de espera tras un envío, para no gastar el cupo con clics repetidos. */
export const ESPERA_REENVIO_S = 60;
