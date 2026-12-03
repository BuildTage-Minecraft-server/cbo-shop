import "server-only";
import { findPartnerByPlayer, getPartnerDashboard, referralPath } from "@/entities/partner";
import { getPlayer } from "@/shared/api/auth-server";
import { getGameProfile } from "@/shared/api/game-server";
import { gameServer, partnerProgram } from "@/shared/config";
import { siteUrl } from "@/shared/config/site-url";
import type { AccountView, PartnerView, StatsView } from "../model/types";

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

export async function loadPartner(uuid: string): Promise<PartnerView> {
  if (!partnerProgram.enabled) return { kind: "off" };

  try {
    const partner = await findPartnerByPlayer(uuid);
    if (!partner) return { kind: "none" };

    const dashboard = await getPartnerDashboard(partner).catch((error: unknown) => {
      console.error("Failed to load the partner summary", error);
      return null;
    });
    return { kind: "active", partner, dashboard, link: `${siteUrl()}${referralPath(partner.code)}` };
  } catch (error) {
    console.error("Failed to load the partner program state", error);
    return { kind: "unavailable" };
  }
}
