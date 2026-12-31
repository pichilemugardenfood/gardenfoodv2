import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { aplicarEstadoPreapproval, type BorradorSuscripcion } from "@/lib/payments/aplicar";
import { descuentoFundador, planesParaContratar, suscripcionMovil } from "@/lib/movil/planes";
import { precioAlMes, precioFundador } from "@/lib/planes/logica";
import type { Campana, Plan } from "@/lib/planes/tipos";

const { avisar } = vi.hoisted(() => ({ avisar: vi.fn() }));
vi.mock("@/lib/alertas", () => ({ avisar }));

type Fila = Record<string, unknown> & { id: string };

/** Una base mínima en memoria: filtra y actualiza de verdad, para probar el resultado y no las llamadas. */
function base(tablas: Record<string, Fila[]>) {
  const from = (tabla: string) => {
    const filtros: ((f: Fila) => boolean)[] = [];
    let cambio: Record<string, unknown> | null = null;
    const ejecutar = () => {
      const filas = tablas[tabla].filter((f) => filtros.every((x) => x(f)));
      if (cambio) for (const f of filas) Object.assign(f, cambio);
      return { data: filas, error: null };
    };
    const q = {
      select: () => q,
      update: (c: Record<string, unknown>) => ((cambio = c), q),
      eq: (k: string, v: unknown) => (filtros.push((f) => f[k] === v), q),
      neq: (k: string, v: unknown) => (filtros.push((f) => f[k] !== v), q),
      maybeSingle: async () => ({ data: ejecutar().data[0] ?? null, error: null }),
      then: (ok: (r: { data: Fila[]; error: null }) => unknown) => Promise.resolve(ejecutar()).then(ok),
    };
    return q;
  };
  return { from } as unknown as Parameters<typeof aplicarEstadoPreapproval>[0];
}

const fila = (id: string, plan: string, dia: number, status: string) => ({
  id, user_id: "ana", plan, interval: "monthly", checkout_amount_clp: 2990, provider_subscription_id: `mp-${id}`,
  current_period_end: "2027-01-20T00:00:00Z", created_at: `2026-12-${dia}T00:00:00Z`, status,
});
const enMp = (id: string, status: string) => ({
  status, raw: { id: `mp-${id}`, external_reference: id, auto_recurring: { transaction_amount: 2990, currency_id: "CLP", frequency: 1, frequency_type: "months" } },
}) as unknown as Parameters<typeof aplicarEstadoPreapproval>[2];

describe("cambiar de plan", () => {
  let canceladas: string[];
  let mpResponde = true;
  beforeEach(() => {
    canceladas = [];
    mpResponde = true;
    avisar.mockClear();
    vi.stubEnv("MP_ACCESS_TOKEN", "TEST-x");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      if (!mpResponde) return new Response("{}", { status: 500 });
      if (init?.method === "PUT") canceladas.push(url.split("/").pop()!);
      return Response.json({ status: "cancelled" });
    }));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });
  const armar = () => {
    const viejo = fila("viejo", "basico", 10, "active");
    const nuevo = fila("nuevo", "full", 30, "pending");
    const otra = { ...fila("otra", "basico", 5, "active"), user_id: "beto" };
    const perfil: Fila = { id: "ana", plan: "basico", subscription_id: "mp-viejo", subscription_status: "active" };
    const admin = base({ gf_subscriptions: [viejo, nuevo, otra], perfiles: [perfil] });
    return { admin, viejo, nuevo, otra, perfil };
  };
  const borrador = (f: ReturnType<typeof fila>) => f as BorradorSuscripcion;

  it("al activarse el nuevo, el anterior deja de cobrarse", async () => {
    const { admin, viejo, nuevo, otra, perfil } = armar();
    const r = await aplicarEstadoPreapproval(admin, borrador(nuevo), enMp("nuevo", "authorized"));
    expect(r).toMatchObject({ ok: true, grantsAccess: true, plan: "full" });
    expect(perfil).toMatchObject({ plan: "full", subscription_id: "mp-nuevo", subscription_status: "active" });
    expect(canceladas).toEqual(["mp-viejo"]);
    expect(viejo.status).toBe("canceled");
    expect(otra.status).toBe("active");
  });

  it("dejar el pago a medias no toca el plan que ya paga", async () => {
    const { admin, viejo, nuevo, perfil } = armar();
    await aplicarEstadoPreapproval(admin, borrador(nuevo), enMp("nuevo", "pending"));
    expect(perfil).toMatchObject({ plan: "basico", subscription_id: "mp-viejo", subscription_status: "active" });
    expect(viejo.status).toBe("active");
    expect(canceladas).toEqual([]);
  });

  it("si Mercado Pago no cancela el anterior, el plan nuevo queda igual y se avisa", async () => {
    const { admin, viejo, nuevo, perfil } = armar();
    mpResponde = false;
    await aplicarEstadoPreapproval(admin, borrador(nuevo), enMp("nuevo", "authorized"));
    expect(perfil.plan).toBe("full");
    expect(viejo.status).toBe("active");
    expect(avisar).toHaveBeenCalledWith("pagos", expect.stringContaining("anterior"));
    // El siguiente aviso de cobro del anterior lo termina de cerrar, sin devolverle el plan viejo.
    mpResponde = true;
    const r = await aplicarEstadoPreapproval(admin, borrador(viejo), enMp("viejo", "authorized"));
    expect(r).toMatchObject({ ok: true, grantsAccess: false });
    expect(canceladas).toEqual(["mp-viejo"]);
    expect(viejo.status).toBe("canceled");
    expect(perfil).toMatchObject({ plan: "full", subscription_id: "mp-nuevo" });
  });
});

