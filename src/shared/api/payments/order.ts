import "server-only";
import { randomBytes } from "node:crypto";
import { isUuid } from "@/shared/lib";

const SEPARATOR = "_";
const NONCE_BYTES = 6;

export type OrderRef = { packId: string; playerUuid: string };

export function createOrderId(packId: string, playerUuid: string): string {
  return [randomBytes(NONCE_BYTES).toString("hex"), packId, playerUuid].join(SEPARATOR);
}

export function readOrderId(orderId: string): OrderRef | null {
  const parts = orderId.split(SEPARATOR);
  if (parts.length !== 3 || !isUuid(parts[2])) return null;
  return { packId: parts[1], playerUuid: parts[2].toLowerCase() };
}
