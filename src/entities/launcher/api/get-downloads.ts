import "server-only";
import { cache } from "react";
import { gameServer } from "@/shared/config";
import { classifyFile, compareVersions, parseManifest } from "../lib/parse-manifest";
import { probeInstaller, seriesInstaller } from "../lib/series";
import type { Manifest } from "../lib/parse-manifest";
import type { LauncherBuild, LauncherDownloads, LauncherPlatform } from "../model/types";

const MANIFESTS = ["latest.yml", "latest-mac.yml", "latest-linux.yml", "latest-linux-arm64.yml"] as const;
const PLATFORM_ORDER: readonly LauncherPlatform[] = ["windows", "mac-arm64", "mac-x64", "linux-x64", "linux-arm64"];
const REVALIDATE_SECONDS = 300;
const TIMEOUT_MS = 4000;

const COOLDOWN_MS = 60 * 1000;

type Source = { baseUrl: string; build: LauncherBuild };

const lastKnown = new Map<LauncherPlatform, Source>();
const cooldown = new Map<string, number>();

function launcherBases(): string[] {
  const all = [gameServer.launcherCdnUrl, ...gameServer.launcherCdnMirrorUrls].map((url) => `${url}/`);
  const bases = [...new Set(all)];
  const now = Date.now();
  const ready = bases.filter((base) => (cooldown.get(base) ?? 0) <= now);
  return ready.length > 0 ? ready : bases;
}

async function loadManifest(bases: readonly string[], name: string): Promise<{ baseUrl: string; manifest: Manifest } | null> {
  for (const baseUrl of bases) {
    try {
      const response = await fetch(`${baseUrl}${name}`, {
        next: { revalidate: REVALIDATE_SECONDS },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) {
        const manifest = parseManifest(await response.text());
        if (manifest) return { baseUrl, manifest };
        continue;
      }
      if (response.status >= 500) cooldown.set(baseUrl, Date.now() + COOLDOWN_MS);
    } catch {
      cooldown.set(baseUrl, Date.now() + COOLDOWN_MS);
    }
  }
  return null;
}

function toBuilds(baseUrl: string, manifest: Manifest): LauncherBuild[] {
  return manifest.files.flatMap((file) => {
    const platform = classifyFile(file.name);
    if (!platform) return [];
    return [
      {
        platform,
        version: manifest.version,
        fileName: file.name,
        url: `${baseUrl}${encodeURIComponent(file.name)}`,
        size: file.size,
      },
    ];
  });
}

async function toSeriesBuild({ baseUrl, build }: Source): Promise<LauncherBuild> {
  const series = seriesInstaller(build.fileName, build.version);
  if (!series) return build;

  const url = `${baseUrl}${encodeURIComponent(series.fileName)}`;
  const probe = await probeInstaller(url);
  if (!probe.exists) return build;

  return { ...build, version: series.version, fileName: series.fileName, url, size: probe.size };
}

export const getLauncherDownloads = cache(async (): Promise<LauncherDownloads> => {
  const bases = launcherBases();
  const manifests = await Promise.all(MANIFESTS.map((name) => loadManifest(bases, name)));

  for (const loaded of manifests) {
    if (!loaded) continue;
    for (const build of toBuilds(loaded.baseUrl, loaded.manifest)) {
      const known = lastKnown.get(build.platform);
      if (!known || compareVersions(build.version, known.build.version) >= 0) {
        lastKnown.set(build.platform, { baseUrl: loaded.baseUrl, build });
      }
    }
  }

  const latest = PLATFORM_ORDER.flatMap((platform) => {
    const source = lastKnown.get(platform);
    return source ? [source] : [];
  });
  const builds = await Promise.all(latest.map(toSeriesBuild));

  return { builds, fallbackUrl: gameServer.launcherUrl };
});
