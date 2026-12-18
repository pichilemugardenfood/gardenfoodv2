import { beforeEach, expect, it, vi } from "vitest";

const { adminClient } = vi.hoisted(() => ({ adminClient: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: adminClient }));

const correo = vi.fn<typeof fetch>();
const liberar = vi.fn();
const rpc = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
  vi.resetModules();
  vi.unstubAllEnvs();
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("RESEND_API_KEY", "clave");
  vi.stubEnv("ALERTAS_CORREOS", "uno@ejemplo.cl, dos@ejemplo.cl");
  vi.stubGlobal("fetch", correo);
  for (const m of ["error", "warn"] as const) vi.spyOn(console, m).mockImplementation(() => {});
  correo.mockResolvedValue(Response.json({ id: "x" }));
  adminClient.mockReturnValue({
    rpc: (...a: unknown[]) => ({ abortSignal: () => rpc(...a) }),
    from: () => ({ update: (fila: unknown) => ({ eq: async (_: string, id: number) => liberar(fila, id) }) }),
  });
});
const avisar = async (...a: Parameters<(typeof import("@/lib/alertas"))["avisar"]>) => (await import("@/lib/alertas")).avisar(...a);
const enviado = () => JSON.parse(String(correo.mock.lastCall?.[1]?.body));

it("avisa a todos los correos cuando la base dice que toca", async () => {
  rpc.mockResolvedValue({ data: [{ alerta_id: 7, total: 4 }], error: null });
  await avisar("errores", "GET /huerto");
  expect(rpc).toHaveBeenCalledWith("gf_anotar_alerta", { p_tipo: "errores", p_detalle: "GET /huerto", p_umbral: 3, p_ventana: "15 minutes" });
  expect(enviado().to).toEqual(["uno@ejemplo.cl", "dos@ejemplo.cl"]);
  expect(enviado().text).toContain("Van 4 en los últimos 15 minutos.");
  expect(liberar).not.toHaveBeenCalled();
});

it("no envía nada si no se llegó al umbral o ya se avisó", async () => {
  rpc.mockResolvedValue({ data: [], error: null });
  await avisar("admin", "panel /admin");
  expect(correo).not.toHaveBeenCalled();
});

it.each([["Resend rechaza", () => correo.mockResolvedValue(new Response("", { status: 500 }))], ["no hay red", () => correo.mockRejectedValue(new Error("red"))]])(
  "si %s, deja la alerta libre para reintentar y no lanza",
  async (_, fallar) => {
    fallar();
    rpc.mockResolvedValue({ data: [{ alerta_id: 7, total: 1 }], error: null });
    await expect(avisar("pagos", "webhook")).resolves.toBeUndefined();
    expect(liberar).toHaveBeenCalledWith({ avisada_at: null }, 7);
  },
);

it("con la base caída avisa igual, una sola vez por hora", async () => {
  rpc.mockRejectedValue(new Error("caída"));
  const alertas = await import("@/lib/alertas");
  await alertas.avisar("pagos", "webhook");
  await alertas.avisar("pagos", "webhook");
  expect(correo).toHaveBeenCalledOnce();
  expect(enviado().text).toContain("la base de datos no respondió");
});

it("fuera de producción no anota ni envía", async () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  await avisar("pagos", "webhook");
  expect(rpc).not.toHaveBeenCalled();
  expect(correo).not.toHaveBeenCalled();
});

it("un error sin atrapar manda la ruta, nunca el mensaje ni la dirección pedida", async () => {
  vi.stubEnv("NEXT_RUNTIME", "nodejs");
  rpc.mockResolvedValue({ data: [{ alerta_id: 1, total: 3 }], error: null });
  const { onRequestError } = await import("@/instrumentation");
  await onRequestError(
    Object.assign(new Error("falló ana@ejemplo.cl"), { digest: "123" }),
    { path: "/huerto?correo=ana@ejemplo.cl", method: "GET", headers: {} },
    { routerKind: "App Router", routePath: "/huerto", routeType: "render", revalidateReason: undefined } as never,
  );
  expect(enviado().text).toContain("GET /huerto (digest 123)");
  expect(enviado().text).not.toContain("ana@ejemplo.cl");
});
