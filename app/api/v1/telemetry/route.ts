import { NextResponse } from "next/server";
import { telemetryBatchSchema } from "@/lib/telemetry/schemas";
import { resolveIpGeo } from "@/lib/telemetry/ipgeo";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  cuentasBloqueadas,
  hayOposicion,
  leerElecciones,
  permiteGps,
  type EleccionGuardada,
} from "@/lib/privacy/oposicion";
import {
  extraerCookieDeviceId,
  resolverDeviceIdServidor,
} from "@/lib/telemetry/resolucion";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = telemetryBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid telemetry payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Escalera de identidad server-side: deviceId del evento → cookie gf_did →
  // generar nuevo (y devolverlo como Set-Cookie first-party para continuidad).
  // Solo interviene si algún evento del batch carece de deviceId.
  const faltaDeviceId = parsed.data.events.some((event) => !event.deviceId);
  const cookieDid = faltaDeviceId ? extraerCookieDeviceId(request.headers.get("cookie")) : null;
  const protocolo =
    request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
  const nuevoId = `did_${crypto.randomUUID()}`;
  const resolucion = faltaDeviceId
    ? resolverDeviceIdServidor({
        cookieDid,
        nuevoId,
        secure: protocolo === "https",
      })
    : { deviceId: "", setCookie: null };

  const userId = user?.id ?? null;
  const idDe = (event: { deviceId?: string | null }) => event.deviceId ?? resolucion.deviceId;

  // La oposición se respeta también aquí, no solo en el navegador. Si no se
  // puede comprobar, no se guarda nada: es preferible perder eventos.
  let elecciones: EleccionGuardada[];
  let bloqueada: boolean;
  try {
    const admin = createAdminClient();
    const ids = [...new Set(parsed.data.events.map(idDe))];
    const [filas, bloqueadas] = await Promise.all([
      leerElecciones(admin, ids, userId),
      userId ? cuentasBloqueadas(admin, userId) : new Set<string>(),
    ]);
    elecciones = filas;
    bloqueada = bloqueadas.size > 0;
  } catch (err) {
    console.error("[telemetry] no se pudo comprobar la oposición", err);
    return NextResponse.json({ error: "Consent lookup failed" }, { status: 503 });
  }
  const events = bloqueada
    ? []
    : parsed.data.events.filter((event) => !hayOposicion(elecciones, idDe(event), userId));
  if (events.length === 0) return NextResponse.json({ ok: true, ingested: 0 });

  const ipAddress =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const ipGeo =
    ipAddress && events.some((event) => !event.geo?.comuna && !event.geo?.region)
      ? await resolveIpGeo(ipAddress)
      : null;

  const rows = events.map((event) => {
    const id = idDe(event);
    const gps = permiteGps(elecciones, id, userId) ? event.geo : null;
    return {
      user_id: userId,
      session_id: event.sessionId,
      device_id: id,
      event_category: event.category,
      event_name: event.name,
      comuna: event.geo?.comuna ?? ipGeo?.comuna ?? null,
      region: event.geo?.region ?? ipGeo?.region ?? null,
      zona_agroclimatica: event.geo?.zonaAgroclimatica ?? null,
      gps_lat: gps?.gpsLat ?? null,
      gps_lng: gps?.gpsLng ?? null,
      gps_accuracy_meters: gps?.gpsAccuracyMeters ?? null,
      especie_id: event.especieId ?? null,
      dwell_time_ms: event.dwellTimeMs ?? null,
      scroll_depth_percent: event.scrollDepthPercent ?? null,
      ad_unit_id: event.adUnitId ?? null,
      ad_partner_id: event.adPartnerId ?? null,
      payload: event.payload ?? {},
      device_metadata: event.deviceMetadata ?? {},
      client_timestamp: event.clientTimestamp,
    };
  });

  const { error } = await supabase.from("gf_analytics_events").insert(rows);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const response = NextResponse.json({ ok: true, ingested: rows.length });
  if (resolucion.setCookie) {
    response.headers.set("Set-Cookie", resolucion.setCookie);
  }
  return response;
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("perfiles")
    .select("plan")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.plan !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const limit = Math.min(Math.max(Number(request.headers.get("x-limit") ?? 50), 1), 500);
  const { data, error } = await supabase
    .from("gf_analytics_events")
    .select("*")
    .order("client_timestamp", { ascending: false })
    .limit(limit);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ events: data });
}