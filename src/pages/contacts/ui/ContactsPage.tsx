import type { ReactNode } from "react";
import { CURRENCY_PACKS } from "@/entities/currency-pack";
import { seller } from "@/shared/config";
import { formatNumber, formatRub } from "@/shared/lib";
import { Container, Panel } from "@/shared/ui";

const headingClass = "font-display text-3xl font-bold uppercase leading-tight tracking-wide text-white";
const rowClass = "grid gap-1 px-5 py-4 sm:grid-cols-[200px_1fr] sm:gap-4";
const labelClass = "font-display text-base uppercase tracking-wider text-muted";

export function ContactsPage() {
  const rows: ReadonlyArray<{ label: string; value: ReactNode }> = [
    { label: "Исполнитель", value: seller.fullName },
    { label: "Статус", value: seller.status },
    { label: "ИНН", value: seller.inn },
    {
      label: "Электронная почта",
      value: (
        <a href={`mailto:${seller.email}`} className="text-accent underline underline-offset-4">
          {seller.email}
        </a>
      ),
    },
    { label: "Телефон", value: seller.phone },
    { label: "Поддержка", value: seller.supportHours },
  ];

  return (
    <Container className="py-12 md:py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-4xl font-bold uppercase leading-tight tracking-wide text-white sm:text-5xl">
          Контакты и реквизиты
        </h1>
        <p className="mt-6 text-lg leading-8 text-body">
          По вопросам оплаты, начисления игровой валюты и возвратов пишите на электронную почту. В обращении укажите ник,
          дату, время и сумму платежа, так ответ будет быстрее.
        </p>

        <Panel className="mt-8">
          <dl className="divide-y divide-line">
            {rows.map((row) => (
              <div key={row.label} className={rowClass}>
                <dt className={labelClass}>{row.label}</dt>
                <dd className="text-white">{row.value}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <h2 className={`mt-12 ${headingClass}`}>Тарифы</h2>
        <p className="mt-4 text-body">
          Стоимость пакетов игровой валюты сервера. Цены указаны в рублях, НДС не облагается. Оплата проходит на
          странице магазина.
        </p>

        <Panel className="mt-6">
          <dl className="divide-y divide-line">
            {CURRENCY_PACKS.map((pack) => (
              <div key={pack.id} className={rowClass}>
                <dt className={labelClass}>{formatNumber(pack.amount)} ед.</dt>
                <dd className="text-white">{formatRub(pack.priceRub)}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </Container>
  );
}
