import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getUser, adminClient, cancelSubscription, getSubscriptionStatus } = vi.hoisted(() => ({
  getUser: vi.fn(),
  adminClient: vi.fn(),
  cancelSubscription: vi.fn(),
  getSubscriptionStatus: vi.fn(),
}));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { getUser } }) }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: adminClient }));
vi.mock("@/lib/payments/mercadopago", () => ({ cancelSubscription, mercadoPagoProvider: { getSubscriptionStatus } }));

import { GET } from "@/app/api/v1/privacy/export/route";
import { eliminarMiCuenta } from "@/lib/privacy/actions";
import { prorroga, venceEl } from "@/lib/privacy/solicitudes";
import { leerTodo } from "@/lib/supabase/paginar";

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  getUser.mockResolvedValue({ data: { user: { id: "u1", email: "a@b.cl" } } });
});

describe("plazos de las solicitudes", () => {
  it("30 días corridos para un derecho", () => {
    expect(venceEl("acceso", new Date("2026-12-18T15:00:00Z")).toISOString()).toBe("2027-01-17T15:00:00.000Z");
  });
  it.each([
    ["lunes", "2026-12-14T15:00:00Z", "2026-12-16T15:00:00.000Z"],
    ["viernes", "2026-12-18T15:00:00Z", "2026-12-22T15:00:00.000Z"],
    ["sábado", "2026-12-19T15:00:00Z", "2026-12-22T15:00:00.000Z"],
    ["viernes de noche en Chile, sábado en UTC", "2026-12-19T01:00:00Z", "2026-12-23T01:00:00.000Z"],
  ])("2 días hábiles para un bloqueo pedido en %s", (_, recibida, vence) => {
    expect(venceEl("bloqueo", new Date(recibida)).toISOString()).toBe(vence);
  });
  it("se prorroga una sola vez, abierta, y nunca un bloqueo", () => {
    const s = { tipo: "acceso", estado: "recibida", vence_at: "2027-01-17T15:00:00Z", prorrogada_at: null };
    expect(prorroga(s)?.toISOString()).toBe("2027-02-16T15:00:00.000Z");
    expect(prorroga({ ...s, prorrogada_at: "2027-01-10T00:00:00Z" })).toBeNull();
    expect(prorroga({ ...s, estado: "aceptada" })).toBeNull();
    expect(prorroga({ ...s, tipo: "bloqueo" })).toBeNull();
  });
});

it("lee más de 1000 filas y lanza si una página falla", async () => {
  const todas = Array.from({ length: 2500 }, (_, i) => i);
  expect(await leerTodo(async (a, b) => ({ data: todas.slice(a, b + 1), error: null }))).toEqual(todas);
  await expect(leerTodo(async (a, b) => (a ? { data: null, error: { message: "x" } } : { data: todas.slice(a, b + 1), error: null }))).rejects.toThrow("x");
});

describe("exportar mis datos", () => {
  function base(falla?: string) {
    const leidas: [string, string, string][] = [];
    adminClient.mockReturnValue({
      from: (tabla: string) => {
        const q = {
          select: () => q,
          order: () => q,
          eq: (columna: string, valor: string) => (leidas.push([tabla, columna, valor]), q),
          range: async () => (tabla === falla ? { data: null, error: { message: "caída" } } : { data: [{ tabla }], error: null }),
        };
        return q;
      },
    });
    return leidas;
  }

  it("incluye todas las tablas que tienen filas de la cuenta, filtradas por ella", async () => {
    const leidas = base();
    const res = await GET();
    expect(res.status).toBe(200);
    expect(leidas.every(([, , valor]) => valor === "u1")).toBe(true);
    // Si una tabla nueva gana user_id, tiene que sumarse a la exportación.
    const tipos = readFileSync("types/database.types.ts", "utf8").replace(/\r/g, "");
    const publicas = tipos.slice(tipos.indexOf("\n  public: {"), tipos.indexOf("\n    Views: {", tipos.indexOf("\n  public: {")));
    const conCuenta = [...publicas.matchAll(/\n      (\w+): \{\n        Row: \{([^}]*)\}/g)].filter(([, , filas]) => /\buser_id:/.test(filas)).map(([, t]) => t);
    expect(conCuenta.length).toBeGreaterThan(10);
    expect(leidas.map(([t]) => t).sort()).toEqual([...conCuenta, "perfiles"].sort());
  });
  it.each(["gf_analytics_events", "gf_aplicaciones"])("falla entera si no puede leer %s", async (tabla) => {
    base(tabla);
    const res = await GET();
    expect(res.status).toBe(500);
    expect(res.headers.get("Content-Disposition")).toBeNull();
  });
  it("sin sesión no entrega nada", async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    expect((await GET()).status).toBe(401);
  });
});

describe("eliminar mi cuenta", () => {
  function cuenta(subs: { provider_subscription_id: string; status: string }[], rastro: { message: string } | null = null) {
    const pasos: string[] = [];
    cancelSubscription.mockImplementation(async (id: string) => void pasos.push(`cancela ${id}`));
    const q = { select: () => q, eq: () => q, neq: () => q, not: async () => ({ data: subs, error: null }) };
    adminClient.mockReturnValue({
      from: () => q,
      rpc: async (fn: string) => (pasos.push(fn), { error: rastro }),
      auth: { admin: { deleteUser: async () => (pasos.push("borra"), { error: null }) } },
    });
    return pasos;
  }

  it("cancela en Mercado Pago antes de borrar", async () => {
    const pasos = cuenta([{ provider_subscription_id: "s1", status: "active" }]);
    expect(await eliminarMiCuenta("ELIMINAR")).toEqual({ ok: true });
    expect(pasos).toEqual(["cancela s1", "gf_borrar_rastro", "borra"]);
  });
  it("si no se puede cancelar una suscripción activa, no borra nada", async () => {
    const pasos = cuenta([{ provider_subscription_id: "s1", status: "active" }]);
    cancelSubscription.mockRejectedValue(new Error("MP caído"));
    getSubscriptionStatus.mockResolvedValue({ status: "authorized" });
    expect((await eliminarMiCuenta("ELIMINAR")).ok).toBe(false);
    expect(pasos).toEqual([]);
  });
  it("sigue si Mercado Pago ya la tenía cancelada, o si era un checkout sin pagar", async () => {
    cuenta([{ provider_subscription_id: "s1", status: "active" }]);
    cancelSubscription.mockRejectedValue(new Error("already cancelled"));
    getSubscriptionStatus.mockResolvedValue({ status: "cancelled" });
    expect(await eliminarMiCuenta("ELIMINAR")).toEqual({ ok: true });

    cuenta([{ provider_subscription_id: "s2", status: "pending" }]);
    cancelSubscription.mockRejectedValue(new Error("no existe"));
    getSubscriptionStatus.mockRejectedValue(new Error("no existe"));
    expect(await eliminarMiCuenta("ELIMINAR")).toEqual({ ok: true });
  });
  it("si falla el borrado de la telemetría, conserva la cuenta y avisa", async () => {
    const pasos = cuenta([], { message: "x" });
    expect((await eliminarMiCuenta("ELIMINAR")).ok).toBe(false);
    expect(pasos).toEqual(["gf_borrar_rastro"]);
  });
  it("exige la confirmación", async () => {
    expect((await eliminarMiCuenta("eliminar")).ok).toBe(false);
  });
});
