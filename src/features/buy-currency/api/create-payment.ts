"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { findPack } from "@/entities/currency-pack";
import { attributeReferral } from "@/entities/partner";
import { rememberPayment } from "@/entities/payment";
import { getSession } from "@/entities/session";
import { createCheckout } from "@/shared/api/payments";
import type { Checkout } from "@/shared/api/payments";
import { routes, siteConfig } from "@/shared/config";
import { paymentsConfig } from "@/shared/config/env";
import type { BuyState } from "../model/state";

const schema = z.object({ packId: z.string().min(1) });

export async function createPaymentAction(_previous: BuyState, formData: FormData): Promise<BuyState> {
  const session = await getSession();
  if (!session) {
    redirect(`${routes.login}?next=${encodeURIComponent(routes.shop)}`);
  }

  const parsed = schema.safeParse({ packId: formData.get("packId") });
  const pack = parsed.success ? findPack(parsed.data.packId) : undefined;
  if (!pack) {
    return { error: "Пакет не найден. Обновите страницу и попробуйте снова." };
  }

  await attributeReferral(session.uuid);

  const credentials = paymentsConfig();
  if (!credentials) {
    return { error: "Приём платежей ещё подключается. Попробуйте позже." };
  }

  let checkout: Checkout;
  try {
    checkout = createCheckout(credentials, {
      amountRub: pack.priceRub,
      description: `${siteConfig.name}: игровая валюта, ${pack.amount} ед., аккаунт ${session.name}`,
      fields: { player: session.uuid, pack: pack.id },
    });
  } catch (error) {
    console.error("Failed to create a payment", error);
    return { error: "Не удалось создать платёж. Попробуйте ещё раз чуть позже." };
  }

  await rememberPayment(checkout.invoiceId, session.uuid);
  redirect(checkout.url);
}