const plan = (clave: string, mensual: number, anual: number) => ({ clave, nombre: clave, dePago: mensual > 0, precioMensual: mensual, precioAnual: anual }) as Plan;
const PLANES = [plan("gratuito", 0, 0), plan("basico", 2990, 24990), plan("intermedio", 5990, 47990), plan("full", 10990, 87990)];

describe("lo que la app muestra para contratar", () => {
  const campana = { descuentoPct: 15, descuentoMeses: null } as Campana;
  it("el descuento fundador va solo en Full, y solo si le toca", () => {
    const con = planesParaContratar(PLANES, "gratuito", descuentoFundador(null, campana, { total: 50, ocupados: 1, quedan: 49 }), "2026-12-31");
    expect(con.map((p) => [p.clave, p.mensual.monto, p.anual.monto])).toEqual([["basico", 2990, 24990], ["intermedio", 5990, 47990], ["full", 9340, 74790]]);
    expect(con[2].mensual).toEqual({ monto: 9340, lista: 10990, alMes: 9340, descuento: "15% de descuento para siempre" });
    expect(con[0].mensual.descuento).toBeNull();
    const sin = planesParaContratar(PLANES, "gratuito", descuentoFundador(null, campana, { total: 50, ocupados: 50, quedan: 0 }), "2026-12-31");
    expect(sin[2].mensual).toEqual({ monto: 10990, lista: 10990, alMes: 10990, descuento: null });
  });
  it("el precio «al mes» del plan anual es el mismo que muestra la página de planes", () => {
    const con = planesParaContratar(PLANES, "gratuito", descuentoFundador(null, campana, null), "2026-12-31");
    expect(con.map((p) => p.anual.alMes)).toEqual([
      precioAlMes(PLANES[1], "yearly"), precioAlMes(PLANES[2], "yearly"), precioFundador(precioAlMes(PLANES[3], "yearly"), 15),
    ]);
    expect(con.map((p) => p.anual.alMes)).toEqual([2080, 4000, 6230]);
  });
  it("no ofrece el plan que ya tiene, ni nada a un administrador", () => {
    expect(planesParaContratar(PLANES, "basico", null, "2026-12-31").map((p) => p.clave)).toEqual(["intermedio", "full"]);
    expect(planesParaContratar(PLANES, "admin", null, "2026-12-31")).toEqual([]);
  });
  it("la suscripción: activa, cancelada con días pagados, o ninguna", () => {
    const f = { plan: "basico", status: "active", interval: "monthly", checkout_amount_clp: 2990, current_period_end: "2027-01-20T12:00:00Z", cancel_at: null };
    expect(suscripcionMovil(f, PLANES, "2026-12-31")).toMatchObject({ estado: "activa", periodo: "mensual", monto: 2990, hasta: "2027-01-20" });
    expect(suscripcionMovil({ ...f, status: "canceled", cancel_at: "2027-01-20T12:00:00Z" }, PLANES, "2026-12-31")).toMatchObject({ estado: "cancelada", hasta: "2027-01-20" });
    expect(suscripcionMovil({ ...f, status: "canceled", cancel_at: "2026-12-01T12:00:00Z" }, PLANES, "2026-12-31")).toBeNull();
    expect(suscripcionMovil({ ...f, status: "pending" }, PLANES, "2026-12-31")).toBeNull();
  });
});
