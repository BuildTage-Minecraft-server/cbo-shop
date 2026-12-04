import { CurrencyIcon } from "@/entities/currency-pack";
import { PlayerHead } from "@/entities/player";
import { gameServer, routes, siteConfig } from "@/shared/config";
import { formatDate, formatNumber } from "@/shared/lib";
import { ButtonLink, CopyField } from "@/shared/ui";
import type { Accent } from "@/shared/ui";
import { killDeathRatio, percentLabel, winRate, xpProgress } from "../lib/stats";
import type { StatsView } from "../model/types";

type Props = {
  name: string;
  since: Date | null;
  skinUrl: string | null;
  stats: StatsView;
};

function Tile({ tone, label, value }: { tone: Accent; label: string; value: string }) {
  return (
    <div
      className={`card tone-${tone} flex flex-col-reverse border-b-2 px-2 py-3 text-center`}
      style={{ borderBottomColor: "var(--accent)" }}
    >
      <dt className="mt-1 text-xs text-muted">{label}</dt>
      <dd className="tone-text font-display text-2xl font-semibold tracking-wide sm:text-3xl">{value}</dd>
    </div>
  );
}

export function PlayerCard({ name, since, skinUrl, stats }: Props) {
  const profile = stats.kind === "ready" ? stats.profile : null;
  const progress = profile ? xpProgress(profile) : null;

  return (
    <section className="card p-6 sm:p-8">
      <div className="flex items-center gap-4 border border-line-strong bg-surface-2 p-4 sm:gap-5 sm:p-5">
        <PlayerHead src={skinUrl} name={name} className="size-16 shrink-0 sm:size-20" />
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-muted">Ник</p>
          <h2 className="mt-1 break-words font-display text-4xl font-bold leading-none tracking-wide text-white sm:text-5xl">
            {name}
          </h2>
          {profile?.title ? <p className="mt-2 font-display text-xl tracking-wide text-gold">[{profile.title}]</p> : null}
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">{since ? `Игрок с ${formatDate(since)}` : "Аккаунт игрового сервера"}</p>

      {profile && progress ? (
        <>
          <div className="tone-green mt-6 flex items-center gap-4">
            <span
              className="flex size-14 shrink-0 items-center justify-center border-2 font-display text-3xl font-semibold text-white"
              style={{ borderColor: "var(--accent)" }}
            >
              {profile.level}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="font-display text-lg tracking-wide text-white">
                  Уровень {profile.level} <span className="tone-text">{profile.rank}</span>
                </p>
                <p className="text-xs text-muted">{progress.label}</p>
              </div>
              <div
                role="progressbar"
                aria-label="Опыт до следующего уровня"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress.percent}
                className="mt-2 h-2 bg-line"
              >
                <div className="h-full" style={{ width: `${progress.percent}%`, background: "var(--accent)" }} />
              </div>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
            <Tile tone="red" label="K/D" value={killDeathRatio(profile)} />
            <Tile tone="yellow" label="Винрейт" value={`${winRate(profile)}%`} />
            <Tile tone="cyan" label="Точность" value={percentLabel(profile.accuracy)} />
            <Tile tone="orange" label="Хедшоты" value={percentLabel(profile.headshotRate)} />
            <Tile tone="green" label="Убийства" value={formatNumber(profile.kills)} />
            <Tile tone="purple" label="Матчи" value={formatNumber(profile.matches)} />
          </dl>

          {profile.balance !== null && profile.balance !== undefined ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-line bg-surface-2 px-5 py-4">
              <div>
                <p className="text-xs text-muted">{siteConfig.currency.inGameName}</p>
                <p className="font-display text-3xl font-semibold tracking-wide text-white">{formatNumber(profile.balance)}</p>
              </div>
              <ButtonLink href={routes.shop} variant="secondary">
                <CurrencyIcon className="size-[18px] shrink-0" />
                Пополнить
              </ButtonLink>
            </div>
          ) : null}
        </>
      ) : null}

      {stats.kind === "empty" ? (
        <p className="mt-6 leading-7 text-body">Статистика появится после первого матча на сервере.</p>
      ) : null}
      {stats.kind === "unavailable" ? (
        <p className="mt-6 leading-7 text-body">Игровая статистика сейчас недоступна. Попробуйте обновить страницу позже.</p>
      ) : null}

      {gameServer.address ? (
        <div className="mt-6">
          <CopyField label="Адрес сервера" value={gameServer.address} />
        </div>
      ) : null}
    </section>
  );
}
