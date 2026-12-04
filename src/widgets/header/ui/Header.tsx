import Link from "next/link";
import { getLauncherDownloads } from "@/entities/launcher";
import { getSession } from "@/entities/session";
import { DownloadButton, getInitialPlatform, hasDownloads } from "@/features/download-launcher";
import { routes, siteConfig } from "@/shared/config";
import { ButtonLink, Container, Logo, PixelIcon } from "@/shared/ui";

const navigation = [
  { href: routes.home, label: "Сервер" },
  { href: routes.join, label: "Как начать" },
  { href: routes.shop, label: "Магазин" },
];

function NavLinks() {
  return (
    <>
      {navigation.map((item) => (
        <Link key={item.href} href={item.href} className="nav-link">
          {item.label}
        </Link>
      ))}
    </>
  );
}

export async function Header() {
  const [session, downloads, initialPlatform] = await Promise.all([getSession(), getLauncherDownloads(), getInitialPlatform()]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href={routes.home} aria-label={`${siteConfig.name}: на главную`}>
          <Logo name={siteConfig.name} />
        </Link>

        <nav aria-label="Основная навигация" className="hidden items-center gap-8 md:flex">
          <NavLinks />
        </nav>

        <div className="flex items-center gap-3">
          {session ? (
            <Link
              href={routes.profile}
              aria-label={`Профиль ${session.name}`}
              className="inline-flex max-w-44 items-center gap-2 border-b-2 border-transparent py-1 font-display text-lg tracking-wide text-white transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <PixelIcon name="user" className="shrink-0 text-accent" />
              <span className="hidden truncate sm:inline">{session.name}</span>
            </Link>
          ) : (
            <ButtonLink href={routes.login} variant="secondary" icon="user">
              Войти
            </ButtonLink>
          )}
          {hasDownloads(downloads) ? (
            <DownloadButton downloads={downloads} initialPlatform={initialPlatform} short className="hidden sm:inline-flex" />
          ) : null}
        </div>
      </Container>

      <nav aria-label="Мобильная навигация" className="flex gap-6 overflow-x-auto border-t border-line px-5 py-3 md:hidden">
        <NavLinks />
      </nav>
    </header>
  );
}
