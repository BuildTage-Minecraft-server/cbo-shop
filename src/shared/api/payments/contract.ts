import "server-only";
import type { PaymentsConfig } from "@/shared/config/env";

export class NotImplementedError extends Error {
  constructor(operation: string) {
    super(`GoDonate ${operation} is not implemented yet`);
    this.name = "NotImplementedError";
  }
}

export type PaymentRequest = {
  orderId: string;
  amountRub: number;
  productName: string;
  note: string;
  returnUrl: string;
};

export type VerifiedNotification = {
  orderId: string;
  paymentId: string;
  paid: boolean;
  amountKopecks: number;
};

export async function requestPayment(_config: PaymentsConfig, _request: PaymentRequest): Promise<string> {
  throw new NotImplementedError("payment creation");
}

export function verifyNotification(
  _config: PaymentsConfig,
  _rawBody: string,
  _headers: Headers,
): VerifiedNotification | null {
  throw new NotImplementedError("notification verification");
}
