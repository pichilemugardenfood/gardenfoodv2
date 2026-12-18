import { createAdminClient } from "@/lib/supabase/admin";
import { ubicacionDeComuna } from "@/lib/agronomy/comunas";
import { computeAudienceProfile, hasValidCommerceFields, type AudienceSignals } from "@/lib/telemetry/audiences";
import { cuentasBloqueadas } from "@/lib/privacy/oposicion";
import { leerTodo } from "@/lib/supabase/paginar";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

const LOOKBACK_DAYS = 30;
const BATCH_SIZE = 500;

interface EventRow {
  user_id: string | null;
  event_category: string;
  event_name: string;
  especie_id: string | null;
  dwell_time_ms: number | null;
  scroll_depth_percent: number | null;
  payload: unknown;
  region: string | null;
  comuna: string | null;
  client_timestamp: string;
}

interface ConsentRow {
  user_id: string | null;
  consent_personalized_ads: boolean | null;
  consent_third_party_sharing: boolean | null;
  legitimate_interest_opposed: boolean | null;
  consent_timestamp: string;
}

/**
 * Cuentas de las que se puede armar un perfil comercial: su última elección
 * vigente acepta publicidad personalizada o compartir con socios, no se opuso a
 * la analítica (de ahí salen las señales) y no pidió bloquear sus datos.
 */
export function cuentasPerfilables(consents: ConsentRow[], bloqueadas: ReadonlySet<string>): Set<string> {
  const ultima = new Map<string, ConsentRow>();
  for (const c of consents) {
    if (!c.user_id) continue;
    const previa = ultima.get(c.user_id);
    if (!previa || Date.parse(c.consent_timestamp) > Date.parse(previa.consent_timestamp)) ultima.set(c.user_id, c);
  }
  return new Set(
    [...ultima]
      .filter(([id, c]) => (c.consent_personalized_ads || c.consent_third_party_sharing) && !c.legitimate_interest_opposed && !bloqueadas.has(id))
      .map(([id]) => id),
  );
}

export async function refreshAudiences(): Promise<{ processed: number; errors: string[] }> {
  await asegurarBaseAgro();
  const supabase = createAdminClient();
  const errors: string[] = [];
  const since = new Date(Date.now() - LOOKBACK_DAYS * 24 * 60 * 60 * 1000).toISOString();

  const { data: profiles } = await supabase
    .from("perfiles")
    .select("id, superficie_m2, comuna")
    .order("created_at", { ascending: true });

  const profileMap = new Map<string, { superficieM2?: number; phenologyStage?: string }>();
  for (const profile of profiles ?? []) {
    profileMap.set(profile.id, {
      superficieM2: profile.superficie_m2 ?? undefined,
      phenologyStage: ubicacionDeComuna(profile.comuna)?.zonaId.toString(),
    });
  }

  let consented: Set<string>;
  try {
    const [consents, bloqueadas, perfilados] = await Promise.all([
      leerTodo<ConsentRow>((desde, hasta) =>
        supabase
          .from("gf_user_consents")
          .select("user_id, consent_personalized_ads, consent_third_party_sharing, legitimate_interest_opposed, consent_timestamp")
          .not("user_id", "is", null)
          .gt("expires_at", new Date().toISOString())
          .order("id")
          .range(desde, hasta),
      ),
      cuentasBloqueadas(supabase),
      leerTodo<{ user_id: string | null }>((desde, hasta) => supabase.from("gf_user_audiences").select("user_id").order("user_id").range(desde, hasta)),
    ]);
    consented = cuentasPerfilables(consents, bloqueadas);
    // Quien retiró el permiso (o nunca lo dio) no conserva un perfil comercial.
    const sobran = perfilados.flatMap((p) => (p.user_id && !consented.has(p.user_id) ? [p.user_id] : []));
    for (let i = 0; i < sobran.length; i += 100) {
      const { error } = await supabase.from("gf_user_audiences").delete().in("user_id", sobran.slice(i, i + 100));
      if (error) errors.push(error.message);
    }
  } catch (err) {
    // Sin saber quién consintió no se perfila a nadie ni se borra nada.
    return { processed: 0, errors: [err instanceof Error ? err.message : String(err)] };
  }

  let processed = 0;
  let offset = 0;
  for (;;) {
    const { data: events, error } = await supabase
      .from("gf_analytics_events")
      .select(
        "user_id, event_category, event_name, especie_id, dwell_time_ms, scroll_depth_percent, payload, region, comuna, client_timestamp",
      )
      .gte("client_timestamp", since)
      .not("user_id", "is", null)
      .order("client_timestamp", { ascending: true })
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      errors.push(error.message);
      break;
    }
    const rows = (events ?? []) as EventRow[];
    if (rows.length === 0) break;

    const byUser = new Map<string, EventRow[]>();
    for (const row of rows) {
      if (!row.user_id || !consented.has(row.user_id)) continue;
      const list = byUser.get(row.user_id) ?? [];
      list.push(row);
      byUser.set(row.user_id, list);
    }

    for (const [userId, userEvents] of byUser) {
      const signals = buildSignals(userId, userEvents, profileMap.get(userId));
      const result = computeAudienceProfile(signals);
      const impressions = userEvents.filter(
        (e) => e.event_category === "AD_INTERACTION" && e.event_name === "AD_IMPRESSION",
      ).length;
      const clicks = userEvents.filter(
        (e) => e.event_category === "AD_INTERACTION" && e.event_name === "AD_CLICK",
      ).length;

      const { error: upsertError } = await supabase.from("gf_user_audiences").upsert(
        {
          user_id: userId,
          commercial_segments: result.commercialSegments,
          purchasing_power_tier: result.purchasingPowerTier,
          last_active_phenology_stage: result.lastActivePhenologyStage,
          primary_interest_crop: result.primaryInterestCrop,
          total_ad_impressions: impressions,
          total_ad_clicks: clicks,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );
      if (upsertError) {
        errors.push(`user ${userId}: ${upsertError.message}`);
      } else {
        processed += 1;
      }
    }

    offset += BATCH_SIZE;
    if (rows.length < BATCH_SIZE) break;
  }

  return { processed, errors };
}

function buildSignals(
  userId: string,
  events: EventRow[],
  profile?: { superficieM2?: number; phenologyStage?: string },
): AudienceSignals {
  const cropViews: Record<string, { views: number; totalDwellMs: number; maxScrollPercent: number }> = {};
  const commerceIntents: Array<Record<string, unknown>> = [];
  const fertilizanteSearches: string[] = [];
  let region: string | null = null;
  let comuna: string | null = null;

  for (const event of events) {
    if (event.region) region = event.region;
    if (event.comuna) comuna = event.comuna;

    if (event.event_category === "COMMERCE_INTENT") {
      const payload = event.payload ?? {};
      if (hasValidCommerceFields(payload)) {
        commerceIntents.push(payload);
        if (payload.marca) fertilizanteSearches.push(payload.marca);
      }
    }

    if (event.especie_id) {
      const current = cropViews[event.especie_id] ?? { views: 0, totalDwellMs: 0, maxScrollPercent: 0 };
      current.views += 1;
      current.totalDwellMs += event.dwell_time_ms ?? 0;
      current.maxScrollPercent = Math.max(current.maxScrollPercent, event.scroll_depth_percent ?? 0);
      cropViews[event.especie_id] = current;
    }
  }

  return {
    userId,
    superficieM2: profile?.superficieM2,
    region,
    comuna,
    cropViews,
    commerceIntents,
    fertilizanteSearches,
    phenologyStage: profile?.phenologyStage,
  };
}