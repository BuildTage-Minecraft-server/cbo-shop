import type { ComponentProps } from "react";
import { Button } from "@/shared/ui";
import { logoutAction } from "../api/logout";

type Props = {
  variant?: ComponentProps<typeof Button>["variant"];
  className?: string;
};

export function LogoutButton({ variant = "ghost", className }: Props) {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant={variant} className={className}>
        Выйти
      </Button>
    </form>
  );
}
