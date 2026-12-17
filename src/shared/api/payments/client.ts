import "server-only";
import type { PaymentsConfig } from "@/shared/config/env";
import { requestPayment, verifyNotification } from "./contract";
import { createOrderId, readOrderId } from "./order";

export type CheckoutInput = {
  amountRub: number;
  productName: string;
  note: string;
  packId: string;
  playerUuid: string;
  returnUrl: string;
};

export type PaymentNotification = {
  paymentId: string;
  paid: boolean;
  packId: string | null;
  playerUuid: string | null;
  amountKopecks: number;
};

export function createCheckoutUrl(config: PaymentsConfig, input: CheckoutInput): Promise<string> {
  return requestPayment(config, {
    orderId: createOrderId(input.packId, input.playerUuid),
    amountRub: input.amountRub,
    productName: input.productName,
    note: input.note,
    returnUrl: input.returnUrl,
  });
}

export function parseNotification(
  config: PaymentsConfig,
  rawBody: string,
  headers: Headers,
): PaymentNotification | null {
  const verified = verifyNotification(config, rawBody, headers);
  if (!verified) return null;

  const order = readOrderId(verified.orderId);
  return {
    paymentId: verified.paymentId,
    paid: verified.paid,
    packId: order?.packId ?? null,
    playerUuid: order?.playerUuid ?? null,
    amountKopecks: verified.amountKopecks,
  };
}
