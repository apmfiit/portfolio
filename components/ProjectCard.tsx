import Image from "next/image";
import Link from "next/link";
import { Locale, Project } from "@/content";
import { blur } from "@/content/blur";
import { typo } from "@/lib/typo";
import { VtbPushCover } from "./VtbPushCover";

export function ProjectCard({
  project,
  locale,
  href,
}: {
  project: Project;
  locale: Locale;
  href: string;
}) {
  return (
    <Link href={href} className="group flex flex-col gap-2">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-[color:var(--image-edge)]">
        {project.cover && (
          project.slug === "vtb-push-onboarding" ? (
            <VtbPushCover label={project.headline[locale]} />
          ) :
          <Image
            src={project.cover}
            alt={project.headline[locale]}
            fill
            sizes="(min-width: 1025px) 50vw, 100vw"
            placeholder={blur[project.cover] ? "blur" : "empty"}
            blurDataURL={blur[project.cover]}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        )}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-[20px] leading-7 font-medium tracking-[-0.0125em] text-pretty text-foreground">
          {typo(project.headline[locale])}
        </h3>
        <p className="quiet-label card-label">
          {project.company} · {project.status[locale]} {project.year}
        </p>
      </div>
    </Link>
  );
}
