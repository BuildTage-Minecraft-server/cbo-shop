import "server-only";
import { randomBytes } from "node:crypto";
import type { PaymentsConfig } from "@/shared/config/env";
import { isUuid } from "@/shared/lib";
import { flattenFields, nestFields, sign, verify } from "./signature";
import type { Payload, PayloadValue } from "./signature";

const ORDER_SEPARATOR = "_";
const NONCE_BYTES = 6;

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
  status: string;
  packId: string | null;
  playerUuid: string | null;
  goodsKopecks: number;
  totalKopecks: number;
};

export function createCheckoutUrl(config: PaymentsConfig, input: CheckoutInput): string {
  const orderId = [randomBytes(NONCE_BYTES).toString("hex"), input.packId, input.playerUuid].join(ORDER_SEPARATOR);

  const payload: Payload = {
    do: "pay",
    order_id: orderId,
    products: [{ name: input.productName, price: input.amountRub.toFixed(2), quantity: "1" }],
    customer_extra: input.note,
    urlReturn: input.returnUrl,
    urlSuccess: input.returnUrl,
  };
  payload.signature = sign(payload, config.secretKey);

  const url = new URL(config.formUrl);
  url.search = new URLSearchParams(flattenFields(payload)).toString();
  return url.toString();
}

function text(value: PayloadValue | undefined): string {
  return typeof value === "string" ? value : "";
}

function toKopecks(value: string): number {
  const amount = Number(value);
  return value !== "" && Number.isFinite(amount) ? Math.round(amount * 100) : Number.NaN;
}

function sumGoods(products: PayloadValue | undefined): number {
  if (!Array.isArray(products)) return 0;

  let total = 0;
  for (const product of products) {
    if (typeof product !== "object" || Array.isArray(product)) return Number.NaN;
    total += toKopecks(text(product.price)) * Number(text(product.quantity));
  }
  return total;
}

function readOrder(orderNum: string): { packId: string; playerUuid: string } | null {
  const parts = orderNum.split(ORDER_SEPARATOR);
  if (parts.length !== 3 || !isUuid(parts[2])) return null;
  return { packId: parts[1], playerUuid: parts[2].toLowerCase() };
}

export function parseNotification(
  config: PaymentsConfig,
  entries: Iterable<readonly [string, string]>,
  signature: string | null,
): PaymentNotification | null {
  if (!signature) return null;

  const payload = nestFields(entries);
  if (!verify(payload, config.secretKey, signature)) return null;

  const order = readOrder(text(payload.order_num));
  return {
    paymentId: text(payload.order_id),
    status: text(payload.payment_status),
    packId: order?.packId ?? null,
    playerUuid: order?.playerUuid ?? null,
    goodsKopecks: sumGoods(payload.products),
    totalKopecks: toKopecks(text(payload.sum)),
  };
}
