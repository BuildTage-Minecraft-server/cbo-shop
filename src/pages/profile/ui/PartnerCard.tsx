import { formatNumber, formatRubPrecise } from "@/shared/lib";
import { partnerProgram, routes } from "@/shared/config";
import { ButtonLink, CopyField, Panel } from "@/shared/ui";
import type { PartnerView } from "../model/types";

const headingClass = "font-display text-2xl font-semibold uppercase tracking-wide text-white";

export function PartnerCard({ view }: { view: Exclude<PartnerView, { kind: "off" }> }) {
  return (
    <Panel accent="cyan" className="p-6">
      <h2 className={headingClass}>Партнёрская программа</h2>

      {view.kind === "active" ? (
        <>
          <p className="mt-3 leading-7 text-body">
            Ваш код: <span className="text-white">{view.partner.code}</span>. Процент с покупок: {view.partner.rateBps / 100}%.
          </p>
          <div className="mt-4">
            <CopyField label="Ваша ссылка" value={view.link} />
          </div>
          {view.dashboard ? (
            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="card px-4 py-3">
                <dt className="text-xs text-muted">Привлечено игроков</dt>
                <dd className="mt-1 font-display text-2xl font-semibold tracking-wide text-white">
                  {formatNumber(view.dashboard.referrals)}
                </dd>
              </div>
              <div className="card px-4 py-3">
                <dt className="text-xs text-muted">Доступно к выплате</dt>
                <dd className="mt-1 font-display text-2xl font-semibold tracking-wide text-hud-green">
                  {formatRubPrecise(view.dashboard.availableKopecks / 100)}
                </dd>
              </div>
            </dl>
          ) : null}
          <ButtonLink href={routes.partner} variant="secondary" className="mt-6">
            Открыть кабинет
          </ButtonLink>
        </>
      ) : view.kind === "none" ? (
        <>
          <p className="mt-3 leading-7 text-body">
            Приводите игроков по своей ссылке и получайте {partnerProgram.commissionPercent}% с их покупок игровой валюты.
          </p>
          <ButtonLink href={routes.partner} icon="star" className="mt-6">
            Получить ссылку
          </ButtonLink>
        </>
      ) : (
        <>
          <p className="mt-3 leading-7 text-body">Данные программы временно недоступны. Попробуйте обновить страницу позже.</p>
          <ButtonLink href={routes.partner} variant="secondary" className="mt-6">
            Открыть кабинет
          </ButtonLink>
        </>
      )}
    </Panel>
  );
}
