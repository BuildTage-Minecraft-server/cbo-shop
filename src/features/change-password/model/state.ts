export type PasswordState = {
  ok: boolean;
  message: string | null;
};

export const initialPasswordState: PasswordState = { ok: false, message: null };
