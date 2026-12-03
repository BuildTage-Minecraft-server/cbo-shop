import "server-only";
import { z } from "zod";
import { AdminApiError, adminRequest } from "./admin-request";
import { authenticateAccount, AuthError } from "./authenticate";
import { getPlayer } from "./player";

export type PasswordChangeErrorKind = "wrong-password" | "invalid-password" | "rate-limited" | "disabled" | "unavailable";

export class PasswordChangeError extends Error {
  readonly kind: PasswordChangeErrorKind;

  constructor(kind: PasswordChangeErrorKind, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "PasswordChangeError";
    this.kind = kind;
  }
}

const userSchema = z.object({ username: z.string().min(1) });

function userPath(userUuid: string): string {
  return `/users/${encodeURIComponent(userUuid)}`;
}

async function verifyCurrentPassword(username: string, password: string): Promise<void> {
  try {
    await authenticateAccount(username, password);
  } catch (error) {
    if (error instanceof AuthError && error.kind === "invalid-credentials") {
      throw new PasswordChangeError("wrong-password", "The current password is wrong", { cause: error });
    }
    if (error instanceof AuthError && error.kind === "rate-limited") {
      throw new PasswordChangeError("rate-limited", "The auth server is rate limiting sign-ins", { cause: error });
    }
    throw error;
  }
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

export async function changeAccountPassword(playerUuid: string, currentPassword: string, newPassword: string): Promise<void> {
  try {
    const player = await getPlayer(playerUuid);
    const response = await adminRequest(userPath(player.userUuid));
    const user = userSchema.parse(await response.json());

    await verifyCurrentPassword(user.username, currentPassword);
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
