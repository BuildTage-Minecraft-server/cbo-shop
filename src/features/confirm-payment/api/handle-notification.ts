import "server-only";
import { findPack } from "@/entities/currency-pack";
import { recordCommission } from "@/entities/partner";
import { claimPayment, markPaymentCredited, releasePayment } from "@/entities/payment";
import { creditCurrency } from "@/shared/api/game-server";
import { parseResultNotification } from "@/shared/api/payments";
import { paymentsConfig } from "@/shared/config/env";
import { isUuid } from "@/shared/lib";
import { BodyTooLargeError, readBodyText } from "@/shared/lib/read-body";

const MAX_BODY_BYTES = 16 * 1024;

function acknowledge(invoiceId: string): Response {
  return new Response(`OK${invoiceId}`, { status: 200, headers: { "Content-Type": "text/plain" } });
}

async function readParams(request: Request): Promise<URLSearchParams> {
  if (request.method === "GET") return new URL(request.url).searchParams;
  return new URLSearchParams(await readBodyText(request, MAX_BODY_BYTES));
}

export async function handlePaymentNotification(request: Request): Promise<Response> {
  const credentials = paymentsConfig();
  if (!credentials) {
    return new Response(null, { status: 503 });
  }

  let params: URLSearchParams;
  try {
    params = await readParams(request);
  } catch (error) {
    return new Response(null, { status: error instanceof BodyTooLargeError ? 413 : 400 });
  }

  const notification = parseResultNotification(credentials, params);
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

    const record = { paymentId: notification.invoiceId, playerUuid, paidKopecks: Math.round(paidRub * 100) };
    const claim = await claimPayment(record);
    if (claim === "busy") {
      return new Response(null, { status: 503, headers: { "Retry-After": "30" } });
    }

    if (claim === "claimed") {
      try {
        await creditCurrency({ paymentId: record.paymentId, playerUuid, amount: pack.amount });
      } catch (error) {
        await releasePayment(record.paymentId).catch((releaseError: unknown) => {
          console.error("Failed to release a payment claim", releaseError);
        });
        throw error;
      }
      await markPaymentCredited(record.paymentId);
    }

    await recordCommission(record);
    return acknowledge(notification.invoiceId);
  } catch (error) {
    console.error("Failed to process a payment notification", error);
    return new Response(null, { status: 500 });
  }
}