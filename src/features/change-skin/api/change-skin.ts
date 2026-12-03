"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/entities/session";
import { AdminApiError, removePlayerSkin, updatePlayerSkin } from "@/shared/api/auth-server";
import { gameServer, routes } from "@/shared/config";
import { readPngSize } from "@/shared/lib/png";
import { isSkinSize, SKIN_MAX_BYTES } from "@/shared/lib/skin";
import type { SkinModel } from "@/shared/lib/skin";
import { skinChanges } from "../lib/limits";
import type { SkinState } from "../model/state";

function failure(message: string): SkinState {
  return { ok: false, message };
}

function explain(error: unknown): string {
  if (error instanceof AdminApiError) {
    if (error.kind === "rejected") return "Сервер авторизации не принял файл. Нужен PNG-скин 64×64 или 64×32.";
    if (error.kind === "rate-limited") return "Слишком много попыток. Подождите немного и повторите.";
    if (error.kind === "not-found") return "Игрок не найден на сервере авторизации. Выйдите и войдите снова.";
    if (error.kind === "disabled") return "Смена скина пока недоступна.";
  }

  console.error("Skin update failed", error);
  return "Сервер авторизации сейчас недоступен. Попробуйте позже.";
}

export async function changeSkinAction(_previous: SkinState, formData: FormData): Promise<SkinState> {
  const session = await getSession();
  if (!session) {
    redirect(`${routes.login}?next=${encodeURIComponent(routes.profile)}`);
  }

  if (!gameServer.accountManagementEnabled) {
    return failure("Смена скина пока недоступна.");
  }

  const reset = formData.get("intent") === "reset";
  const model: SkinModel = formData.get("model") === "slim" ? "slim" : "classic";
  const file = formData.get("skin");

  let png: Uint8Array | undefined;
  if (!reset && file instanceof File && file.size > 0) {
    if (file.size > SKIN_MAX_BYTES) {
      return failure("Файл больше 128 КБ.");
    }

    png = new Uint8Array(await file.arrayBuffer());
    const size = readPngSize(png);
    if (!size || !isSkinSize(size.width, size.height)) {
      return failure("Нужен PNG 64×64 или 64×32 пикселя.");
    }
  }

  if (!skinChanges.take(session.uuid)) {
    return failure("Слишком много изменений. Подождите немного и повторите.");
  }

  try {
    if (reset) {
      await removePlayerSkin(session.uuid);
    } else {
      await updatePlayerSkin(session.uuid, { model, png });
    }
  } catch (error) {
    return failure(explain(error));
  }

  revalidatePath(routes.profile);
  return {
    ok: true,
    message: reset ? "Скин сброшен." : "Скин сохранён. В игре он появится при следующем входе на сервер.",
  };
}
