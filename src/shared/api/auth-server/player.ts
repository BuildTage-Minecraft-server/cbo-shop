import "server-only";
import { z } from "zod";
import type { SkinModel } from "@/shared/lib/skin";
import { adminRequest } from "./admin-request";

export type PlayerAccount = {
  uuid: string;
  userUuid: string;
  name: string;
  createdAt: Date | null;
  skinUrl: string | null;
  skinModel: SkinModel;
};

const playerSchema = z.object({
  uuid: z.string(),
  userUuid: z.string(),
  name: z.string(),
  createdAt: z.string().nullish(),
  skinUrl: z
    .string()
    .url()
    .refine((value) => /^https?:\/\//i.test(value))
    .nullish(),
  skinModel: z.string().nullish(),
});

function playerPath(uuid: string): string {
  return `/players/${encodeURIComponent(uuid)}`;
}

export async function getPlayer(uuid: string): Promise<PlayerAccount> {
  const response = await adminRequest(playerPath(uuid));
  const data = playerSchema.parse(await response.json());
  const createdAt = data.createdAt ? new Date(data.createdAt) : null;

  return {
    uuid: data.uuid,
    userUuid: data.userUuid,
    name: data.name,
    createdAt: createdAt && !Number.isNaN(createdAt.getTime()) ? createdAt : null,
    skinUrl: data.skinUrl ?? null,
    skinModel: data.skinModel === "slim" ? "slim" : "classic",
  };
}

export async function updatePlayerSkin(uuid: string, input: { model: SkinModel; png?: Uint8Array }): Promise<void> {
  await adminRequest(playerPath(uuid), {
    method: "PATCH",
    body: {
      skinModel: input.model,
      ...(input.png ? { skinBase64: Buffer.from(input.png).toString("base64") } : {}),
    },
  });
}

export async function removePlayerSkin(uuid: string): Promise<void> {
  await adminRequest(playerPath(uuid), { method: "PATCH", body: { deleteSkin: true } });
}
