import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Locale, projects, t } from "@/content";
import { blur } from "@/content/blur";
import { imageMeta } from "@/content/imageMeta";
import { typo } from "@/lib/typo";
import { RedactedMetric } from "./RedactedMetric";
import { Nav } from "./Nav";
import { FadeIn } from "./FadeIn";
import { Footer } from "./Footer";
import { TableOfContents } from "./TableOfContents";
import { ZoomableImage } from "./ZoomableImage";
import { VtbPushDemo } from "./VtbPushDemo";
import { VtbEcosystem } from "./VtbEcosystem";
import { VtbPushCover } from "./VtbPushCover";
import styles from "./ProjectTypography.module.css";
import { NotificationPipeline } from "./NotificationPipeline";

// Company names that become plain blue links inside body/blurb text.
// (The frosty/ice hover is reserved for the home page and the About title.)
const BODY_LINKS: { token: string; href: string }[] = [
  { token: "Rabota.Ykt.Ru", href: "https://rabota.ykt.ru/" },
  { token: "EdaYkt", href: "https://eda.ykt.ru/" },
  { token: "KUPIKOD", href: "https://kupikod.com/" },
];

// typo() a text run while preserving its boundary spaces (typo trims), and
// NBSP-gluing a short trailing word (e.g. «в») to the following link.
function typoSeg(s: string): React.ReactNode {
  if (!s) return "";
  const lead = /^\s/.test(s) ? " " : "";
  const hasTrail = /\s$/.test(s);
  const core = s.trim();
  const lastWord = (core.split(/\s+/).pop() ?? "").replace(/[^\p{L}\p{N}]/gu, "");
  const short = lastWord.length > 0 && lastWord.length <= 2;
  const trail = hasTrail ? (short ? " " : " ") : "";
  return (
    <>
      {lead}
      {core ? typo(core) : ""}
      {trail}
    </>
  );
}

function renderCallout(text: string, locale: Locale) {
  const [first, ...parts] = text.split("[redacted]");
  if (!parts.length) return renderPara(text);
  // Keep the entire comparison together when it fits, including its preposition.
  const prefix = first.match(/(?:с|from) $/u)?.[0] ?? "";
  return (
    <>
      {renderPara(first.slice(0, first.length - prefix.length))}
      <span className={styles.metricRange}>
        {prefix.trimEnd()}{prefix && "\u00a0"}
        {parts.map((part, i) => (
          <span key={i}>
            <RedactedMetric en={locale === "en"} />
            {renderPara(part)}
          </span>
        ))}
      </span>
    </>
  );
}

function renderPara(para: string): React.ReactNode {
  let best: { idx: number; rule: (typeof BODY_LINKS)[number] } | null = null;
  for (const rule of BODY_LINKS) {
    const idx = para.indexOf(rule.token);
    if (idx !== -1 && (best === null || idx < best.idx)) best = { idx, rule };
  }
  if (!best) return typoSeg(para);
  const before = para.slice(0, best.idx);
  const after = para.slice(best.idx + best.rule.token.length);
  const link = (
    <a
      href={best.rule.href}
      target="_blank"
      rel="noreferrer"
      className="text-[#2f9fe0] underline underline-offset-2 decoration-[#2f9fe0]/40 transition-colors hover:decoration-[#2f9fe0]"
    >
      {best.rule.token}
    </a>
  );
  return (
    <>
      {typoSeg(before)}
      {link}
      {renderPara(after)}
    </>
  );
}

