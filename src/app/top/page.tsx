import { getBestProjects } from "@/services/projectsService";
import React from "react";
import ProjectList from "./ProjectList";
import Header from "@/components/Header";
import LinkButton from "@/components/LinkButton";
import AuthButtons from "@/components/AuthButtons";
import Footer from "@/components/Footer";
import ProjectTabs from "@/components/ProjectTabs";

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
        <ProjectList projects={topProjects} label="Latest projects" />
      </main>
      <Footer />
    </div>
  );
}
