import "server-only";
import type { PaymentsConfig } from "@/shared/config/env";

const PAYMENTS_URL = "https://godonate.ru/v1/public/payments";
const LIVE_KEY_PREFIX = "gd_live_";
const REQUEST_TIMEOUT_MS = 10000;
const ERROR_BODY_LIMIT = 300;
const CHECKOUT_URL_HOLDERS = ["data", "payment"];

export class NotImplementedError extends Error {
  constructor(operation: string) {
    super(`GoDonate ${operation} is not implemented yet`);
    this.name = "NotImplementedError";
  }
}

export class PaymentProviderError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "PaymentProviderError";
    this.status = status;
  }
}

export type PaymentRequest = {
  orderId: string;
  packId: string;
  playerUuid: string;
  playerName: string;
  productId: string;
  productName: string;
  amountRub: number;
  returnUrl: string;
};

export type VerifiedNotification = {
  orderId: string;
  paymentId: string;
  paid: boolean;
  amountKopecks: number;
};

function field(value: unknown, key: string): unknown {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>)[key] : undefined;
}

function readCheckoutUrl(body: unknown): string | null {
  const candidates = [body, ...CHECKOUT_URL_HOLDERS.map((key) => field(body, key))];
  for (const candidate of candidates) {
    const url = field(candidate, "checkoutUrl");
    if (typeof url === "string" && url.startsWith("https://")) return url;
  }
  return null;
}

export async function requestPayment(config: PaymentsConfig, request: PaymentRequest): Promise<string> {
  if (config.apiKey.startsWith(LIVE_KEY_PREFIX)) {
    throw new NotImplementedError("live payments without notification verification");
  }

  const priceCents = Math.round(request.amountRub * 100);
  const response = await fetch(PAYMENTS_URL, {
    method: "POST",
    headers: { "X-API-Key": config.apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      storeId: config.storeId,
      amountCents: priceCents,
      currency: "RUB",
      items: [{ productId: request.productId, name: request.productName, priceCents, quantity: 1 }],
      customer: { nickname: request.playerName },
      externalOrderId: request.orderId,
      metadata: { packId: request.packId, playerUuid: request.playerUuid },
      returnUrl: request.returnUrl,
      failureUrl: request.returnUrl,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    const details = (await response.text().catch(() => "")).slice(0, ERROR_BODY_LIMIT);
    throw new PaymentProviderError(response.status, `GoDonate responded with ${response.status}: ${details}`);
  }

  const checkoutUrl = readCheckoutUrl(await response.json().catch(() => null));
  if (!checkoutUrl) {
    throw new PaymentProviderError(response.status, "GoDonate response has no checkout url");
  }
  return checkoutUrl;
}

export function verifyNotification(
  _config: PaymentsConfig,
  _rawBody: string,
  _headers: Headers,
): VerifiedNotification | null {
  throw new NotImplementedError("notification verification");
}