export function ProjectView({ locale, slug }: { locale: Locale; slug: string }) {
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx === -1) notFound();
  const p = projects[idx];
  const next = projects[(idx + 1) % projects.length];
  const tr = t[locale];
  const closeLabel = locale === "en" ? "Close" : "Закрыть";
  const workPrefix = locale === "en" ? "/en/work" : "/work";
  const homeHref = locale === "en" ? "/en/" : "/";

  return (
    <>
      <Nav locale={locale} />
      <main className="flex justify-center px-5 sm:px-6 pt-6 pb-10">
        <div className="w-full max-w-[1800px]">
        <div className={styles.caseGrid}>
        <aside className="lg:col-start-1 lg:row-start-1 lg:justify-self-start lg:self-start lg:sticky lg:top-24 lg:w-full lg:max-w-[var(--toc-width)]">
          <div className="flex flex-col gap-8 text-[15px] uppercase tracking-[-0.02em]">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-2 text-muted hover:text-foreground transition-colors"
            >
              <span aria-hidden>←</span>
              {locale === "en" ? "Back" : "Назад"}
            </Link>
            {p.sections && p.sections.length > 0 && (
              <TableOfContents sections={p.sections} locale={locale} />
            )}
          </div>
        </aside>

        <div className="flex w-full flex-col lg:col-start-2 lg:row-start-1">
          <FadeIn>
            <header className="flex flex-col gap-4">
              <p className="quiet-label card-label mx-auto w-full max-w-[644px]">
                {p.company} · {p.status[locale]} {p.year}
              </p>
              <h1 className="mx-auto w-full max-w-[644px] text-[2rem] font-semibold leading-[1.1] tracking-tight text-balance sm:text-[2.5rem]">
                {typo(p.headline[locale])}
              </h1>
              <p className="reading-copy mx-auto w-full max-w-[644px]">
                {p.blurb[locale].split("\n").map((line, i) => (
                  <span key={i} className="block">
                    {typo(line)}
                  </span>
                ))}
              </p>
            </header>
          </FadeIn>

          {p.cover && (
            <FadeIn delay={0.05}>
              <div className={`case-media mt-10 ${styles.wideMedia}`}>
                {p.slug === "vtb-push-onboarding" ? (
                  <VtbPushCover label={p.headline[locale]} priority />
                ) : (
                <ZoomableImage
                  src={p.cover}
                  alt={p.headline[locale]}
                  width={1920}
                  height={1200}
                  className="h-auto w-full"
                  priority
                  blurDataURL={blur[p.cover]}
                  closeLabel={closeLabel}
                />
                )}
              </div>
            </FadeIn>
          )}

          {p.meta && (
            <FadeIn delay={0.05}>
              <section className="mx-auto mt-12 grid w-full max-w-[644px] gap-8 border-t border-rule pt-8 sm:grid-cols-2 md:grid-cols-3">
                <MetaItem label={tr.timeline} values={[p.meta.timeline[locale]]} />
                {p.meta.team && <MetaItem label={tr.team} values={p.meta.team[locale]} />}
                {p.meta.platforms && <MetaItem label={tr.platforms} values={p.meta.platforms[locale]} />}
              </section>
            </FadeIn>
          )}

          {p.sections && p.sections.length > 0 && (
            <article className={`mt-16 flex flex-col gap-20 ${styles.article}`}>
              {p.sections.map((s) => (
                <FadeIn key={s.id} delay={0.04}>
                  <section id={s.id} className="scroll-mt-24 flex flex-col gap-4">
                    <p className={`quiet-label mx-auto w-full max-w-[644px] ${styles.sectionLabel}`}>
                      {s.eyebrow[locale]}
                    </p>
                    {s.heading?.[locale]?.trim() && (
                      <h2 className="section-title mx-auto w-full max-w-[644px]">
                        {typo(s.heading?.[locale]?.trim() || s.eyebrow[locale])}
                      </h2>
                    )}
                    {slug === "vtb-template-constructor" && s.id === "pipeline" ? (
                      <NotificationPipeline locale={locale} />
                    ) : s.bullets ? (
                      <ul className="reading-copy mx-auto flex w-full max-w-[644px] flex-col gap-2">
                        {s.body?.[locale]?.map((item, i) => (
                          <li
                            key={i}
                            className="relative pl-6 before:absolute before:left-0 before:text-muted before:content-['•']"
                          >
                            {renderPara(item)}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      s.body?.[locale]?.map((para, i) => (
                        <p key={i} className="reading-copy mx-auto w-full max-w-[644px]">
                          {renderPara(para)}
                        </p>
                      ))
                    )}
                    {s.callout && s.callout[locale]?.length > 0 && (
                      <div className="mx-auto mt-2 flex w-full max-w-[644px] flex-col gap-3 rounded-2xl border border-[color:var(--image-edge)] p-6">
                        {s.callout[locale].map((para, i) => (
                          <p
                            key={i}
                            className="reading-copy"
                          >
                            {renderCallout(para, locale)}
                          </p>
                        ))}
                      </div>
                    )}
                    {s.image && (
                      <CaseFigure
                        src={s.image}
                        alt={s.caption?.[locale] ?? s.heading?.[locale] ?? s.eyebrow[locale]}
                        caption={s.caption?.[locale]}
                        closeLabel={closeLabel}
                      />
                    )}
                    {(s.images ?? []).map((im, i) =>
                      im.row && im.row.length > 0 ? (
                        <CaseRow
                          key={i}
                          srcs={im.row}
                          caption={im.caption?.[locale]}
                          alt={s.heading?.[locale] ?? s.eyebrow[locale]}
                          closeLabel={closeLabel}
                        />
                      ) : im.src ? (
                        <CaseFigure
                          key={i}
                          src={im.src}
                          alt={im.caption?.[locale] ?? s.heading?.[locale] ?? s.eyebrow[locale]}
                          caption={im.caption?.[locale]}
                          width={im.width}
                          closeLabel={closeLabel}
                        />
                      ) : null,
                    )}
                    {s.blocks?.map((block, index) => (
                      <div
                        key={index}
                        className={block.heading
                          ? "mt-12 flex flex-col gap-4"
                          : block.images?.length
                            ? "mt-8 flex flex-col gap-4 sm:mt-12 [&>figure]:mt-2"
                            : "contents"}
                      >
                        {block.heading && (
                          <h2 className="section-title mx-auto w-full max-w-[644px] text-balance">
                            {typo(block.heading[locale])}
                          </h2>
                        )}
                        {block.body?.[locale]?.map((para, i) => (
                          <p key={i} className="reading-copy mx-auto w-full max-w-[644px]">
                            {renderPara(para)}
                          </p>
                        ))}
                        {block.images?.map((im, i) =>
                          im.row?.length ? (
                            <CaseRow key={i} srcs={im.row} caption={im.caption?.[locale]}
                              alt={block.heading?.[locale] ?? s.heading?.[locale] ?? s.eyebrow[locale]} closeLabel={closeLabel} />
                          ) : im.src ? (
                            <CaseFigure key={i} src={im.src}
                              alt={im.caption?.[locale] ?? block.heading?.[locale] ?? s.heading?.[locale] ?? s.eyebrow[locale]}
                              caption={im.caption?.[locale]} width={im.width} closeLabel={closeLabel} />
                          ) : null,
                        )}
                      </div>
                    ))}
                  </section>
                </FadeIn>
              ))}
            </article>
          )}

          <FadeIn delay={0.05}>
            <nav className="mx-auto mt-24 w-full max-w-[644px] border-t border-rule pt-8">
              <Link
                href={`${workPrefix}/${next.slug}/`}
                data-next-case={next.slug}
                className="group flex items-center justify-end gap-5"
              >
                <span className="flex min-w-0 flex-col items-end gap-1 text-right">
                  <span className="text-sm uppercase tracking-[-0.02em] text-muted">
                    {locale === "en" ? "Next" : "Дальше"}
                  </span>
                  <span className="section-title">
                    {typo(next.headline[locale])}
                  </span>
                  <span className="quiet-label card-label">
                    {next.company} · {next.year} →
                  </span>
                </span>
                {next.cover && (
                  <span className="case-media aspect-[16/10] w-24 shrink-0 sm:w-32">
                    <Image
                      src={next.cover}
                      alt=""
                      width={640}
                      height={400}
                      sizes="128px"
                      placeholder={blur[next.cover] ? "blur" : "empty"}
                      blurDataURL={blur[next.cover]}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </span>
                )}
              </Link>
            </nav>
          </FadeIn>
        </div>
        </div>
        <Footer locale={locale} />
        </div>
      </main>
    </>
  );
}

function CaseFigure({
  src,
  alt,
  caption,
  width,
  closeLabel,
}: {
  src: string;
  alt: string;
  caption?: string;
  width?: "text";
  closeLabel?: string;
}) {
  const m = imageMeta[src];
  const w = m?.w ?? 1600;
  const h = m?.h ?? 1000;
  const isGif = m?.format === "gif";
  const isPushDemo = src === "/images/vtb-push-case-image-notifications.png";
  const isEcosystem = src === "/images/cases/vtb-push-onboarding/img-2.png";
  const ratio = m ? m.w / m.h : 1.6;
  // Only genuinely phone-proportioned shots (clearly taller than wide) cap narrow;
  // tall desktop full-page captures (aspect ~0.8) stay in the wide bucket.
  const isPhone = !isGif && ratio < 0.62;
  const isPickup = src === "/images/cases/ykt-pickup/img-2.png";
  const isResearchPhoto = src === "/images/cases/ykt-jobs/img-1.png";
  const wrap = isGif
    ? "mx-auto max-w-[160px]"
    : width === "text"
      ? "mx-auto w-full max-w-[644px]"
      : isPhone
        ? "mx-auto w-full max-w-[420px]"
        : styles.wideMedia;
  return (
    <figure className="mt-7 flex flex-col gap-2">
      <div
        className={`${isEcosystem ? "" : "case-media"} ${isPhone ? "case-media-compact case-media-phone" : ""} ${isPickup ? "case-media-compact case-media-pickup" : ""} ${isResearchPhoto ? "case-media-research-photo" : ""} ${wrap}`}
      >
        {isEcosystem ? (
          <VtbEcosystem />
        ) : src === "/images/cases/vtb-push-onboarding/img-1.png" ? (
          <VtbPushCover label={alt} />
        ) : isPushDemo ? (
          <VtbPushDemo title={alt} poster={src} />
        ) : isGif ? (
          <Image
            src={src}
            alt={alt}
            width={w}
            height={h}
            className="h-auto w-full"
            unoptimized
          />
        ) : (
          <ZoomableImage
            src={src}
            alt={alt}
            width={w}
            height={h}
            className="h-auto w-full"
            blurDataURL={blur[src]}
            closeLabel={closeLabel}
          />
        )}
      </div>
      {caption && (
        <figcaption className="case-media-caption mx-auto w-full max-w-[644px] text-center">
          {typo(caption)}
        </figcaption>
      )}
    </figure>
  );
}

// Several images side by side in one horizontal row, with a shared caption.
function CaseRow({
  srcs,
  caption,
  alt,
  closeLabel,
}: {
  srcs: string[];
  caption?: string;
  alt: string;
  closeLabel?: string;
}) {
  // Crop only this legacy-screen row; keep full sources in the zoom overlay.
  const cropToShortest = srcs.length === 3 && srcs.every((src, i) =>
    src === `/images/cases/ykt-jobs/img-${i + 2}.png`,
  );
  const rowAspect = cropToShortest
    ? Math.max(...srcs.map((src) => imageMeta[src].w / imageMeta[src].h))
    : undefined;
  return (
    <figure className={`mt-7 flex flex-col gap-2 ${styles.wideMedia}`}>
      <div className="flex items-start gap-3">
        {srcs.map((src, i) => {
          const m = imageMeta[src];
          return (
            <div
              key={i}
              className={`case-media min-w-0 flex-1 ${cropToShortest ? styles.croppedRowImage : ""}`}
              style={rowAspect ? { aspectRatio: rowAspect } : undefined}
            >
              <ZoomableImage
                src={src}
                alt={alt}
                width={m?.w ?? 1600}
                height={m?.h ?? 1000}
                className="h-auto w-full"
                blurDataURL={blur[src]}
                closeLabel={closeLabel}
              />
            </div>
          );
        })}
      </div>
      {caption && (
        <figcaption className="case-media-caption mx-auto w-full max-w-[644px] text-center">
          {typo(caption)}
        </figcaption>
      )}
    </figure>
  );
}

function MetaItem({
  label,
  values,
  nowrap,
}: {
  label: string;
  values: string[];
  nowrap?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs uppercase tracking-[-0.02em] text-muted">{label}</p>
      <ul className="flex flex-col gap-1 text-sm text-muted">
        {values.map((v, i) => (
          <li key={i} className={nowrap ? "whitespace-nowrap" : undefined}>
            {v}
          </li>
        ))}
      </ul>
    </div>
  );
}
