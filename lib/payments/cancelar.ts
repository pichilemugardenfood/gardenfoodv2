import { cancelSubscription, mercadoPagoProvider } from "./mercadopago";

/** Cancela en Mercado Pago; si ya estaba cancelada está bien, porque rechaza cancelar dos veces. */
export async function cancelarSiSigue(preapprovalId: string): Promise<void> {
  try {
    await cancelSubscription(preapprovalId);
  } catch (err) {
    const { status } = await mercadoPagoProvider.getSubscriptionStatus(preapprovalId);
    if (status !== "cancelled") throw err;
  }
}
