import "server-only";
import { createRateLimiter } from "@/shared/lib/rate-limit";

export const loginAttempts = createRateLimiter("sign-in-attempts", 10, 15 * 60 * 1000);
