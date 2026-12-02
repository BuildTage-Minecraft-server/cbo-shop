const PLAIN_VERSION = /^(\d+)\.(\d+)\.(\d+)$/;
const RECHECK_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 3000;

export type SeriesInstaller = { version: string; fileName: string };
export type InstallerProbe = { exists: boolean; size: number | null };

const probes = new Map<string, { probe: InstallerProbe; checkedAt: number }>();

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function seriesInstaller(fileName: string, version: string): SeriesInstaller | null {
  const parts = PLAIN_VERSION.exec(version);
  if (!parts || Number(parts[3]) === 0) return null;

  const pattern = new RegExp(`(?<![\\d.])${escapeRegExp(version)}(?!\\d)`, "g");
  if ((fileName.match(pattern) ?? []).length !== 1) return null;

  const baseVersion = `${parts[1]}.${parts[2]}.0`;
  return { version: baseVersion, fileName: fileName.replace(pattern, baseVersion) };
}

export async function probeInstaller(url: string): Promise<InstallerProbe> {
  const known = probes.get(url);
  if (known && Date.now() - known.checkedAt < RECHECK_MS) return known.probe;

  let probe: InstallerProbe | null = null;
  try {
    const response = await fetch(url, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (response.ok) {
      const length = Number(response.headers.get("content-length"));
      probe = { exists: true, size: Number.isFinite(length) && length > 0 ? length : null };
    } else if (response.status === 404 || response.status === 410) {
      probe = { exists: false, size: null };
    }
  } catch {
    probe = null;
  }

  const result = probe ?? known?.probe ?? { exists: false, size: null };
  probes.set(url, { probe: result, checkedAt: Date.now() });
  return result;
}
