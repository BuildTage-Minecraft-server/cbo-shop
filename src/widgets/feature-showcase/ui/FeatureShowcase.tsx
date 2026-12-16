import { cn } from "@/shared/lib";
import { Container } from "@/shared/ui";
import { MediaSlot } from "@/shared/ui/MediaSlot";

type Feature = {
  id: string;
  title: string;
  lead: string;
  points: readonly string[];
  mediaLabel: string;
};

const features: readonly Feature[] = [
  {
    id: "loadout",
    title: "Соберите своё оружие",
    lead: "Основное и запасное оружие, ближний бой, граната, броня и три перка.",
    points: [
      "Прицелы, рукояти и другие обвесы",
      "Делитесь сборкой по коду (копирование открывается в донат-шопе)",
      "Пять наборов, три из них бесплатные, менять их можно в лобби",
    ],
    mediaLabel: "Скриншот: экран снаряжения",
  },
  {
    id: "progress",
    title: "Опыт, звания и рейтинги",
    lead: "100 уровней и 21 звание, от «Новобранца» до «Легенды».",
    points: [
      "Ежедневные и еженедельные задания",
      "Рейтинги за неделю и месяц с призами",
      "Титулы за достижения",
      "Реплеи матчей: смотрите бой глазами любого игрока",
    ],
    mediaLabel: "Скриншот: профиль и звания",
  },
];

export function FeatureShowcase() {
  return (
    <>
      {features.map((feature, index) => (
        <section key={feature.id} id={feature.id}>
          <Container className="grid items-center gap-10 py-12 md:grid-cols-2 md:gap-16 md:py-20">
            <div className={cn(index % 2 === 1 && "md:order-last")}>
              <MediaSlot slot={`features/${feature.id}`} alt={feature.mediaLabel} label={feature.mediaLabel} />
            </div>
            <div>
              <h2 className="font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">{feature.title}</h2>
              <p className="mt-4 max-w-md text-lg leading-8 text-body">{feature.lead}</p>
              <ul className="mt-5 max-w-md list-disc space-y-2 pl-5 marker:text-muted">
                {feature.points.map((point) => (
                  <li key={point} className="pl-1 leading-7 text-body">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>
      ))}
    </>
  );
}
