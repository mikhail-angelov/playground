import type { TopProject } from "@/services/projectsService";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, CodeXml } from "lucide-react";

const covers = [
  "from-[#513884] via-[#302354] to-[#17162c]",
  "from-[#17615b] via-[#204345] to-[#152631]",
  "from-[#833e44] via-[#512a4d] to-[#211b36]",
  "from-[#365794] via-[#33326b] to-[#221e43]",
];

export default function ProjectTile({ project, spotlight }: { project: TopProject; spotlight: boolean }) {
  const name = project.name.trim() || "Untitled project";
  return (
    <li className={spotlight ? "sm:col-span-2" : ""}>
      <Link
        id={`project-${project.id}`}
        prefetch={false}
        href={`/project/${encodeURIComponent(project.projectId)}`}
        aria-label={name}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#1a1b24] transition-colors hover:border-[#baacf6] focus-visible:outline-2"
      >
        <div
          className={`relative grid flex-1 place-items-center overflow-hidden bg-linear-to-br ${covers[project.id % covers.length]} ${spotlight ? "min-h-64 lg:min-h-80" : "min-h-52"}`}
        >
          {project.image ? (
            <Image
              src={project.image}
              alt=""
              fill
              sizes={
                spotlight
                  ? "(min-width: 1280px) 800px, (min-width: 1024px) 62vw, 92vw"
                  : "(min-width: 1280px) 390px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
              }
              className="object-contain motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.025]"
              unoptimized={!project.image.startsWith("/covers/")}
              priority={spotlight}
            />
          ) : (
            <span
              aria-hidden
              className="max-w-[85%] truncate font-serif text-5xl italic tracking-tight text-white/90"
            >
              {name}
            </span>
          )}
          {spotlight && (
            <span className="absolute top-4 left-4 rounded-full bg-[#151322]/90 px-3 py-1 font-mono text-[11px] font-medium tracking-wide text-[#d3c7ff]">
              Latest release
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="min-w-0">
            <h3 className="truncate font-semibold tracking-tight">{name}</h3>
            <span className="mt-1 flex items-center gap-2 text-xs text-[#b8b8cb]">
              <CodeXml size={14} /> View source &amp; run
            </span>
          </div>
          <ArrowUpRight size={20} className="shrink-0 text-[#bdb3df] group-hover:text-white" />
        </div>
      </Link>
    </li>
  );
}
