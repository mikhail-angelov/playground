import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject } from "@/lib/actions/project";
import { composePreview } from "@/lib/actions/preview";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProject(id);
  if (!project) notFound();
  return (
    <div className="flex h-dvh flex-col">
      <title>{project.name}</title>
      <header className="flex items-center gap-4 px-4 py-2">
        <Link href="/" className="font-bold">
          JS2Go
        </Link>
        <h1 className="flex-1 truncate">{project.name}</h1>
        <Link href={"/project/" + id}>{project.isMy ? "Edit" : "View code & fork"}</Link>
      </header>
      <iframe
        title="Project Preview"
        className="w-full flex-1 bg-white"
        sandbox="allow-scripts"
        srcDoc={composePreview(project.fileContents).html}
      />
    </div>
  );
}
