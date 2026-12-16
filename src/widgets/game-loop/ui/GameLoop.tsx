import { Container, SectionHeading } from "@/shared/ui";

const steps = [
  { title: "Соберите набор", text: "Оружие, обвесы, броня и перки." },
  { title: "Найдите матч", text: "Встаньте в очередь, зайдите к другу или создайте свой матч." },
  { title: "Сражайтесь", text: "Командный бой, захват точек, все против всех или кооператив против зомби." },
  { title: "Развивайтесь", text: "Опыт, звания, рейтинги и скины." },
] as const;

export function GameLoop() {
  return (
    <section id="how" className="">
      <Container className="py-12 md:py-20">
        <SectionHeading title="Как проходит игра" />
        <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="border-t border-line-strong pt-5">
              <span className="font-display text-5xl font-bold leading-none text-accent">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-4 font-display text-2xl font-semibold uppercase tracking-wide text-white">{step.title}</h3>
              <p className="mt-3 leading-7 text-body">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
