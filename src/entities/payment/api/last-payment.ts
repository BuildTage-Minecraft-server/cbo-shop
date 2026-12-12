import "server-only";
import { cookies } from "next/headers";

const COOKIE_NAME = "cbo_last_checkout";
const MAX_AGE_SECONDS = 60 * 60 * 24;
const SEPARATOR = ":";
const TIMESTAMP_PATTERN = /^\d{10,16}$/;

export async function rememberCheckout(playerUuid: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, `${Date.now()}${SEPARATOR}${playerUuid}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function recallCheckout(playerUuid: string): Promise<number | null> {
  const store = await cookies();
  const value = store.get(COOKIE_NAME)?.value;
  if (!value) return null;

  const [startedAt, owner] = value.split(SEPARATOR);
  if (!startedAt || !TIMESTAMP_PATTERN.test(startedAt) || owner !== playerUuid) return null;
  return Number(startedAt);
}
