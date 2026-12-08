import { createClient } from "@supabase/supabase-js";
import { afterEach, expect, it, vi } from "vitest";

const { serverClient, adminClient } = vi.hoisted(() => ({
  serverClient: vi.fn(),
  adminClient: vi.fn(),
}));
vi.mock("@/lib/supabase/server", () => ({ createClient: serverClient }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: adminClient }));

const coarse = { comuna: "Pichilemu" };
const geo = { ...coarse, gpsLat: 0, gpsLng: -72, gpsAccuracyMeters: 10 };
const event = { category: "PRODUCT_USAGE", name: "PAGE_VIEW" } as const;

afterEach(() => {
  vi.clearAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it.each(["signed-in", "anonymous", "lookup error"] as const)(
  "checks saved consent per user and device at ingestion (%s)",
  async (scenario) => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-10-01T12:00:00Z") });
    const userId = scenario === "signed-in" ? "signed-in-user" : null;
    const insert = vi.fn().mockResolvedValue({ error: null });
    serverClient.mockResolvedValue({
      auth: { getUser: async () => ({ data: { user: userId ? { id: userId } : null } }) },
      from: () => ({ insert }),
    });

    // Exercise the installed PostgREST client's actual query serialization.
    const lookup = vi.fn<typeof fetch>(async () => (
      scenario === "lookup error"
        ? Response.json({ message: "lookup failed" }, { status: 403 })
        : Response.json([{ device_id: "allowed" }])
    ));
    adminClient.mockReturnValue(createClient("https://supabase.example", "test-key", {
      auth: { persistSession: false },
      global: { fetch: lookup },
    }));

    const { POST } = await import("@/app/api/v1/telemetry/route");
    const response = await POST(new Request("https://gardenfood.example/api/v1/telemetry", {
      method: "POST",
      headers: { cookie: "gf_did=allowed" },
      body: JSON.stringify({
        events: [undefined, "withdrawn", "unknown"].map((deviceId) => ({
          ...event, deviceId, geo, sessionId: "session", clientTimestamp: new Date().toISOString(),
        })),
      }),
    }));
    expect(lookup).toHaveBeenCalledOnce();
    const input = lookup.mock.lastCall?.[0];
    const url = new URL(input instanceof Request ? input.url : String(input));
    expect(url.pathname).toBe("/rest/v1/gf_user_consents");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      select: "device_id",
      device_id: "in.(allowed,withdrawn,unknown)",
      user_id: userId ? `eq.${userId}` : "is.null",
      consent_precise_geo: "eq.true",
      expires_at: "gt.2026-10-01T12:00:00.000Z",
    });
    expect(response.status).toBe(200);
    const denied = { gps_lat: null, gps_lng: null, gps_accuracy_meters: null };
    expect(insert).toHaveBeenCalledWith([
      expect.objectContaining({
        user_id: userId, device_id: "allowed", comuna: coarse.comuna,
        ...(scenario === "lookup error" ? denied : { gps_lat: 0, gps_lng: -72, gps_accuracy_meters: 10 }),
      }),
      expect.objectContaining({ device_id: "withdrawn", comuna: coarse.comuna, ...denied }),
      expect.objectContaining({ device_id: "unknown", comuna: coarse.comuna, ...denied }),
    ]);
  },
);

function storage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  };
}

async function browser() {
  vi.resetModules();
  vi.useFakeTimers();
  const sessionStorage = storage();
  const browserWindow = Object.assign(new EventTarget(), {
    localStorage: storage(), sessionStorage,
    location: { protocol: "https:" }, screen: { width: 100, height: 100 },
  });
  const sendBeacon = vi.fn(() => true);
  const getCurrentPosition = vi.fn<(callback: PositionCallback) => void>();
  vi.stubGlobal("window", browserWindow);
  vi.stubGlobal("sessionStorage", sessionStorage);
  vi.stubGlobal("document", new EventTarget());
  vi.stubGlobal("navigator", { userAgent: "", sendBeacon, geolocation: { getCurrentPosition } });
  const consent = await import("@/lib/consent/token");
  const tracker = await import("@/lib/telemetry/tracker");
  const { getGeoContext } = await import("@/lib/telemetry/geo");
  function choose(preciseGeo: boolean) {
    consent.setLocalConsent(consent.buildLocalConsent({
      deviceId: "device", preciseGeo, personalizedAds: false, thirdPartySharing: false,
      deviceLinking: false, legitimateInterestOpposed: false,
    }));
  }
  async function flush() {
    tracker.flush();
    const [, body] = (sendBeacon.mock.lastCall ?? []) as unknown as [string, Blob];
    return JSON.parse(await body.text()).events.map((row: { geo: unknown }) => row.geo);
  }
  return { ...tracker, choose, flush, getGeoContext, getCurrentPosition, sessionStorage, browserWindow };
}

const position = {
  coords: { latitude: 0, longitude: -72, accuracy: 10 },
} as GeolocationPosition;
const coarseOnly = { ...coarse, gpsLat: null, gpsLng: null, gpsAccuracyMeters: null };

it("clears cached, retained and queued GPS so a later grant cannot restore it", async () => {
  const app = await browser();
  app.choose(true);
  const pending = app.getGeoContext(coarse);
  app.getCurrentPosition.mock.lastCall![0](position);
  app.setTrackedGeo(await pending);
  expect(app.sessionStorage.getItem("gf_gps_cache")).not.toBeNull();
  app.trackEvent(event);
  expect(await app.flush()).toEqual([expect.objectContaining(geo)]);

  app.trackEvent(event);
  app.choose(false);
  expect(app.sessionStorage.getItem("gf_gps_cache")).toBeNull();
  app.trackEvent({ ...event, geo });
  app.choose(true);
  app.trackEvent(event);
  expect(await app.flush()).toEqual(Array(3).fill(expect.objectContaining(coarseOnly)));
});

it("ignores a pending browser position after consent is withdrawn and granted again", async () => {
  const app = await browser();
  app.choose(true);
  const pending = app.getGeoContext(coarse);
  app.choose(false);
  app.choose(true);
  app.getCurrentPosition.mock.lastCall![0](position);
  expect(await pending).toMatchObject(coarseOnly);
  expect(app.sessionStorage.getItem("gf_gps_cache")).toBeNull();
});

it("checks consent again before sending queued GPS even without a change notification", async () => {
  const app = await browser();
  app.choose(true);
  app.trackEvent({ ...event, geo });
  app.browserWindow.localStorage.removeItem("gf_consent");
  expect(await app.flush()).toEqual([expect.objectContaining(coarseOnly)]);
});
