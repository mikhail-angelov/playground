import Link from "next/link";
import { getUser } from "@/services/authService";
import { getMyProjects } from "@/services/projectsService";
import LocalDrafts from "@/components/LocalDrafts";
import ProjectList from "../top/ProjectList";
import Footer from "@/components/Footer";
import ProjectTabs from "@/components/ProjectTabs";

export default async function Page() {
  const user = await getUser();
  return (
    <div className="flex min-h-dvh flex-col bg-[#101117] text-[#f7f6ff]">
      <main aria-label="My projects" className="mx-auto w-[90%] max-w-[1210px] flex-1 pb-12">
        <ProjectTabs active="my" />
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl font-semibold tracking-tight">My projects</h1>
          <Link
            prefetch={false}
            id="new-project"
            href="/project/new"
            className="rounded-xl bg-[#bdacfa] px-5 py-3 text-sm font-semibold text-[#14121d]"
          >
            New project
          </Link>
        </div>
        <LocalDrafts>
          <h2 className="mt-6 border-t border-white/10 pt-6 text-lg font-semibold">Published projects</h2>
          {user.id ? (
            <ProjectList projects={getMyProjects(user.id)} label="My published projects" />
          ) : (
            <p className="py-4 text-[#b7b7cb]">Sign in to see your published projects.</p>
          )}
        </LocalDrafts>
      </main>
      <Footer />
    </div>
  );
}
