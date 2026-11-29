import "server-only";
import { z } from "zod";

const hashAlgorithms = ["md5", "sha256", "sha512"] as const;

export type PaymentHashAlgorithm = (typeof hashAlgorithms)[number];

const schema = z.object({
  SESSION_SECRET: z.string().min(32),
  DRASL_URL: z.string().url(),
  DRASL_ADMIN_TOKEN: z.string().min(1).optional(),
  ACCOUNT_REGISTER_POW_BITS: z.coerce.number().int().min(0).max(26).optional(),
  PAYMENT_SHOP_ID: z.string().min(1).optional(),
  PAYMENT_PASSWORD_1: z.string().min(1).optional(),
  PAYMENT_PASSWORD_2: z.string().min(1).optional(),
  PAYMENT_HASH_ALGORITHM: z.enum(hashAlgorithms).default("sha256"),
  PAYMENT_TEST_MODE: z.enum(["true", "false"]).optional(),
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

export type PaymentsConfig = {
  shopId: string;
  password1: string;
  password2: string;
  algorithm: PaymentHashAlgorithm;
  testMode: boolean;
};

export function paymentsConfig(): PaymentsConfig | null {
  const env = serverEnv();
  if (!env.PAYMENT_SHOP_ID || !env.PAYMENT_PASSWORD_1 || !env.PAYMENT_PASSWORD_2) return null;
  return {
    shopId: env.PAYMENT_SHOP_ID,
    password1: env.PAYMENT_PASSWORD_1,
    password2: env.PAYMENT_PASSWORD_2,
    algorithm: env.PAYMENT_HASH_ALGORITHM,
    testMode: env.PAYMENT_TEST_MODE === "true",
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
