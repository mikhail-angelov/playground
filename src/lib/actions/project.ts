import { eq } from "drizzle-orm";
import { db, projects } from "@/db";
import { getUser } from "@/services/authService";
import { contentFiles, type Content } from "@/dto/project.dto";

export async function getProject(projectId: string) {
  const row = db
    .select({ userId: projects.userId, name: projects.name, tags: projects.tags })
    .from(projects)
    .where(eq(projects.projectId, projectId))
    .get();
  if (!row) return null;
  const response = await fetch(`${process.env.APP_HOST}/${encodeURIComponent(projectId)}`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Unable to load the published project.");
  const { content } = await response.json();
  if (!content || !contentFiles.every((file) => typeof content[file] === "string")) {
    throw new Error("Invalid project files.");
  }
  const user = await getUser();
  return {
    projectId,
    name: row.name,
    tags: row.tags,
    fileContents: content as Content,
    isMy: user.id === row.userId,
  };
}
