import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { getBestProjects } from "@/services/projectsService";
import ProjectList from "./ProjectList";
import Footer from "@/components/Footer";
import ProjectTabs from "@/components/ProjectTabs";

type Props = { searchParams: Promise<{ page?: string }> };
const perPage = 10;
const url = (page: number) => (page === 1 ? "/top" : `/top?page=${page}`);

export async function generateMetadata({ searchParams }: Props) {
  const page = Number((await searchParams).page ?? 1);
  const meta = pageMetadata("/top");
  if (!(page > 1)) return meta;
  return {
    ...meta,
    title: { absolute: `Frontend Project Gallery • Page ${page} | JS2Go` },
    alternates: { canonical: url(page) },
    openGraph: { ...meta.openGraph, url: url(page) },
  };
}

export default async function Top({ searchParams }: Props) {
  const page = Number((await searchParams).page ?? 1);
  if (!Number.isSafeInteger(page * perPage) || page < 1 || !Number.isInteger(page)) notFound();
  const rows = getBestProjects(perPage + 1, (page - 1) * perPage);
  if (page > 1 && !rows.length) notFound();
  return (
    <div className="flex min-h-dvh flex-col bg-[#101117] text-[#f7f6ff]">
      <main aria-label="Projects" className="mx-auto w-[90%] max-w-[1210px] flex-1 pb-12">
        <ProjectTabs active="top" />
        <div className="mb-4 flex flex-wrap items-end justify-between gap-5 pt-4">
          <div>
            <p className="mb-3 font-mono text-[11px] tracking-[.15em] text-[#c2affc] uppercase">
              Made with JS2Go
            </p>
            <h1 className="text-[clamp(2.8rem,5vw,4.6rem)] leading-none font-semibold tracking-[-.065em]">
              Project <em className="font-serif font-normal text-[#bfadff]">gallery.</em>
            </h1>
            <p className="mt-4 max-w-xl text-[#b3b3c5]">
              Explore HTML, CSS and JavaScript projects. Open the source, run a demo or fork your own version.
            </p>
          </div>
          <Link
            prefetch={false}
            href="/project/new"
            id="new-project"
            className="flex items-center gap-2 rounded-xl bg-[#bdacfa] px-5 py-3 text-sm font-semibold text-[#14121d] hover:bg-[#d3c8ff]"
          >
            <Plus size={16} /> New project
          </Link>
        </div>
        <h2 className="sr-only">Latest frontend projects</h2>
        <ProjectList projects={rows.slice(0, perPage)} label="Latest projects" featured={page === 1} />
        <nav className="flex justify-center gap-8 pt-4 text-sm text-[#d3c5ff]" aria-label="Gallery pages">
          {page > 1 && (
            <Link href={url(page - 1)} prefetch={false}>
              ← Newer projects
            </Link>
          )}
          {rows.length > perPage && (
            <Link href={url(page + 1)} prefetch={false}>
              Older projects →
            </Link>
          )}
        </nav>
      </main>
      <Footer />
    </div>
  );
}
