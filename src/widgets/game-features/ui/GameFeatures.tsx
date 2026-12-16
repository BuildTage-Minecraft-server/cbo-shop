import { Container } from "@/shared/ui";

const strong = "font-semibold text-white";

export function GameFeatures() {
  return (
    <section id="features">
      <Container className="py-6 md:py-10">
        <p className="max-w-3xl font-display text-2xl leading-snug text-body sm:text-3xl">
          <span className={strong}>5</span> режимов боя, <span className={strong}>100</span> уровней развития,{" "}
          <span className={strong}>21</span> звание от «Новобранца» до «Легенды» и больше{" "}
          <span className={strong}>600</span> скинов оружия.
        </p>
      </Container>
    </section>
  );
}
