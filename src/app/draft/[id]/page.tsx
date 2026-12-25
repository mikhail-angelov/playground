import Project from "@/app/project/[id]/Project";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Project key={id} draftId={id} />;
}
