import { SkinEditor } from "@/features/change-skin";
import { LogoutButton } from "@/features/sign-in";
import { Container } from "@/shared/ui";
import type { AccountView, PartnerView, StatsView } from "../model/types";
import { ChangePasswordPanel } from "./ChangePasswordPanel";
import { GameStats } from "./GameStats";
import { PartnerCard } from "./PartnerCard";
import { PlayerCard } from "./PlayerCard";

type Props = {
  name: string;
  uuid: string;
  account: AccountView;
  stats: StatsView;
  partner: PartnerView;
};

export function ProfileView({ name, uuid, account, stats, partner }: Props) {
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
        <LogoutButton variant="secondary" />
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
            uuid={uuid}
            since={player?.createdAt ?? null}
            skinUrl={player?.skinUrl ?? null}
            stats={stats}
          />
          {stats.kind === "ready" ? <GameStats profile={stats.profile} /> : null}
          {account.kind === "off" && partner.kind === "off" ? null : (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              {account.kind === "off" ? null : <ChangePasswordPanel />}
              {partner.kind === "off" ? null : <PartnerCard view={partner} />}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
