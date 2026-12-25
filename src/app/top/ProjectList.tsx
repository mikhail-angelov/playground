import Link from "next/link";
import ProjectTile from "./ProjectTile";
import type { TopProject } from "@/services/projectsService";

interface Props {
  projects: TopProject[];
  label: string;
  featured?: boolean;
}

export default function ProjectList({ projects, label, featured = false }: Props) {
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
      className="grid w-full grid-cols-1 gap-5 py-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {projects.map((project, index) => (
        <ProjectTile project={project} key={project.id} spotlight={featured && index === 0} />
      ))}
    </ul>
  );
}
