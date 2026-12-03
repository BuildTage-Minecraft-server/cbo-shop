import { cn, formatNumber } from "@/shared/lib";
import type { GameProfile } from "@/shared/api/game-server";
import { percentLabel, ratioPercent } from "../lib/stats";

const SLOTS = 10;
const headingClass = "font-display text-xl font-semibold uppercase tracking-wide text-white";

const RESULTS = {
  win: { letter: "В", label: "Победа", className: "bg-hud-green text-ink" },
  draw: { letter: "Н", label: "Ничья", className: "bg-muted text-ink" },
  loss: { letter: "П", label: "Поражение", className: "bg-hud-red text-ink" },
} as const;

export function GameStats({ profile }: { profile: GameProfile }) {
  const titles = profile.titles ?? null;

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <section className="card p-6">
        <h2 className={headingClass}>Любимое оружие</h2>
        {profile.weapons.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Данных об оружии пока нет.</p>
        ) : (
          <table className="mt-4 w-full text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>
                <th scope="col" className="pb-2 font-normal">
                  Оружие
                </th>
                <th scope="col" className="pb-2 text-right font-normal">
                  Убийства
                </th>
                <th scope="col" className="pb-2 text-right font-normal">
                  Точность
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line border-t border-line">
              {profile.weapons.map((weapon) => (
                <tr key={weapon.name}>
                  <th scope="row" className="py-3 pr-3 font-normal text-white">
                    {weapon.name}
                  </th>
                  <td className="py-3 text-right font-display text-lg text-hud-green">{formatNumber(weapon.kills)}</td>
                  <td className="py-3 text-right font-display text-lg text-hud-cyan">{percentLabel(weapon.accuracy)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card p-6">
        <h2 className={headingClass}>Форма</h2>
        <ol aria-label="Результаты последних матчей, от новых к старым" className="mt-4 grid grid-cols-10 gap-1.5">
          {Array.from({ length: SLOTS }, (_, index) => {
            const result = profile.form[index];
            if (!result) {
              return <li key={index} aria-hidden="true" className="aspect-square border border-line" />;
            }

            const view = RESULTS[result];
            return (
              <li
                key={index}
                className={cn("flex aspect-square items-center justify-center font-display text-sm font-semibold", view.className)}
              >
                <span aria-hidden="true">{view.letter}</span>
                <span className="sr-only">{view.label}</span>
              </li>
            );
          })}
        </ol>

        <dl className="mt-5 space-y-2 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted">Серия побед</dt>
            <dd className="font-display text-lg text-hud-green">{formatNumber(profile.winStreak)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted">Лучшая серия</dt>
            <dd className="font-display text-lg text-white">{formatNumber(profile.bestWinStreak)}</dd>
          </div>
        </dl>

        {titles ? (
          <div className="mt-5">
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <p className="text-muted">Титулы</p>
              <p className="font-display text-lg text-hud-yellow">
                {formatNumber(titles.unlocked)} / {formatNumber(titles.total)}
              </p>
            </div>
            <div
              role="progressbar"
              aria-label="Открытые титулы"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={ratioPercent(titles.unlocked, titles.total)}
              className="mt-2 h-1.5 bg-line"
            >
              <div className="h-full bg-hud-yellow" style={{ width: `${ratioPercent(titles.unlocked, titles.total)}%` }} />
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
