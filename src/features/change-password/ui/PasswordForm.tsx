"use client";

import { useActionState } from "react";
import { cn } from "@/shared/lib";
import { Button } from "@/shared/ui";
import { changePasswordAction } from "../api/change-password";
import { initialPasswordState } from "../model/state";

const labelClass = "font-display text-sm font-medium uppercase tracking-wider text-muted";

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(changePasswordAction, initialPasswordState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2">
        <span className={labelClass}>Текущий пароль</span>
        <input name="current" type="password" autoComplete="current-password" required maxLength={256} className="field" />
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Новый пароль</span>
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} className="field" />
        <span className="text-xs leading-5 text-muted">Не короче 8 символов.</span>
      </label>

      <label className="flex flex-col gap-2">
        <span className={labelClass}>Повторите новый пароль</span>
        <input name="confirm" type="password" autoComplete="new-password" required minLength={8} maxLength={128} className="field" />
      </label>

      {state.message ? (
        <p role={state.ok ? "status" : "alert"} className={cn("text-sm", state.ok ? "text-hud-green" : "text-hud-red")}>
          {state.message}
        </p>
      ) : null}

      <Button type="submit" size="lg" icon="shield" disabled={pending} className="w-full sm:w-auto sm:self-start">
        {pending ? "Меняем..." : "Сменить пароль"}
      </Button>
    </form>
  );
}
