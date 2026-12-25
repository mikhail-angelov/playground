import { pageMetadata } from "@/lib/seo";
import { getBestProjects } from "@/services/projectsService";
import React from "react";
import ProjectList from "./ProjectList";
import Header from "@/components/Header";
import LinkButton from "@/components/LinkButton";
import AuthButtons from "@/components/AuthButtons";
import Footer from "@/components/Footer";
import ProjectTabs from "@/components/ProjectTabs";

export const metadata = pageMetadata("/top");
export const dynamic = "force-dynamic";

export default function Top() {
  const topProjects = getBestProjects();
  return (
    <div className="flex flex-col min-h-dvh">
      <Header
        right={
          <div className="flex items-center gap-2">
            <LinkButton id="new-project" href="/project/new" aria-label="New project">
              New
            </LinkButton>
            <AuthButtons />
          </div>
        }
      />
      <main aria-label="Projects" className="flex flex-col items-center flex-1 pt-4">
        <ProjectTabs active="top" />
        <h1 className="mt-6 text-2xl font-bold">Latest frontend projects</h1>
        <p className="px-4 pt-2 text-center text-slate-400">Open a project to see its source, run it or fork your own copy.</p>
        <ProjectList projects={topProjects} label="Latest projects" />
      </main>
      <Footer />
    </div>
  );
}
