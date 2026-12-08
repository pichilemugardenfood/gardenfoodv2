import { isBillingInterval, isPaidTier, type BillingInterval } from "./plans";
import type { SubscriptionStatus, SubscriptionStatusResult } from "./types";

export function preapprovalRecurrence(interval: BillingInterval, amount: number) {
  return {
    frequency: interval === "yearly" ? 12 : 1,
    frequency_type: "months",
    transaction_amount: amount,
    currency_id: "CLP",
  };
}

type SubscriptionDraft = {
  id: string;
  plan: string;
  interval: string;
  checkout_amount_clp: number | null;
  provider_subscription_id: string | null;
};

export function verifyPreapproval(draft: SubscriptionDraft, result: SubscriptionStatusResult) {
  const raw = result.raw as {
    id?: unknown;
    external_reference?: unknown;
    auto_recurring?: Partial<ReturnType<typeof preapprovalRecurrence>>;
  } | null | undefined;
  const { plan, interval, checkout_amount_clp: amount } = draft;
  if (
    !draft.provider_subscription_id ||
    raw?.id !== draft.provider_subscription_id ||
    raw.external_reference !== draft.id ||
    amount === null ||
    !Number.isInteger(amount) ||
    amount <= 0 ||
    !isPaidTier(plan) ||
    !isBillingInterval(interval)
  ) return null;

  const mapped = mapPreapprovalStatus(result.status);
  if (mapped.grantsAccess) {
    const expected = preapprovalRecurrence(interval, amount);
    const actual = raw.auto_recurring;
    if (
      actual?.transaction_amount !== expected.transaction_amount ||
      actual.currency_id !== expected.currency_id ||
      actual.frequency !== expected.frequency ||
      actual.frequency_type !== expected.frequency_type
    ) return null;
  }

  return { ...mapped, plan, interval, amount };
}

export interface PreapprovalMapping {
  sub: SubscriptionStatus;
  grantsAccess: boolean;
}

// Único mapeo MP preapproval → estado interno. Solo `authorized` concede
// acceso al plan; `pending` (checkout abandonado o trial futuro) queda como
// `trialing` sin conceder el tier pago.
export function mapPreapprovalStatus(mp: string): PreapprovalMapping {
  switch (mp) {
    case "authorized":
      return { sub: "active", grantsAccess: true };
    case "cancelled":
      return { sub: "canceled", grantsAccess: false };
    case "paused":
      return { sub: "inactive", grantsAccess: false };
    case "pending":
      return { sub: "trialing", grantsAccess: false };
    default:
      return { sub: "trialing", grantsAccess: false };
  }
}
