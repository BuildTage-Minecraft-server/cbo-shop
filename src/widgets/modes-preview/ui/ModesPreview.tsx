import { Container, PixelIcon, SectionHeading } from "@/shared/ui";
import type { Accent, IconName } from "@/shared/ui";
import { MediaSlot } from "@/shared/ui/MediaSlot";

type Mode = {
  slot: string;
  title: string;
  text: string;
  icon: IconName;
  accent: Accent;
};

const pvpModes: readonly Mode[] = [
  {
    slot: "modes/team",
    title: "Командный бой",
    text: "Красные против синих. Метки и контуры союзников помогают играть слаженно.",
    icon: "user",
    accent: "red",
  },
  {
    slot: "modes/capture",
    title: "Захват точек",
    text: "Захватывайте точки и не отдавайте их врагу.",
    icon: "target",
    accent: "yellow",
  },
  {
    slot: "modes/ffa",
    title: "Все против всех",
    text: "Каждый сам за себя. Союзников нет.",
    icon: "bolt",
    accent: "green",
  },
];

const coopModes: readonly Mode[] = [
  {
    slot: "modes/pve",
    title: "Туман и волны",
    text: "Между волнами ищите ящики с добычей, а надвигающийся туман загоняет вас в безопасную зону. Павших можно поднять.",
    icon: "shield",
    accent: "cyan",
  },
  {
    slot: "modes/zombies",
    title: "Зомби (классика)",
    text: "Раунд за раундом отбивайтесь от зомби, без тумана и безопасной зоны. Между раундами перезаряжайтесь и поднимайте павших.",
    icon: "bars",
    accent: "purple",
  },
];

function ModeGroup({ title, modes }: { title: string; modes: readonly Mode[] }) {
  return (
    <div>
      <h3 className="font-display text-xl font-medium text-muted">{title}</h3>
      <ul className="mt-4 divide-y divide-line border-t border-line">
        {modes.map((mode) => (
          <li key={mode.title} className={`tone-${mode.accent} py-6`}>
            <MediaSlot
              slot={mode.slot}
              alt={`Режим «${mode.title}»`}
              label={`Скриншот: ${mode.title.toLowerCase()}`}
              sizes="(min-width: 768px) 520px, 100vw"
              className="mb-5"
            />
            <div className="flex items-center gap-3">
              <PixelIcon name={mode.icon} scale={3} className="tone-text shrink-0" />
              <h4 className="font-display text-2xl font-medium text-white">{mode.title}</h4>
            </div>
            <p className="mt-3 leading-7 text-body">{mode.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ModesPreview() {
  return (
    <section id="modes" className="bg-surface">
      <Container className="py-12 md:py-20">
        <SectionHeading title="Пять режимов" />
        <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-14">
          <ModeGroup title="Игроки против игроков" modes={pvpModes} />
          <ModeGroup title="Кооператив против зомби" modes={coopModes} />
        </div>
      </Container>
    </section>
  );
}
