export type SkinState = {
  ok: boolean;
  message: string | null;
};

export const initialSkinState: SkinState = { ok: false, message: null };
