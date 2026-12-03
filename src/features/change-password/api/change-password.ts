"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/entities/session";
import { changeAccountPassword, PasswordChangeError } from "@/shared/api/auth-server";
import { gameServer, routes } from "@/shared/config";
import { passwordAttempts } from "../lib/limits";
import type { PasswordState } from "../model/state";

function text(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

function failure(message: string): PasswordState {
  return { ok: false, message };
}

export async function changePasswordAction(_previous: PasswordState, formData: FormData): Promise<PasswordState> {
  const session = await getSession();
  if (!session) {
    redirect(`${routes.login}?next=${encodeURIComponent(routes.profile)}`);
  }

  if (!gameServer.accountManagementEnabled) {
    return failure("Смена пароля пока недоступна.");
  }

  const current = text(formData.get("current"));
  const password = text(formData.get("password"));
  const confirm = text(formData.get("confirm"));

  if (current === "" || current.length > 256) {
    return failure("Введите текущий пароль.");
  }
  if (password.length < 8 || password.length > 128) {
    return failure("Новый пароль: от 8 до 128 символов.");
  }
  if (password !== confirm) {
    return failure("Пароли не совпадают.");
  }
  if (password === current) {
    return failure("Новый пароль совпадает с текущим.");
  }

  if (!passwordAttempts.take(session.uuid)) {
    return failure("Слишком много попыток. Подождите немного и повторите.");
  }

  try {
    await changeAccountPassword(session.uuid, current, password);
  } catch (error) {
    if (error instanceof PasswordChangeError) {
      if (error.kind === "wrong-password") return failure("Неверный текущий пароль.");
      if (error.kind === "invalid-password") return failure("Сервер авторизации не принял этот пароль. Придумайте другой.");
      if (error.kind === "rate-limited") return failure("Слишком много попыток. Подождите немного и повторите.");
      if (error.kind === "disabled") return failure("Смена пароля пока недоступна.");
    }

    console.error("Password change failed", error);
    return failure("Сервер авторизации сейчас недоступен. Попробуйте позже.");
  }

  passwordAttempts.refund(session.uuid);
  return { ok: true, message: "Пароль изменён. Используйте новый при следующем входе в лаунчер." };
}
