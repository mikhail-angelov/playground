import React from "react";
import Link from "next/link";
import ProjectTile from "./ProjectTile";
import type { TopProject } from "@/services/projectsService";

interface Props {
  projects: TopProject[];
  label: string;
}

const ProjectList: React.FC<Props> = ({ projects, label }: Props) => {
  if (!projects.length)
    return (
      <p className="p-6">
        No published projects yet.{" "}
        <Link className="underline" href="/project/new">
          Open an example
        </Link>
      </p>
    );
  return (
    <ul
      id="project-list"
      aria-label={label}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto overflow-x-hidden flex-1 w-full max-w-[1500px] p-4 custom-scrollbar"
      style={{
        gridTemplateRows: "repeat(auto-fill, minmax(200px, 1fr))",
      }}
    >
      {projects.map((project) => (
        <ProjectTile project={project} key={project.id} />
      ))}
    </ul>
  );
};

export default ProjectList;
