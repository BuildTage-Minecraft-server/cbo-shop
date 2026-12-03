import type { Partner, PartnerDashboard } from "@/entities/partner";
import type { PlayerAccount } from "@/shared/api/auth-server";
import type { GameProfile } from "@/shared/api/game-server";

export type AccountView = { kind: "off" } | { kind: "unavailable" } | { kind: "ready"; player: PlayerAccount };

export type StatsView =
  | { kind: "off" }
  | { kind: "unavailable" }
  | { kind: "empty" }
  | { kind: "ready"; profile: GameProfile };

export type PartnerView =
  | { kind: "off" }
  | { kind: "unavailable" }
  | { kind: "none" }
  | { kind: "active"; partner: Partner; dashboard: PartnerDashboard | null; link: string };
