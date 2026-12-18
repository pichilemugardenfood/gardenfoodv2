import { expect, it, vi } from "vitest";
import { cuentasPerfilables, refreshAudiences } from "@/lib/telemetry/refresh";

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
// La base agronómica se lee de Supabase en runtime; acá basta la copia generada.
vi.mock("@/lib/agronomy/base-servidor", () => ({ asegurarBaseAgro: async () => null }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from }) }));

it("updates both users when stored commerce fields are malformed", async () => {
  const event = { event_category: "COMMERCE_INTENT", event_name: "INPUT_QUOTE" };
  const rows = [
    { ...event, user_id: "u1", payload: { tipo: { label: "compost" }, marca: "compost" } },
    { ...event, user_id: "u1", payload: { marca: ["biofertilizante"] } },
    { ...event, user_id: "u2", payload: { tipo: "fertilizante_organico", context: { dose: 12 } } },
  ];
  const upsert = vi.fn().mockResolvedValue({ error: null });
  const borrados = vi.fn().mockResolvedValue({ error: null });
  const acepta = { consent_personalized_ads: true, consent_timestamp: "2026-09-01T00:00:00Z" };
  /** Consulta encadenable que termina en estos datos. */
  const lista = (data: unknown[]) => {
    const q: Record<string, unknown> = { then: (ok: (r: unknown) => void) => ok({ data, error: null }) };
    for (const m of ["select", "not", "gt", "eq", "neq", "is", "order", "range"]) q[m] = () => q;
    return q;
  };
  const query = {
    select: vi.fn().mockReturnThis(),
    gte: vi.fn().mockReturnThis(),
    not: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn().mockResolvedValue({ data: rows }),
  };
  from.mockImplementation((table: string) => {
    switch (table) {
      case "perfiles":
        return { select: () => ({ order: async () => ({ data: [] }) }) };
      case "gf_user_consents":
        return lista([{ user_id: "u1", ...acepta }, { user_id: "u2", ...acepta }]);
      case "gf_solicitudes_datos":
        return lista([]);
      case "gf_analytics_events":
        return query;
      case "gf_user_audiences":
        return { ...lista([{ user_id: "u1" }, { user_id: "retirada" }]), upsert, delete: () => ({ in: borrados }) };
      default:
        throw new Error(`Unexpected table: ${table}`);
    }
  });

  await expect(refreshAudiences()).resolves.toEqual({ processed: 2, errors: [] });
  expect(borrados).toHaveBeenCalledExactlyOnceWith("user_id", ["retirada"]);
  expect(upsert).toHaveBeenNthCalledWith(1, expect.objectContaining({
    user_id: "u1",
    commercial_segments: [],
    purchasing_power_tier: "low",
  }), { onConflict: "user_id" });
  expect(upsert).toHaveBeenNthCalledWith(2, expect.objectContaining({
    user_id: "u2",
    commercial_segments: ["comprador_fertilizantes_bio", "busca_fertilizante_organico"],
    purchasing_power_tier: "medium",
  }), { onConflict: "user_id" });
});

it("solo perfila a quien lo aceptó en su última elección, sin oposición ni bloqueo", () => {
  const c = (user_id: string | null, dia: number, x: object) => ({
    user_id, consent_personalized_ads: false, consent_third_party_sharing: false, legitimate_interest_opposed: false,
    consent_timestamp: `2026-09-${String(dia).padStart(2, "0")}T00:00:00Z`, ...x,
  });
  const ads = { consent_personalized_ads: true };
  expect([...cuentasPerfilables([
    c("ads", 1, ads),
    c("socios", 1, { consent_third_party_sharing: true }),
    c("nada", 1, {}),
    c("opuesta", 1, { ...ads, legitimate_interest_opposed: true }),
    c("retirada", 9, {}), c("retirada", 1, ads),
    c("bloqueada", 1, ads),
    c(null, 1, ads),
  ], new Set(["bloqueada"]))]).toEqual(["ads", "socios"]);
});
