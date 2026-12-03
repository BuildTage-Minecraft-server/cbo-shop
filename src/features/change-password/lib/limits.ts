import "server-only";
import { createRateLimiter } from "@/shared/lib/rate-limit";

export const passwordAttempts = createRateLimiter("password-change-attempts", 5, 15 * 60 * 1000);
