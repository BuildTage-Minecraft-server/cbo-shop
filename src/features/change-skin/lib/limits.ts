import "server-only";
import { createRateLimiter } from "@/shared/lib/rate-limit";

export const skinChanges = createRateLimiter("skin-changes", 20, 10 * 60 * 1000);
