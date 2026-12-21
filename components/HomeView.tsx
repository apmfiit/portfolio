import Image from "next/image";
import { Locale, experience, projects, t } from "@/content";
import { Nav } from "./Nav";
import { ProjectCard } from "./ProjectCard";
import { FadeIn } from "./FadeIn";
import { FrostLink } from "./FrostLink";
import { WaveHand } from "./WaveHand";
import { VtbMark } from "./VtbMark";
import { Footer } from "./Footer";
import { typo } from "@/lib/typo";
import { revealChars, revealWords, revealUnit } from "@/lib/reveal";

// Keep the case-to-case navigation independent of the homepage order.
const homeProjects = projects.filter((p) => p.slug !== "vtb-template-constructor" && p.slug !== "ykt-jobs");
const jobs = projects.find((p) => p.slug === "ykt-jobs");
const constructorCase = projects.find((p) => p.slug === "vtb-template-constructor");
if (jobs) homeProjects.splice(1, 0, jobs);
if (constructorCase) homeProjects.push(constructorCase);

export function HomeView({ locale }: { locale: Locale }) {
  const tr = t[locale];
  const workPrefix = locale === "en" ? "/en/work" : "/work";

  return (
    <>
      <Nav locale={locale} />

      <main className="flex justify-center px-5 sm:px-6 pt-12 sm:pt-16 pb-10">
        <div className="w-full max-w-[1800px]">
          <section className="flex flex-col gap-8">
            {(() => {
              const tctx = { i: 0 };
              const TS = 16;
              const [before] = tr.tagline.split("\u{1F44B}");
              return (
                <div className="flex items-center gap-3 text-[clamp(1.375rem,8vw_-_2px,2.25rem)] leading-[1.15] sm:gap-4">
                  <Image
                    src="/images/petr-avatar.webp"
                    width={1269}
                    height={1239}
                    alt=""
                    unoptimized
                    loading="eager"
                    className="soft-blur-in size-[48px] shrink-0 rounded-full object-cover"
                  />
                  <h1 className="min-w-0 font-medium tracking-tight">
                    {revealChars(typo(before), tctx, 0, TS, "b")}
                    {" "}
                    {revealUnit(<WaveHand fitText />, tctx, 0, TS, "wave")}
                  </h1>
                </div>
              );
            })()}

            <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
              {(() => {
                const dctx = { i: 0 };
                const DB = 220;
                const DS = 34;
                return (
                  <div className="reading-copy flex flex-col gap-1">
                    <p>
                      {tr.taglineSub.split("\n").map((line, li) => (
                        <span key={li} className="block">
                          {line.split(/(в ВТБ\.?|at VTB\.?)/).map((part, i) => {
                            const key = "l" + li + "-" + i;
                            if (i % 2 === 0) {
                              return revealWords(typo(part), dctx, DB, DS, key);
                            }
                            const [prep, company] = part.split(" ");
                            return [
                              " ",
                              revealUnit(
                                <span className="whitespace-nowrap">
                                  {prep}{" "}
                                  <span aria-hidden="true">
                                    <VtbMark className="ml-[3px] mr-[0.16em] inline-block h-[0.49em] w-[0.8em] align-[0.22em]" />
                                  </span>
                                  {company}
                                </span>,
                                dctx, DB, DS, key,
                              ),
                            ];
                          })}
                        </span>
                      ))}
                    </p>
                    <p className="xl:whitespace-nowrap">
                      {revealWords(typo(tr.taglineSub2), dctx, DB, DS, "s2")}
                    </p>
                  </div>
                );
              })()}

              <ul className="reading-copy flex flex-col">
                {experience.map((e, i) => (
                  <li
                    key={i}
                    className="soft-blur-in grid grid-cols-[110px_minmax(0,1fr)] items-baseline gap-x-5 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-x-6 xl:grid-cols-[150px_140px_minmax(0,1fr)]"
                    style={{ animationDelay: 420 + i * 90 + "ms" }}
                  >
                    <span className="whitespace-nowrap text-muted">{e.year[locale]}</span>
                    <span className="whitespace-nowrap" data-experience-company={e.href ? e.company : undefined}>
                      {e.href ? (
                        e.company === "Ykt.Ru" ? (
                          <FrostLink href={e.href}>{e.company}</FrostLink>
                        ) : (
                          <a
                            href={e.href}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium underline underline-offset-2 decoration-rule hover:decoration-foreground"
                          >
                            {e.company}
                          </a>
                        )
                      ) : (
                        <span className="font-medium">{e.company}</span>
                      )}
                    </span>
                    <span className="hidden text-muted xl:block">
                      {e.role[locale]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

        <FadeIn delay={0.05}>
          <section className="mt-16 sm:mt-20">
            <div className="grid grid-cols-1 gap-x-6 gap-y-8 min-[1025px]:grid-cols-2">
              {homeProjects.map((p) => (
                <ProjectCard
                  key={p.slug}
                  project={p}
                  locale={locale}
                  href={`${workPrefix}/${p.slug}/`}
                />
              ))}
            </div>
          </section>
        </FadeIn>

        <Footer locale={locale} />
        </div>
      </main>
    </>
  );
}
