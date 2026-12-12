import "server-only";
import { hasCreditedPaymentSince, recallCheckout } from "@/entities/payment";
import { getSession } from "@/entities/session";
import type { PaymentOutcome } from "../model/types";

export async function getPaymentOutcome(): Promise<PaymentOutcome> {
  const session = await getSession();
  if (!session) return "unknown";

  const startedAt = await recallCheckout(session.uuid);
  if (startedAt === null) return "unknown";

  try {
    const credited = await hasCreditedPaymentSince(session.uuid, startedAt);
    if (credited === null) return "unknown";
    return credited ? "paid" : "pending";
  } catch (error) {
    console.error("Failed to read the payment status", error);
    return "unknown";
  }
}
