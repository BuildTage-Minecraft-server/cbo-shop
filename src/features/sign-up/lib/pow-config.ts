import "server-only";
import { serverEnv } from "@/shared/config/env";
import { deriveKey } from "./proof-of-work";

const DEFAULT_PROOF_OF_WORK_BITS = 20;

export function proofOfWorkBits(): number {
  return serverEnv().ACCOUNT_REGISTER_POW_BITS ?? DEFAULT_PROOF_OF_WORK_BITS;
}

export function proofOfWorkKey(): string | null {
  const secret = serverEnv().DRASL_ADMIN_TOKEN;
  return secret ? deriveKey(secret) : null;
}