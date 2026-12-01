import { readBodyText } from "@/shared/lib/read-body";

export function jsonReply(status: number, body: Record<string, unknown>): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function codeReply(status: number, code: string): Response {
  return jsonReply(status, { code });
}

export async function readJsonBody(request: Request, maxLength: number): Promise<unknown> {
  const raw = await readBodyText(request, maxLength).catch(() => "");
  if (raw.length === 0) return undefined;

  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}