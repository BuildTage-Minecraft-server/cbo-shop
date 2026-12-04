import "server-only";
import { getPlayer } from "@/shared/api/auth-server";
import { getGameProfile } from "@/shared/api/game-server";
import { gameServer } from "@/shared/config";
import type { AccountView, StatsView } from "../model/types";

export async function loadAccount(uuid: string): Promise<AccountView> {
  if (!gameServer.accountManagementEnabled) return { kind: "off" };

  try {
    return { kind: "ready", player: await getPlayer(uuid) };
  } catch (error) {
    console.error("Failed to load the player account", error);
    return { kind: "unavailable" };
  }
}

export async function loadStats(uuid: string): Promise<StatsView> {
  if (!gameServer.profileStatsEnabled) return { kind: "off" };

  try {
    const profile = await getGameProfile(uuid);
    return profile ? { kind: "ready", profile } : { kind: "empty" };
  } catch (error) {
    console.error("Failed to load the game profile", error);
    return { kind: "unavailable" };
  }
}
