import "server-only";
import { createRateLimiter } from "@/shared/lib/rate-limit";

export const registrationAttempts = createRateLimiter("sign-up-attempts", 10, 15 * 60 * 1000);
export const registrationsCreated = createRateLimiter("sign-up-created", 5, 60 * 60 * 1000);
