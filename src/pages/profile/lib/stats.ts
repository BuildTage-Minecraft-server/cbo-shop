import type { GameProfile } from "@/shared/api/game-server";
import { formatNumber } from "@/shared/lib";

export function killDeathRatio({ kills, deaths }: Pick<GameProfile, "kills" | "deaths">): string {
  const ratio = deaths === 0 ? kills : kills / deaths;
  return ratio.toFixed(2).replace(".", ",");
}

export function winRate({ wins, matches }: Pick<GameProfile, "wins" | "matches">): number {
  return matches === 0 ? 0 : Math.round((wins / matches) * 100);
}

export function percentLabel(value: number | null | undefined): string {
  return value === null || value === undefined ? "н/д" : `${Math.round(value)}%`;
}

export function xpProgress({ xp, levelXp, nextLevelXp }: Pick<GameProfile, "xp" | "levelXp" | "nextLevelXp">): {
  percent: number;
  label: string;
} {
  if (nextLevelXp === null) return { percent: 100, label: `${formatNumber(xp)} XP` };

  const span = nextLevelXp - levelXp;
  const percent = span > 0 ? Math.min(100, Math.max(0, Math.round(((xp - levelXp) / span) * 100))) : 100;
  return { percent, label: `${formatNumber(xp)} / ${formatNumber(nextLevelXp)} XP` };
}

export function ratioPercent(value: number, total: number): number {
  return total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
}
