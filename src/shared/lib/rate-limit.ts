import "server-only";

type Entry = { count: number; resetAt: number };

const MAX_KEYS = 10_000;

const globalStore = globalThis as typeof globalThis & { cboRateLimits?: Map<string, Map<string, Entry>> };

function bucket(name: string): Map<string, Entry> {
  globalStore.cboRateLimits ??= new Map();

  let entries = globalStore.cboRateLimits.get(name);
  if (!entries) {
    entries = new Map();
    globalStore.cboRateLimits.set(name, entries);
  }
  return entries;
}

export type RateLimiter = {
  take(key: string): boolean;
  refund(key: string): void;
};

export function createRateLimiter(name: string, max: number, windowMs: number): RateLimiter {
  const entries = bucket(name);

  function live(key: string, now: number): Entry | undefined {
    const entry = entries.get(key);
    if (entry && entry.resetAt <= now) {
      entries.delete(key);
      return undefined;
    }
    return entry;
  }

  function makeRoom(now: number): void {
    for (const [key, entry] of entries) {
      if (entry.resetAt <= now) entries.delete(key);
    }
    while (entries.size >= MAX_KEYS) {
      const oldest = entries.keys().next();
      if (oldest.done) break;
      entries.delete(oldest.value);
    }
  }

  return {
    take(key) {
      const now = Date.now();
      const entry = live(key, now);
      if (entry) {
        if (entry.count >= max) return false;
        entry.count += 1;
        return true;
      }

      if (entries.size >= MAX_KEYS) makeRoom(now);
      entries.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    },
    refund(key) {
      const entry = live(key, Date.now());
      if (!entry) return;

      entry.count -= 1;
      if (entry.count <= 0) entries.delete(key);
    },
  };
}
