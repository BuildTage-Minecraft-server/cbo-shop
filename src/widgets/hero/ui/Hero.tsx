import { getLauncherDownloads } from "@/entities/launcher";
import { DownloadButton, getInitialPlatform, hasDownloads } from "@/features/download-launcher";
import { gameServer, routes, siteConfig } from "@/shared/config";
import { findScreen } from "@/shared/lib/screens";
import { ButtonLink, Container, CopyField } from "@/shared/ui";
import { MediaSlot } from "@/shared/ui/MediaSlot";

const isDev = process.env.NODE_ENV === "development";

export async function Hero() {
  const { launcherNote, address } = gameServer;
  const [downloads, initialPlatform, heroScreen] = await Promise.all([
    getLauncherDownloads(),
    getInitialPlatform(),
    findScreen("hero"),
  ]);
  const canDownload = hasDownloads(downloads);
  const showMedia = heroScreen !== null || isDev;

  return (
    <section className="relative overflow-hidden">
      <Container className="relative grid items-center gap-12 py-16 md:grid-cols-[0.9fr_1.1fr] md:py-28">
        <div>
          <h1>
            <span className="block font-display text-[96px] font-bold leading-[1] pb-[0.08em] -mb-[0.23em] tracking-tight text-white sm:text-[136px]">
              {siteConfig.name}
            </span>
            <span className="mt-5 block font-display text-2xl font-medium uppercase tracking-[0.12em] text-accent sm:text-3xl">
              Тактический PvP-шутер в Minecraft
            </span>
          </h1>
          <p className="mt-8 max-w-lg text-lg leading-8 text-body">
            Стрельба с обвесами, командные матчи и рейтинги. Нажмите «Найти матч», и в бой.
          </p>

          <div className="mt-10 flex flex-wrap items-start gap-4">
            {canDownload ? (
              <DownloadButton downloads={downloads} initialPlatform={initialPlatform} size="lg" withNote />
            ) : (
              <ButtonLink href={routes.join} size="lg" icon="target">
                Начать играть
              </ButtonLink>
            )}
            <ButtonLink href="/#how" variant="secondary" size="lg">
              Подробнее
            </ButtonLink>
          </div>
          {canDownload && launcherNote ? <p className="mt-3 text-xs text-muted">{launcherNote}</p> : null}

          {address ? (
            <div className="mt-10">
              <CopyField label={`Адрес сервера, ${gameServer.platform}`} value={address} />
            </div>
          ) : null}
        </div>

        {showMedia ? (
          <div className="relative">
            <MediaSlot
              slot="hero"
              alt={`Игра ${siteConfig.name}: тактический PvP-шутер в Minecraft`}
              label="Главный кадр: бой или лобби"
              sizes="(min-width: 768px) 640px, 100vw"
              priority
            />
          </div>
        ) : null}
      </Container>
    </section>
  );
}