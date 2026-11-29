import "server-only";
import { recallPayment } from "@/entities/payment";
import { getSession } from "@/entities/session";
import { getPaymentState } from "@/shared/api/payments";
import { paymentsConfig } from "@/shared/config/env";
import type { PaymentOutcome } from "../model/types";

export async function getPaymentOutcome(): Promise<PaymentOutcome> {
  const session = await getSession();
  if (!session) return "unknown";

  const paymentId = await recallPayment(session.uuid);
  if (!paymentId) return "unknown";

  try {
    const credentials = paymentsConfig();
    if (!credentials || credentials.testMode) return "unknown";

    return await getPaymentState(credentials, paymentId);
  } catch (error) {
    console.error("Failed to read the payment status", error);
    return "unknown";
  }
}
