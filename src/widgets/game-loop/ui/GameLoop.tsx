import { Container, SectionHeading } from "@/shared/ui";

const steps = [
  { title: "Соберите набор", text: "Оружие, обвесы, броня и перки." },
  { title: "Найдите матч", text: "Встаньте в очередь, зайдите к другу или создайте свой матч." },
  { title: "Сражайтесь", text: "Командный бой, захват точек, все против всех или кооператив против зомби." },
  { title: "Развивайтесь", text: "Опыт, звания, рейтинги и скины." },
] as const;

export function GameLoop() {
  return (
    <section id="how">
      <Container className="grid gap-8 py-12 md:grid-cols-[5fr_7fr] md:gap-14 md:py-20">
        <SectionHeading title="Как проходит игра" />
        <ol className="divide-y divide-line">
          {steps.map((step) => (
            <li key={step.title} className="grid gap-1 py-5 first:pt-0 last:pb-0 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <h3 className="font-display text-xl font-medium text-white">{step.title}</h3>
              <p className="leading-7 text-body">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
