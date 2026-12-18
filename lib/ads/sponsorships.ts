import type { Sponsorship, SponsorshipScreen, SponsorshipTargeting } from "@/types";
import { createClient } from "@/lib/supabase/server";
import { audienceMatchesTargeting, type AudienceSnapshot } from "@/lib/ads/targeting";
import { leerAcceso } from "@/lib/planes/lectura";

interface SponsorshipRow {
  id: string;
  ad_unit_id: string;
  ad_partner_id: string;
  screen: SponsorshipScreen;
  title: string;
  description: string | null;
  cta_url: string | null;
  cta_label: string | null;
  image_url: string | null;
  active: boolean;
  sort_order: number;
  amount: number;
  payment_status: string;
  paid_at: string | null;
  targeting: SponsorshipTargeting | null;
}

export function mapSponsorship(row: SponsorshipRow): Sponsorship {
  return {
    id: row.id,
    adUnitId: row.ad_unit_id,
    adPartnerId: row.ad_partner_id,
    screen: row.screen,
    title: row.title,
    description: row.description,
    ctaUrl: row.cta_url,
    ctaLabel: row.cta_label,
    imageUrl: row.image_url,
    active: row.active,
    sortOrder: row.sort_order,
    amount: Number(row.amount ?? 0),
    paymentStatus: (row.payment_status as Sponsorship["paymentStatus"]) ?? "unpaid",
    paidAt: row.paid_at,
    targeting: row.targeting ?? null,
  };
}

// Resuelve si el usuario consintió personalización: manda su última elección
// vigente (retirarla en un dispositivo vale para todos) y ningún bloqueo de
// datos en curso. Ante un error de lectura, no se personaliza.
async function hasPersonalizationConsent(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<boolean> {
  const [eleccion, bloqueo] = await Promise.all([
    supabase
      .from("gf_user_consents")
      .select("consent_personalized_ads")
      .eq("user_id", userId)
      .gt("expires_at", new Date().toISOString())
      .order("consent_timestamp", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("gf_solicitudes_datos")
      .select("id")
      .eq("user_id", userId)
      .eq("tipo", "bloqueo")
      .neq("estado", "rechazada")
      .is("levantado_at", null)
      .limit(1),
  ]);
  if (eleccion.error || bloqueo.error) return false;
  return eleccion.data?.consent_personalized_ads === true && bloqueo.data.length === 0;
}

// Devuelve los patrocinios activos de la pantalla, filtrados por la audiencia
// del usuario cuando hay identidad y consentimiento; si no, solo genéricos.
export async function getActiveSponsorships(
  screen: SponsorshipScreen,
  userId?: string,
): Promise<Sponsorship[]> {
  const supabase = await createClient();

  // Quién ve anuncios lo dice el plan (gf_planes.anuncios), y con sesión solo
  // se muestran en Explorar: nunca en Mi huerto ni en la agenda. El admin los
  // ve en todas, para revisar cómo quedan. Se decide aquí y no en cada página
  // para que ninguna lo olvide.
  if (userId) {
    const acceso = await leerAcceso(supabase);
    if (!acceso.anuncios) return [];
    if (acceso.plan !== "admin" && screen !== "explorar") return [];
  }

  const { data, error } = await supabase
    .from("gf_sponsorships")
    .select("*")
    .eq("active", true)
    .eq("payment_status", "paid")
    .eq("screen", screen)
    .order("sort_order", { ascending: true });

  if (error) return [];

  const rows = (data as SponsorshipRow[]).map(mapSponsorship);

  // Sin identidad: solo inventario genérico (sin personalización).
  if (!userId) return rows.filter((s) => !s.targeting);

  const personalized = await hasPersonalizationConsent(supabase, userId);
  if (!personalized) return rows.filter((s) => !s.targeting);

  const [{ data: audience }, { data: profile }] = await Promise.all([
    supabase
      .from("gf_user_audiences")
      .select("commercial_segments, purchasing_power_tier, primary_interest_crop")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("perfiles")
      // La región sale de la comuna; el perfil ya no la copia.
      .select("comuna, dim_comunas(region)")
      .eq("id", userId)
      .maybeSingle(),
  ]);

  const snapshot: AudienceSnapshot = {
    commercialSegments: audience?.commercial_segments ?? null,
    purchasingPowerTier: audience?.purchasing_power_tier ?? null,
    primaryInterestCrop: audience?.primary_interest_crop ?? null,
    region: profile?.dim_comunas?.region ?? null,
    comuna: profile?.comuna ?? null,
  };

  const targeted = rows.filter(
    (s) => s.targeting && audienceMatchesTargeting(s.targeting, snapshot),
  );
  const generic = rows.filter((s) => !s.targeting);

  return [...targeted, ...generic].sort((a, b) => a.sortOrder - b.sortOrder);
}