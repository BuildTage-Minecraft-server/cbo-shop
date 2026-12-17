import "server-only";
import { z } from "zod";

const schema = z.object({
  SESSION_SECRET: z.string().min(32),
  DRASL_URL: z.string().url(),
  DRASL_ADMIN_TOKEN: z.string().min(1).optional(),
  ACCOUNT_REGISTER_POW_BITS: z.coerce.number().int().min(0).max(26).optional(),
  PAYMENT_API_URL: z.string().url().optional(),
  PAYMENT_API_KEY: z.string().min(1).optional(),
  PAYMENT_WEBHOOK_SECRET: z.string().min(1).optional(),
  GAME_API_URL: z.string().url().optional(),
  GAME_API_TOKEN: z.string().min(1).optional(),
  DATABASE_URL: z.string().min(1).optional(),
  PARTNER_ADMIN_TOKEN: z.string().min(16).optional(),
});

export type ServerEnv = z.infer<typeof schema>;

let cached: ServerEnv | undefined;

function definedEnv(): Record<string, string> {
  const entries = Object.entries(process.env).filter(
    (entry): entry is [string, string] => entry[1] !== undefined && entry[1] !== "",
  );
  return Object.fromEntries(entries);
}

export function serverEnv(): ServerEnv {
  if (cached) return cached;

  const parsed = schema.safeParse(definedEnv());
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Invalid server environment: ${fields}`);
  }

  cached = parsed.data;
  return cached;
}

export type PaymentsConfig = { apiUrl: string; apiKey: string; webhookSecret: string };

export function paymentsConfig(): PaymentsConfig | null {
  const env = serverEnv();
  if (!env.PAYMENT_API_URL || !env.PAYMENT_API_KEY || !env.PAYMENT_WEBHOOK_SECRET) return null;
  return {
    apiUrl: env.PAYMENT_API_URL.replace(/\/+$/, ""),
    apiKey: env.PAYMENT_API_KEY,
    webhookSecret: env.PAYMENT_WEBHOOK_SECRET,
  };
}

export type GameServerConfig = { url: string; token: string };

export function gameServerConfig(): GameServerConfig {
  const env = serverEnv();
  if (!env.GAME_API_URL || !env.GAME_API_TOKEN) {
    throw new Error("Game server API is not configured");
  }
  return { url: env.GAME_API_URL.replace(/\/+$/, ""), token: env.GAME_API_TOKEN };
}
