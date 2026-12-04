import { SkinEditor } from "@/features/change-skin";
import { LogoutButton } from "@/features/sign-in";
import { partnerProgram, routes } from "@/shared/config";
import { ButtonLink, Container } from "@/shared/ui";
import type { AccountView, StatsView } from "../model/types";
import { ChangePasswordPanel } from "./ChangePasswordPanel";
import { GameStats } from "./GameStats";
import { PlayerCard } from "./PlayerCard";

type Props = {
  name: string;
  account: AccountView;
  stats: StatsView;
};

export function ProfileView({ name, account, stats }: Props) {
  const player = account.kind === "ready" ? account.player : null;

  return (
    <Container className="py-10 md:py-14">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line-strong pb-5">
        <div>
          <h1 className="font-display text-4xl font-bold uppercase leading-none tracking-wide text-white sm:text-5xl">
            Профиль
          </h1>
          <p className="mt-3 text-sm text-muted">Скин, пароль и статистика вашего аккаунта.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {partnerProgram.enabled ? (
            <ButtonLink href={routes.partner} icon="star" variant="secondary">
              Партнёрская программа
            </ButtonLink>
          ) : null}
          <LogoutButton variant="secondary" />
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
        <div className="lg:sticky lg:top-24">
          <SkinEditor
            name={name}
            skinUrl={player?.skinUrl ?? null}
            skinModel={player?.skinModel ?? "classic"}
            unavailable={account.kind !== "ready"}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <PlayerCard
            name={name}
            since={player?.createdAt ?? null}
            skinUrl={player?.skinUrl ?? null}
            stats={stats}
          />
          {stats.kind === "ready" ? <GameStats profile={stats.profile} /> : null}
          {account.kind === "off" ? null : <ChangePasswordPanel />}
        </div>
      </div>
    </Container>
  );
}
