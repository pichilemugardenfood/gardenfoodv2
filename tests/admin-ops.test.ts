import { describe, expect, it } from "vitest";

describe("admin ops — list users filtra plan", () => {
  it("isPaidTier", async () => {
    const { isPaidTier } = await import("@/lib/payments/plans");
    expect(isPaidTier("basico")).toBe(true);
    expect(isPaidTier("gratuito")).toBe(false);
    expect(isPaidTier("admin")).toBe(false);
  });
});
