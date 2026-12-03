import "server-only";
import { z } from "zod";
import { gameServerConfig } from "@/shared/config/env";

const counter = z.number().int().min(0);
const percent = z.number().min(0).max(100).nullish();

const profileSchema = z.object({
  level: z.number().int().min(1),
  rank: z.string().min(1).max(40),
  title: z.string().max(40).nullish(),
  xp: counter,
  levelXp: counter,
  nextLevelXp: counter.nullable(),
  balance: counter.nullish(),
  kills: counter,
  deaths: counter,
  matches: counter,
  wins: counter,
  accuracy: percent,
  headshotRate: percent,
  winStreak: counter.default(0),
  bestWinStreak: counter.default(0),
  titles: z.object({ unlocked: counter, total: counter }).nullish(),
  form: z.array(z.enum(["win", "draw", "loss"])).max(10).default([]),
  weapons: z
    .array(z.object({ name: z.string().min(1).max(40), kills: counter, accuracy: percent }))
    .max(5)
    .default([]),
});

export type GameProfile = z.infer<typeof profileSchema>;

export async function getGameProfile(playerUuid: string): Promise<GameProfile | null> {
  const { url, token } = gameServerConfig();

  const response = await fetch(`${url}/players/${encodeURIComponent(playerUuid)}/profile`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Game server answered the profile request with status ${response.status}`);
  }

  return profileSchema.parse(await response.json());
}
