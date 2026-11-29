import "server-only";
import { findPack } from "@/entities/currency-pack";
import { recordCommission } from "@/entities/partner";
import { creditCurrency } from "@/shared/api/game-server";
import { parseResultNotification } from "@/shared/api/payments";
import { paymentsConfig } from "@/shared/config/env";
import { isUuid } from "@/shared/lib";

function acknowledge(invoiceId: string): Response {
  return new Response(`OK${invoiceId}`, { status: 200, headers: { "Content-Type": "text/plain" } });
}

async function readParams(request: Request): Promise<URLSearchParams> {
  if (request.method === "GET") return new URL(request.url).searchParams;
  return new URLSearchParams(await request.text().catch(() => ""));
}

export async function handlePaymentNotification(request: Request): Promise<Response> {
  const credentials = paymentsConfig();
  if (!credentials) {
    return new Response(null, { status: 503 });
  }

  const notification = parseResultNotification(credentials, await readParams(request));
  if (!notification) {
    return new Response(null, { status: 400 });
  }

  try {
    const pack = findPack(notification.fields.pack);
    const playerUuid = notification.fields.player;
    const paidRub = Number(notification.outSum);

    if (!pack || !playerUuid || !isUuid(playerUuid) || paidRub !== pack.priceRub) {
      console.error("Payment with inconsistent data was skipped", notification.invoiceId);
      return acknowledge(notification.invoiceId);
    }

    await creditCurrency({ paymentId: notification.invoiceId, playerUuid, amount: pack.amount });
    await recordCommission({
      paymentId: notification.invoiceId,
      playerUuid,
      paidKopecks: Math.round(paidRub * 100),
    });
    return acknowledge(notification.invoiceId);
  } catch (error) {
    console.error("Failed to process a payment notification", error);
    return new Response(null, { status: 500 });
  }
}
