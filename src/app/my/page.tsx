import { getUser } from "@/services/authService";
import { getMyProjects } from "@/services/projectsService";
import LocalDrafts from "@/components/LocalDrafts";
import ProjectList from "../top/ProjectList";
import Header from "@/components/Header";
import LinkButton from "@/components/LinkButton";
import AuthButtons from "@/components/AuthButtons";
import Footer from "@/components/Footer";
import ProjectTabs from "@/components/ProjectTabs";

export default async function Page() {
  const user = await getUser();
  return (
    <div className="flex min-h-dvh flex-col">
      <Header
        right={
          <div className="flex gap-2">
            <LinkButton id="new-project" href="/project/new" aria-label="New project">
              New
            </LinkButton>
            <AuthButtons />
          </div>
        }
      />
      <main aria-label="My projects" className="flex flex-1 flex-col items-center pt-4">
        <ProjectTabs active="my" />
        <LocalDrafts />
        <h2 className="w-full max-w-[1500px] px-4 text-lg font-semibold">Published projects</h2>
        {user.id ? (
          <ProjectList projects={getMyProjects(user.id)} label="My published projects" />
        ) : (
          <p className="w-full max-w-[1500px] p-4">Sign in to see your published projects.</p>
        )}
      </main>
      <Footer />
    </div>
  );
}
