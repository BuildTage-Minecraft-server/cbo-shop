import "server-only";
import { cookies } from "next/headers";

const COOKIE_NAME = "cbo_last_payment";
const MAX_AGE_SECONDS = 60 * 60 * 24;
const SEPARATOR = ":";
const PAYMENT_ID_PATTERN = /^\d+$/;

export async function rememberPayment(paymentId: string, playerUuid: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, `${paymentId}${SEPARATOR}${playerUuid}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function recallPayment(playerUuid: string): Promise<string | null> {
  const store = await cookies();
  const value = store.get(COOKIE_NAME)?.value;
  if (!value) return null;

  const [paymentId, owner] = value.split(SEPARATOR);
  if (!paymentId || !PAYMENT_ID_PATTERN.test(paymentId) || owner !== playerUuid) return null;
  return paymentId;
}
