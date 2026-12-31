import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as checkStatus } from "@/app/api/v1/payments/subscribe/status/route";
import { GET as webhook } from "@/app/api/v1/payments/webhook/route";

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from }) }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: "subscriber" } } }) },
  }),
}));

const draft = {
  id: "42e93e7b-bc80-45f6-8111-a2c0f62881ae",
  user_id: "subscriber",
  provider_subscription_id: "agreement",
  plan: "intermedio",
  interval: "yearly",
  checkout_amount_clp: 189900 as number | null,
};

const recurrence = {
  transaction_amount: 189900,
  currency_id: "CLP",
  frequency: 12,
  frequency_type: "months",
};
const agreement = {
  id: draft.provider_subscription_id,
  external_reference: draft.id,
  status: "authorized",
  auto_recurring: recurrence,
};
const writeDraft = vi.fn();
const writeProfile = vi.fn();

function serve(row = draft, preapproval: object = agreement) {
  const read = {
    eq: vi.fn().mockReturnThis(),
    not: vi.fn().mockReturnThis(),
    // Sin otra suscripción activa que reemplazar (eso lo prueba cambio-de-plan.test.ts).
    neq: async () => ({ data: [], error: null }),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    maybeSingle: async () => ({ data: row }),
  };
  from.mockImplementation((table: string) => ({
    select: () => read,
    update: table === "gf_subscriptions" ? writeDraft : writeProfile,
  }));
  vi.stubGlobal("fetch", vi.fn(async () => Response.json(preapproval)));
}

function deliverWebhook() {
  const id = agreement.id;
  const ts = Math.floor(Date.now() / 1000);
  const v1 = createHmac("sha256", "fixture-secret")
    .update(`id:${id};request-id:fixture;ts:${ts};`)
    .digest("hex");
  return webhook(new Request(`https://example.test/webhook?type=subscription_preapproval&data.id=${id}`, {
    headers: { "x-signature": `ts=${ts},v1=${v1}`, "x-request-id": "fixture" },
  }));
}

beforeEach(() => {
  vi.stubEnv("MP_WEBHOOK_SECRET", "fixture-secret");
  vi.stubEnv("MP_ACCESS_TOKEN", "fixture-token");
  for (const write of [writeDraft, writeProfile]) {
    write.mockReset().mockReturnValue({ eq: async () => ({ error: null }) });
  }
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe.each([
  ["status polling", checkStatus, 409],
  ["signed webhook", deliverWebhook, 200],
] as const)("%s", (_name, reconcile, rejectedStatus) => {
  it("grants the purchased tier using the server checkout price", async () => {
    serve();
    const response = await reconcile();
    expect(response.status).toBe(200);
    expect(writeDraft).toHaveBeenCalledWith(expect.objectContaining({ status: "active" }));
    expect(writeProfile).toHaveBeenCalledWith(expect.objectContaining({ plan: "intermedio" }));
    if (reconcile === checkStatus) {
      expect(await response.json()).toMatchObject({ grantsAccess: true, monto: 189900 });
    }
  });

  it("keeps pending agreements from granting a plan", async () => {
    serve(draft, { ...agreement, status: "pending" });
    expect((await reconcile()).status).toBe(200);
    expect(writeProfile).toHaveBeenCalledWith(expect.objectContaining({ subscription_status: "trialing" }));
    expect(writeProfile.mock.calls[0][0]).not.toHaveProperty("plan");
  });

  it.each([
    ["wrong provider ID", { id: "different" }],
    ["wrong checkout reference", { external_reference: "other" }],
    ["wrong amount", { auto_recurring: { ...recurrence, transaction_amount: 99900 } }],
    ["wrong currency", { auto_recurring: { ...recurrence, currency_id: "USD" } }],
    ["wrong frequency", { auto_recurring: { ...recurrence, frequency: 1 } }],
    ["wrong frequency unit", { auto_recurring: { ...recurrence, frequency_type: "days" } }],
    ["missing recurrence", { auto_recurring: undefined }],
  ])("makes no entitlement write with %s", async (_case, difference) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    serve(draft, { ...agreement, ...difference });
    expect((await reconcile()).status).toBe(rejectedStatus);
    expect(writeDraft).not.toHaveBeenCalled();
    expect(writeProfile).not.toHaveBeenCalled();
  });

  it("makes no entitlement write for a legacy row without a trusted price", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    serve({ ...draft, checkout_amount_clp: null });
    expect((await reconcile()).status).toBe(rejectedStatus);
    expect(writeDraft).not.toHaveBeenCalled();
    expect(writeProfile).not.toHaveBeenCalled();
  });
});
