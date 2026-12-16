import { describe, expect, it } from "vitest";

import { finDelAcceso } from "@/lib/payments/aplicar";

describe("cancelar una suscripción", () => {
  const ahora = Date.parse("2026-12-16T12:00:00Z");
  it("conserva el plan hasta el fin del período ya pagado", () => {
    expect(finDelAcceso("2027-01-16T12:00:00Z", ahora)).toBe("2027-01-16T12:00:00.000Z");
  });
  it("sin período o con el período vencido, baja ya", () => {
    expect(finDelAcceso(null, ahora)).toBeNull();
    expect(finDelAcceso("2026-12-01T00:00:00Z", ahora)).toBeNull();
    expect(finDelAcceso("no es fecha", ahora)).toBeNull();
  });
});
