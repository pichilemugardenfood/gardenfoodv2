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

type Fila = { user_id: string | null; device_id: string; legitimate_interest_opposed?: boolean; consent_precise_geo?: boolean; consent_timestamp?: string };

/** Envía eventos de estos dispositivos (undefined = sin id, toma la cookie `cookie`) y devuelve lo que se insertó. */
async function ingerir(opts: { userId?: string; consents?: Fila[]; bloqueos?: string[]; falla?: string; deviceIds: (string | undefined)[] }) {
  const insert = vi.fn().mockResolvedValue({ error: null });
  serverClient.mockResolvedValue({
    auth: { getUser: async () => ({ data: { user: opts.userId ? { id: opts.userId } : null } }) },
    from: () => ({ insert }),
  });
  const consultas: URL[] = [];
  // Cliente PostgREST real: se filtra aquí igual que lo haría la base con lo que la ruta pidió.
  const lookup = vi.fn<typeof fetch>(async (input) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    consultas.push(url);
    const tabla = url.pathname.split("/").pop()!;
    if (opts.falla === tabla) return Response.json({ message: "lookup failed" }, { status: 403 });
    const usuario = url.searchParams.getAll("user_id");
    const pasa = (u: string | null) => usuario.every((f) => (f === "is.null" ? u === null : f === "not.is.null" ? u !== null : f === `eq.${u}`));
    if (tabla === "gf_solicitudes_datos") return Response.json((opts.bloqueos ?? []).filter(pasa).map((user_id) => ({ user_id })));
    const dispositivos = url.searchParams.get("device_id")?.slice(4, -1).split(",");
    return Response.json(
      (opts.consents ?? [])
        .filter((c) => pasa(c.user_id) && (!dispositivos || dispositivos.includes(c.device_id)))
        .map((c) => ({ legitimate_interest_opposed: false, consent_precise_geo: false, consent_timestamp: "2026-09-01T00:00:00Z", ...c })),
    );
  });
  adminClient.mockReturnValue(createClient("https://supabase.example", "test-key", {
    auth: { persistSession: false },
    global: { fetch: lookup },
  }));
  const { POST } = await import("@/app/api/v1/telemetry/route");
  const response = await POST(new Request("https://gardenfood.example/api/v1/telemetry", {
    method: "POST",
    headers: { cookie: "gf_did=cookie" },
    body: JSON.stringify({
      events: opts.deviceIds.map((deviceId) => ({ ...event, deviceId, geo, sessionId: "session", clientTimestamp: new Date().toISOString() })),
    }),
  }));
  return { status: response.status, filas: (insert.mock.lastCall?.[0] ?? []) as Record<string, unknown>[], consultas };
}
const dispositivos = (filas: Record<string, unknown>[]) => filas.map((f) => f.device_id);

it.each([undefined, "u1"])("guarda GPS solo con permiso de la misma identidad en ese dispositivo (%s)", async (userId) => {
  const yo = userId ?? null;
  const { filas, consultas } = await ingerir({
    userId,
    consents: [
      { user_id: yo, device_id: "cookie", consent_precise_geo: true },
      { user_id: yo, device_id: "retirado" },
      { user_id: "otra", device_id: "ajeno", consent_precise_geo: true },
    ],
    deviceIds: [undefined, "retirado", "ajeno", "desconocido"],
  });
  expect(filas.map((f) => [f.user_id, f.device_id, f.comuna, f.gps_lat])).toEqual([
    [yo, "cookie", "Pichilemu", 0],
    [yo, "retirado", "Pichilemu", null],
    [yo, "ajeno", "Pichilemu", null],
    [yo, "desconocido", "Pichilemu", null],
  ]);
  // Una elección vencida ya no cuenta.
  for (const c of consultas.filter((u) => u.pathname.endsWith("gf_user_consents"))) expect(c.searchParams.get("expires_at")).toMatch(/^gt\./);
});

it("descarta los eventos de un dispositivo anónimo que se opuso y guarda los demás", async () => {
  const { status, filas } = await ingerir({
    consents: [{ user_id: null, device_id: "opuesto", legitimate_interest_opposed: true }],
    deviceIds: ["opuesto", "libre"],
  });
  expect(status).toBe(200);
  expect(dispositivos(filas)).toEqual(["libre"]);
});

it("la oposición de la cuenta vale en todos sus dispositivos, hasta que la cambia", async () => {
  const opuesta: Fila = { user_id: "u1", device_id: "telefono", legitimate_interest_opposed: true };
  expect((await ingerir({ userId: "u1", consents: [opuesta], deviceIds: ["computador"] })).filas).toEqual([]);
  const despues: Fila = { user_id: "u1", device_id: "telefono", consent_timestamp: "2026-09-20T00:00:00Z" };
  const vieja: Fila = { ...opuesta, device_id: "tablet" };
  expect(dispositivos((await ingerir({ userId: "u1", consents: [vieja, despues], deviceIds: ["computador"] })).filas)).toEqual(["computador"]);
});

it("respeta la oposición que el dispositivo hizo antes de entrar a la cuenta", async () => {
  const anonima: Fila = { user_id: null, device_id: "pc", legitimate_interest_opposed: true };
  expect((await ingerir({ userId: "u1", consents: [anonima], deviceIds: ["pc"] })).filas).toEqual([]);
});

it("no guarda eventos de una cuenta con sus datos bloqueados", async () => {
  expect((await ingerir({ userId: "u1", bloqueos: ["u1"], deviceIds: ["pc"] })).filas).toEqual([]);
  expect((await ingerir({ userId: "u2", bloqueos: ["u1"], deviceIds: ["pc"] })).filas).toHaveLength(1);
});

it.each(["gf_user_consents", "gf_solicitudes_datos"])("si no puede leer %s, no guarda nada", async (falla) => {
  const r = await ingerir({ userId: "u1", falla, deviceIds: ["pc"] });
  expect(r.status).toBe(503);
  expect(r.filas).toEqual([]);
});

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
