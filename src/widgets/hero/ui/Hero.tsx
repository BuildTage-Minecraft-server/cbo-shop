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
    <section>
      <Container className="grid items-center gap-10 py-14 md:grid-cols-[5fr_7fr] md:gap-14 md:py-20">
        <div>
          <h1>
            <span className="block font-display text-[96px] font-bold leading-none text-white sm:text-[128px]">
              {siteConfig.name}
            </span>
            <span className="mt-4 block font-display text-2xl font-medium text-white sm:text-3xl">
              Тактический PvP-шутер в Minecraft
            </span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-body">
            Стрельба с обвесами, командные матчи и рейтинги. Нажмите «Найти матч», и в бой.
          </p>

          <div className="mt-9 flex flex-wrap items-start gap-4">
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
            <div className="mt-9">
              <CopyField label={`Адрес сервера, ${gameServer.platform}`} value={address} />
            </div>
          ) : null}
        </div>

        {showMedia ? (
          <MediaSlot
            slot="hero"
            alt={`Игра ${siteConfig.name}: тактический PvP-шутер в Minecraft`}
            label="Главный кадр: бой или лобби"
            sizes="(min-width: 768px) 700px, 100vw"
            priority
          />
        ) : null}
      </Container>
    </section>
  );
}
