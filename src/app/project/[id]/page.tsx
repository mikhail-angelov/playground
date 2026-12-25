import { notFound } from "next/navigation";
import { getProject } from "@/lib/actions/project";
import Project from "./Project";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ template?: string }>;
}) {
  const { id } = await params;
  if (id === "new") {
    const { template } = await searchParams;
    const example =
      template === "blank" || template === "canvas" || template === "card" ? template : "counter";
    return <Project key={example} template={example} />;
  }
  const project = await getProject(id);
  if (!project) notFound();
  return <Project key={id} published={project} />;
}
