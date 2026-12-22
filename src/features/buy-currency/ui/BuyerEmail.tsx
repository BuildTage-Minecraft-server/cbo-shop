"use client";

import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const labelClass = "font-display text-sm font-medium uppercase tracking-wider text-muted";

type BuyerEmail = { email: string; valid: boolean; setEmail: (value: string) => void };

const BuyerEmailContext = createContext<BuyerEmail | null>(null);

export function BuyerEmailProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState("");
  const value: BuyerEmail = { email, valid: EMAIL_PATTERN.test(email.trim()), setEmail };

  return <BuyerEmailContext.Provider value={value}>{children}</BuyerEmailContext.Provider>;
}

export function useBuyerEmail(): BuyerEmail {
  const context = useContext(BuyerEmailContext);
  if (!context) {
    throw new Error("useBuyerEmail must be used inside BuyerEmailProvider");
  }
  return context;
}

export function BuyerEmailField() {
  const { email, setEmail } = useBuyerEmail();

  return (
    <div className="mt-4 border-l-2 border-accent bg-surface px-5 py-4">
      <label className="flex max-w-md flex-col gap-2">
        <span className={labelClass}>Email для чека</span>
        <input
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
          className="field"
        />
      </label>
      <p className="mt-3 text-xs leading-5 text-muted">
        Чтобы купить, укажите email: на него придёт чек об оплате. Адрес передаётся платёжному сервису и на сайте не
        сохраняется.
      </p>
    </div>
  );
}
