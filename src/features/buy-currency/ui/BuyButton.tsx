"use client";

import { useActionState } from "react";
import { Button } from "@/shared/ui";
import { createPaymentAction } from "../api/create-payment";
import { initialBuyState } from "../model/state";
import { useBuyerEmail } from "./BuyerEmail";

export function BuyButton({ packId, label }: { packId: string; label: string }) {
  const [state, formAction, pending] = useActionState(createPaymentAction, initialBuyState);
  const { email, valid } = useBuyerEmail();

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="packId" value={packId} />
      <input type="hidden" name="email" value={email.trim()} />
      <Button type="submit" size="lg" icon="cart" disabled={pending || !valid} className="w-full">
        {pending ? "Создаём платёж..." : label}
      </Button>
      {state.error ? (
        <p role="alert" className="text-sm text-hud-red">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
