function fromEnv(name: string): string | null {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

function asLink(value: string | null): string | null {
  if (!value) return null;
  return /^https?:\/\//.test(value) || (value.startsWith("/") && !value.startsWith("//")) ? value : null;
}

function asAbsoluteUrl(value: string | null): string | null {
  return value && /^https?:\/\//.test(value) ? value.replace(/\/+$/, "") : null;
}

const version = fromEnv("SERVER_VERSION") ?? "1.20.1";
const accounts = fromEnv("DRASL_URL")?.replace(/\/+$/, "") ?? null;

export const gameServer = {
  address: fromEnv("SERVER_ADDRESS"),
  version,
  platform: `Minecraft ${version} (Forge)`,
  communityUrl: fromEnv("COMMUNITY_URL"),
  communityLabel: fromEnv("COMMUNITY_LABEL") ?? "Сообщество",
  launcherUrl: asLink(fromEnv("LAUNCHER_URL")),
  launcherCdnUrl: asAbsoluteUrl(fromEnv("LAUNCHER_CDN_URL")) ?? "https://cdn.nekrasovdev.space/launcher",
  launcherNote: fromEnv("LAUNCHER_NOTE"),
  registrationEnabled: fromEnv("DRASL_ADMIN_TOKEN") !== null,
  accountManagementEnabled: fromEnv("DRASL_ADMIN_TOKEN") !== null,
  profileStatsEnabled:
    fromEnv("GAME_PROFILE_ENABLED") === "true" && fromEnv("GAME_API_URL") !== null && fromEnv("GAME_API_TOKEN") !== null,
  accountsUrl: accounts,
};
