import "server-only";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import type { PaymentHashAlgorithm, PaymentsConfig } from "@/shared/config/env";

const CHECKOUT_URL = "https://auth.robokassa.ru/Merchant/Index.aspx";
const STATE_URL = "https://auth.robokassa.ru/Merchant/WebService/Service.asmx/OpStateExt";
const CUSTOM_FIELD_PREFIX = "Shp_";
const MAX_DESCRIPTION_LENGTH = 100;
const MIN_INVOICE_ID = 2 ** 32;
const MAX_INVOICE_ID = 2 ** 48;
const STATE_PAID = 100;
const STATES_CANCELED = new Set([10, 60]);
const RESULT_OK = 0;
const RESULT_NOT_FOUND = 3;

export type PaymentState = "paid" | "pending" | "canceled";

export type CheckoutInput = {
  amountRub: number;
  description: string;
  fields: Record<string, string>;
};

export type Checkout = {
  invoiceId: string;
  url: string;
};

export type ResultNotification = {
  invoiceId: string;
  outSum: string;
  fields: Record<string, string>;
};

export class PaymentProviderError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "PaymentProviderError";
    this.status = status;
  }
}

function digest(algorithm: PaymentHashAlgorithm, parts: readonly string[]): string {
  return createHash(algorithm).update(parts.join(":")).digest("hex");
}

function customParts(fields: Record<string, string>): string[] {
  return Object.keys(fields)
    .sort()
    .map((key) => `${key}=${fields[key]}`);
}

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createCheckout(config: PaymentsConfig, input: CheckoutInput): Checkout {
  const invoiceId = String(randomInt(MIN_INVOICE_ID, MAX_INVOICE_ID));
  const outSum = input.amountRub.toFixed(2);

  const custom: Record<string, string> = {};
  for (const [key, value] of Object.entries(input.fields)) {
    custom[`${CUSTOM_FIELD_PREFIX}${key}`] = value;
  }

  const signature = digest(config.algorithm, [
    config.shopId,
    outSum,
    invoiceId,
    config.password1,
    ...customParts(custom),
  ]);

  const params = new URLSearchParams({
    MerchantLogin: config.shopId,
    OutSum: outSum,
    InvId: invoiceId,
    Description: input.description.slice(0, MAX_DESCRIPTION_LENGTH),
    SignatureValue: signature,
    Culture: "ru",
    ...custom,
  });
  if (config.testMode) params.set("IsTest", "1");

  return { invoiceId, url: `${CHECKOUT_URL}?${params.toString()}` };
}

export function parseResultNotification(
  config: PaymentsConfig,
  params: URLSearchParams,
): ResultNotification | null {
  const outSum = params.get("OutSum");
  const invoiceId = params.get("InvId");
  const received = params.get("SignatureValue");
  if (!outSum || !invoiceId || !received) return null;

  const custom: Record<string, string> = {};
  for (const [key, value] of params) {
    if (key.startsWith(CUSTOM_FIELD_PREFIX)) custom[key] = value;
  }

  const expected = digest(config.algorithm, [outSum, invoiceId, config.password2, ...customParts(custom)]);
  if (!safeEqual(expected, received.toLowerCase())) return null;

  const fields: Record<string, string> = {};
  for (const [key, value] of Object.entries(custom)) {
    fields[key.slice(CUSTOM_FIELD_PREFIX.length)] = value;
  }

  return { invoiceId, outSum, fields };
}

function readCode(xml: string, section: string): number | null {
  const match = new RegExp(`<${section}>[\\s\\S]*?<Code>(\\d+)</Code>`).exec(xml);
  return match ? Number(match[1]) : null;
}

export async function getPaymentState(config: PaymentsConfig, invoiceId: string): Promise<PaymentState> {
  const query = new URLSearchParams({
    MerchantLogin: config.shopId,
    InvoiceID: invoiceId,
    Signature: digest(config.algorithm, [config.shopId, invoiceId, config.password2]),
  });

  const response = await fetch(`${STATE_URL}?${query.toString()}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    throw new PaymentProviderError(response.status, `Payment provider responded with ${response.status}`);
  }

  const xml = await response.text();
  const result = readCode(xml, "Result");
  if (result === RESULT_NOT_FOUND) return "canceled";
  if (result !== RESULT_OK) {
    throw new PaymentProviderError(200, `Payment provider returned result code ${result ?? "none"}`);
  }

  const state = readCode(xml, "State");
  if (state === STATE_PAID) return "paid";
  if (state !== null && STATES_CANCELED.has(state)) return "canceled";
  return "pending";
}
