import { routes } from "@/shared/config";
import { ButtonLink, Container, SectionHeading } from "@/shared/ui";
import { MediaSlot } from "@/shared/ui/MediaSlot";

const shops = [
  {
    slot: "shops/coin",
    mediaLabel: "Скриншот: магазин за монеты",
    title: "Магазин за монеты",
    text: "Титулы и косметические скины. Ассортимент полки обновляется каждый день.",
  },
  {
    slot: "shops/donat",
    mediaLabel: "Скриншот: донат-магазин",
    title: "Донат-магазин",
    text: "Слоты наборов, код набора для друзей, темы меню и косметические скины.",
    action: true,
  },
] as const;

export function ShopsPreview() {
  return (
    <section id="shops">
      <Container className="py-12 md:py-20">
        <SectionHeading title="Магазины" />
        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-14">
          {shops.map((shop) => (
            <article key={shop.title} className="flex flex-col">
              <MediaSlot slot={shop.slot} alt={shop.mediaLabel} label={shop.mediaLabel} sizes="(min-width: 768px) 520px, 100vw" />
              <h3 className="mt-5 font-display text-2xl font-medium text-white">{shop.title}</h3>
              <p className="mt-2 flex-1 leading-7 text-body">{shop.text}</p>
              {"action" in shop ? (
                <div className="mt-5">
                  <ButtonLink href={routes.shop} variant="secondary" icon="cart">
                    Пополнить валюту
                  </ButtonLink>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
