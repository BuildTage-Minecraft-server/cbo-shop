import { Container, Panel, PixelIcon, SectionHeading } from "@/shared/ui";
import type { Accent, IconName } from "@/shared/ui";
import { MediaSlot } from "@/shared/ui/MediaSlot";

type Mode = {
  slot: string;
  title: string;
  tag: string;
  text: string;
  icon: IconName;
  accent: Accent;
};

const pvpModes: readonly Mode[] = [
  {
    slot: "modes/team",
    title: "Командный бой",
    tag: "Команда на команду",
    text: "Красные против синих. Метки и контуры союзников помогают играть слаженно.",
    icon: "user",
    accent: "red",
  },
  {
    slot: "modes/capture",
    title: "Захват точек",
    tag: "Контроль карты",
    text: "Захватывайте точки и не отдавайте их врагу.",
    icon: "target",
    accent: "yellow",
  },
  {
    slot: "modes/ffa",
    title: "Все против всех",
    tag: "Каждый сам за себя",
    text: "Каждый сам за себя. Союзников нет.",
    icon: "bolt",
    accent: "green",
  },
];

const coopModes: readonly Mode[] = [
  {
    slot: "modes/pve",
    title: "Туман и волны",
    tag: "Кооператив против зомби",
    text: "Между волнами ищите ящики с добычей, а надвигающийся туман загоняет вас в безопасную зону. Павших можно поднять.",
    icon: "shield",
    accent: "cyan",
  },
  {
    slot: "modes/zombies",
    title: "Зомби (классика)",
    tag: "Кооператив против зомби",
    text: "Раунд за раундом отбивайтесь от зомби, без тумана и безопасной зоны. Между раундами перезаряжайтесь и поднимайте павших.",
    icon: "bars",
    accent: "purple",
  },
];

function ModeCard({ mode, sizes }: { mode: Mode; sizes: string }) {
  return (
    <Panel as="article" accent={mode.accent} className="flex flex-col p-6">
      <MediaSlot
        slot={mode.slot}
        alt={`Режим «${mode.title}»`}
        label={`Скриншот: ${mode.title.toLowerCase()}`}
        glow={false}
        sizes={sizes}
        className="-mx-6 -mt-6 mb-6 w-[calc(100%+3rem)] max-w-none border-0 border-b"
      />
      <div className="flex h-7 items-center gap-3">
        <PixelIcon name={mode.icon} scale={3} className="tone-text" />
        <span className="font-display text-sm uppercase tracking-[0.14em] text-muted">{mode.tag}</span>
      </div>
      <h3 className="mt-4 font-display text-3xl font-semibold uppercase tracking-wide text-white">{mode.title}</h3>
      <p className="mt-3 leading-7 text-body">{mode.text}</p>
    </Panel>
  );
}

export function ModesPreview() {
  return (
    <section id="modes" className="border-t border-line">
      <Container className="py-12 md:py-20">
        <SectionHeading title="Пять режимов" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {pvpModes.map((mode) => (
            <ModeCard key={mode.title} mode={mode} sizes="(min-width: 768px) 360px, 100vw" />
          ))}
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {coopModes.map((mode) => (
            <ModeCard key={mode.title} mode={mode} sizes="(min-width: 768px) 540px, 100vw" />
          ))}
        </div>
      </Container>
    </section>
  );
}
