import { getUser } from "@/services/authService";
import { getPublication, readPublishedContent } from "@/services/projectsService";

export async function getProject(projectId: string) {
  const row = getPublication(projectId);
  if (!row) return null;
  const [fileContents, user] = await Promise.all([readPublishedContent(row), getUser()]);
  return {
    projectId,
    name: row.name,
    publishedRevision: row.revision,
    tags: row.tags,
    fileContents,
    isMy: user.id === row.userId,
  };
}
