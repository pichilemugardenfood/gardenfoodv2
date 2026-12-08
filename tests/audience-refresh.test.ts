import { expect, it, vi } from "vitest";
import { refreshAudiences } from "@/lib/telemetry/refresh";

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
        return { select: () => ({ gt: async () => ({ data: [{ user_id: "u1" }, { user_id: "u2" }] }) }) };
      case "gf_analytics_events":
        return query;
      case "gf_user_audiences":
        return { upsert };
      default:
        throw new Error(`Unexpected table: ${table}`);
    }
  });

  await expect(refreshAudiences()).resolves.toEqual({ processed: 2, errors: [] });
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
