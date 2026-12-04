import "server-only";
import { AdminApiError, adminRequest } from "./admin-request";
import { getPlayer } from "./player";

export type PasswordChangeErrorKind = "invalid-password" | "rate-limited" | "disabled" | "unavailable";

export class PasswordChangeError extends Error {
  readonly kind: PasswordChangeErrorKind;

  constructor(kind: PasswordChangeErrorKind, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "PasswordChangeError";
    this.kind = kind;
  }
}

function userPath(userUuid: string): string {
  return `/users/${encodeURIComponent(userUuid)}`;
}

async function applyNewPassword(userUuid: string, password: string): Promise<void> {
  try {
    await adminRequest(userPath(userUuid), { method: "PATCH", body: { password } });
  } catch (error) {
    if (error instanceof AdminApiError && error.kind === "rejected") {
      throw new PasswordChangeError("invalid-password", "The auth server rejected the new password", { cause: error });
    }
    throw error;
  }
}

export async function changeAccountPassword(playerUuid: string, newPassword: string): Promise<void> {
  try {
    const player = await getPlayer(playerUuid);
    await applyNewPassword(player.userUuid, newPassword);
  } catch (error) {
    if (error instanceof PasswordChangeError) throw error;
    if (error instanceof AdminApiError && error.kind === "disabled") {
      throw new PasswordChangeError("disabled", error.message, { cause: error });
    }
    if (error instanceof AdminApiError && error.kind === "rate-limited") {
      throw new PasswordChangeError("rate-limited", error.message, { cause: error });
    }
    throw new PasswordChangeError("unavailable", "Password change failed", { cause: error });
  }
}
