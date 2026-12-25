import { db as defaultDb, projects, type Project } from "@/db";
import { and, desc, eq, sql } from "drizzle-orm";
import ejs from "ejs";
import { v4 } from "uuid";
import { uploadFileToS3 } from "./s3Service";
import { previewTemplate } from "./preview.ejs";
import zlib from "zlib";
import { projectBody } from "@/lib/actions/preview";
import type { ProjectDto } from "@/dto/project.dto";

export type TopProject = {
  id: number;
  projectId: string;
  name: string;
  image: string | null;
};

export class ProjectOwnershipError extends Error {}

const card = {
  id: projects.id,
  projectId: projects.projectId,
  name: projects.name,
  image: sql<string | null>`case when substr(${projects.image}, 1, 5) = 'data:'
    then '/covers/' || ${projects.id} else ${projects.image} end`,
};

export function getBestProjects(limit = 9, offset = 0) {
  return getBestProjectsWithDb(defaultDb, limit, offset);
}

export function getBestProjectsWithDb(db: typeof defaultDb, limit = 9, offset = 0): TopProject[] {
  return db.select(card).from(projects).orderBy(desc(projects.id)).limit(limit).offset(offset).all();
}

export function getMyProjects(userId: number) {
  return getMyProjectsWithDb(defaultDb, userId);
}

export function getMyProjectsWithDb(db: typeof defaultDb, userId: number) {
  return db
    .select({ ...card, userEmail: projects.email })
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(desc(projects.id))
    .all();
}

export async function generatePreviewHtml({
  name,
  projectId,
  content,
  image,
}: {
  name: string;
  projectId: string;
  content: Record<string, string>;
  image?: string | null;
}): Promise<string> {
  try {
    const baseUrl = process.env.APP_URL || "http://localhost:3000";
    const projectUrl = `${baseUrl}/project/${projectId}`;
    const description = `${name} app`;
    const cssContent = content["style.css"] ?? "";
    return ejs.render(previewTemplate, {
      name,
      description,
      projectUrl,
      image,
      body: projectBody(content),
      cssContent,
      projectId,
    });
  } catch (error) {
    console.error("generatePreviewHtml:", error);
    throw error;
  }
}

export async function upload({
  name = "",
  projectId,
  content,
  image,
  userId,
  email,
  tags,
  dbInstance = defaultDb,
}: {
  name: string;
  projectId: string;
  content: Record<string, string>;
  image?: string;
  userId: number;
  email: string;
  tags: string[];
  dbInstance?: typeof defaultDb;
}): Promise<ProjectDto> {
  const existingProject = await dbInstance
    .select()
    .from(projects)
    .where(eq(projects.projectId, projectId))
    .get();
  if (existingProject && existingProject.userId != userId) {
    throw new ProjectOwnershipError("File with the same key already exists for another user");
  }

  if (!userId || !name.trim()) throw new Error("Missing user or name");
  if (!projectId) {
    projectId = v4();
  }

  // Upload the file to S3
  const projectData = JSON.stringify({ projectId, name, content });
  const compressedProjectData = zlib.gzipSync(projectData);
  let cover = existingProject?.image ?? null;
  if (image) {
    const data = Buffer.from(image.split(";base64,").pop() ?? "", "base64");
    await uploadFileToS3(`${projectId}.png`, data, "image/png");
    cover = `${process.env.APP_HOST}/${projectId}.png`;
  }
  const html = await generatePreviewHtml({ name, projectId, content, image: cover });
  await uploadFileToS3(`${projectId}.html`, zlib.gzipSync(html), "text/html", "gzip");
  await uploadFileToS3(projectId, compressedProjectData, "application/json", "gzip");

  if (existingProject) {
    await dbInstance
      .update(projects)
      .set({ name, image: cover, tags })
      .where(and(eq(projects.projectId, projectId), eq(projects.userId, userId)));
  } else {
    await dbInstance.insert(projects).values({
      userId: userId,
      email,
      name,
      projectId,
      image: cover,
      tags,
    });
  }

  return await getProject(projectId, email, dbInstance);
}

export async function updateProject(
  projectId: string,
  userId: number,
  updates: Partial<Pick<Project, "name">>,
  dbInstance: typeof defaultDb = defaultDb,
) {
  return await dbInstance
    .update(projects)
    .set(updates)
    .where(and(eq(projects.projectId, projectId), eq(projects.userId, userId)));
}

export async function getProject(
  projectId: string,
  email: string,
  dbInstance: typeof defaultDb = defaultDb,
): Promise<ProjectDto> {
  const project = await dbInstance.select().from(projects).where(eq(projects.projectId, projectId)).get();
  if (!project) {
    throw new Error("Project not found");
  }
  return {
    isMy: project.email === email,
    hasAi: false,
    email: project.email,
    name: project.name,
    projectId: project.projectId,
    lastPublish: "",
    error: "",
    isLoading: false,
    selectedFile: "index.html",
    fileContents: {
      "index.html": "",
      "style.css": "",
      "script.js": "",
    },
    preview: "",
    tags: project.tags,
    url: `${process.env.APP_HOST}/${projectId}.html`,
  };
}
