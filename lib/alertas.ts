import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Alertas por correo. Cada falla se anota en gf_alertas y se avisa cuando llega
 * al umbral, a lo más una vez por hora y por tipo. El correo dice qué pasó y
 * dónde, nunca de quién: va a casillas fuera de la base.
 */
const TIPOS = {
  pagos: {
    umbral: 1,
    ventanaMin: 60,
    asunto: "Falla en los pagos",
    queHacer: "Revisa en Mercado Pago si hay cobros recientes y en la app si esas personas tienen su plan.",
  },
  firma: {
    umbral: 5,
    ventanaMin: 60,
    asunto: "Avisos de pago rechazados por firma inválida",
    queHacer: "Si hay cobros reales sin su plan, la clave del webhook no coincide con la de Mercado Pago. Si no, alguien está probando la dirección.",
  },
  datos: {
    umbral: 1,
    ventanaMin: 60,
    asunto: "Una persona no pudo descargar sus datos o eliminar su cuenta",
    queHacer: "Es un derecho con plazo legal. Busca la falla en los registros de Vercel.",
  },
  errores: {
    umbral: 3,
    ventanaMin: 15,
    asunto: "Errores repetidos en la app",
    queHacer: "Abre el sitio para ver si funciona y busca la falla en los registros de Vercel.",
  },
  admin: {
    umbral: 3,
    ventanaMin: 15,
    asunto: "Intentos repetidos de entrar a la administración",
    queHacer: "La app los rechazó. Si no fue nadie del equipo, revisa los registros de Vercel y qué cuentas tienen el plan admin.",
  },
} as const;
export type TipoAlerta = keyof typeof TIPOS;

const HORA_MS = 60 * 60 * 1000;
/** Último aviso por tipo en esta instancia. Solo se usa si la base no responde. */
const avisadoSinBase = new Map<TipoAlerta, number>();

async function enviar(tipo: TipoAlerta, detalle: string, resumen: string): Promise<boolean> {
  const clave = process.env.RESEND_API_KEY;
  const para = (process.env.ALERTAS_CORREOS ?? "").split(",").map((c) => c.trim()).filter(Boolean);
  if (!clave || para.length === 0) {
    console.warn("[alertas] sin RESEND_API_KEY o ALERTAS_CORREOS: no se envía", tipo);
    return false;
  }
  const { asunto, queHacer } = TIPOS[tipo];
  const hora = new Date().toLocaleString("es-CL", { timeZone: "America/Santiago", dateStyle: "long", timeStyle: "short" });
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.ALERTAS_REMITENTE ?? "AgroFrutal <alertas@agrofrutal.cl>",
      to: para,
      subject: `[AgroFrutal] ${asunto}`,
      text: [`${asunto}.`, `Dónde: ${detalle}`, `Cuándo: ${hora}`, resumen, "", `Qué hacer: ${queHacer}`, "", "Si sigue fallando, el próximo aviso llega en una hora."].join("\n"),
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) console.error("[alertas] Resend respondió", res.status);
  return res.ok;
}

/** Anota una falla y avisa si corresponde. Nunca lanza: una alerta no puede romper lo que vigila. */
export async function avisar(tipo: TipoAlerta, detalle: string): Promise<void> {
  // En desarrollo y en los previews las fallas son parte del trabajo.
  if (process.env.VERCEL_ENV !== "production") return;
  const { umbral, ventanaMin } = TIPOS[tipo];
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .rpc("gf_anotar_alerta", { p_tipo: tipo, p_detalle: detalle, p_umbral: umbral, p_ventana: `${ventanaMin} minutes` })
      .abortSignal(AbortSignal.timeout(5000));
    if (error) throw new Error(error.message);
    const alerta = data[0];
    if (!alerta) return;
    const resumen = alerta.total > 1 ? `Van ${alerta.total} en los últimos ${ventanaMin} minutos.` : "Es la primera en la última hora.";
    const enviada = await enviar(tipo, detalle, resumen).catch(() => false);
    // Si el correo no salió, la próxima falla vuelve a intentarlo.
    if (!enviada) await admin.from("gf_alertas").update({ avisada_at: null }).eq("id", alerta.alerta_id);
  } catch (err) {
    console.error("[alertas] sin base para contar", err instanceof Error ? err.message : err);
    if (Date.now() - (avisadoSinBase.get(tipo) ?? 0) < HORA_MS) return;
    avisadoSinBase.set(tipo, Date.now());
    const enviada = await enviar(tipo, detalle, "Además, la base de datos no respondió.").catch(() => false);
    if (!enviada) avisadoSinBase.delete(tipo);
  }
}

/** 403 para las rutas de administración, dejando constancia del intento. */
export async function rechazarAdmin(ruta: string): Promise<NextResponse> {
  await avisar("admin", ruta);
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
