import { createHash } from "node:crypto";
import { db as defaultDb, projects, type Project } from "@/db";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import ejs from "ejs";
import { v4 } from "uuid";
import { uploadFileToS3 } from "./s3Service";
import { previewTemplate } from "./preview.ejs";
import zlib from "zlib";
import { projectBody } from "@/lib/actions/preview";
import { contentFiles, type Content } from "@/dto/project.dto";
import { publicationKey } from "./publicationKey";

export type TopProject = {
  id: number;
  projectId: string;
  name: string;
  image: string | null;
};

export class PublicationConflict extends Error {}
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
}

export async function upload({
  name = "",
  projectId,
  content,
  image,
  userId,
  email,
  tags,
  previousRevision = null,
  reconcileOnly = false,
  dbInstance = defaultDb,
}: {
  name: string;
  projectId: string;
  content: Record<string, string>;
  image?: string;
  userId: number;
  email: string;
  tags: string[];
  previousRevision?: string | null;
  reconcileOnly?: boolean;
  dbInstance?: typeof defaultDb;
}) {
  if (!userId || !name.trim() || !projectId) throw new Error("Missing user, name or project ID");
  const existing = getPublication(projectId, dbInstance);
  if (existing && existing.userId !== userId) {
    throw new ProjectOwnershipError("File with the same key already exists for another user");
  }
  const publicationDigest = createHash("sha256")
    .update(JSON.stringify([previousRevision, name, contentFiles.map((file) => content[file]), tags, image ?? null]))
    .digest("hex");
  if (existing?.revision && existing.publicationDigest === publicationDigest) {
    return { projectId, revision: existing.revision };
  }
  if ((existing?.revision ?? null) !== previousRevision) throw new PublicationConflict();
  if (reconcileOnly) throw new Error("Publication unconfirmed");

  const revision = v4();
  const key = publicationKey(projectId, revision);
  let cover = existing?.image ?? null;
  if (image) {
    const data = Buffer.from(image.split(";base64,").pop() ?? "", "base64");
    await uploadFileToS3(key + ".png", data, "image/png");
    cover = `${process.env.APP_HOST}/${key}.png`;
  }
  const html = await generatePreviewHtml({ name, projectId, content, image: cover });
  const json = JSON.stringify({ projectId, revision, name, content });
  await uploadFileToS3(key + ".html", zlib.gzipSync(html), "text/html", "gzip");
  await uploadFileToS3(key, zlib.gzipSync(json), "application/json", "gzip");

  // A single conditional write makes all staged objects visible together.
  const snapshot = { name, image: cover, tags, revision, publicationDigest };
  const result = existing
    ? dbInstance
        .update(projects)
        .set(snapshot)
        .where(
          and(
            eq(projects.id, existing.id),
            eq(projects.userId, userId),
            previousRevision === null ? isNull(projects.revision) : eq(projects.revision, previousRevision),
          ),
        )
        .run()
    : dbInstance
        .insert(projects)
        .values({ ...snapshot, projectId, userId, email })
        .onConflictDoNothing({ target: projects.projectId })
        .run();
  if (!result.changes) throw new PublicationConflict();
  return { projectId, revision };
}

export function getPublication(projectId: string, dbInstance = defaultDb) {
  if (!projectId) throw new Error("Missing project ID");
  return dbInstance.select().from(projects).where(eq(projects.projectId, projectId)).get();
}

export async function readPublishedContent({ projectId, revision }: Project): Promise<Content> {
  const key = publicationKey(encodeURIComponent(projectId), revision);
  const response = await fetch(`${process.env.APP_HOST}/${key}`, { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load the published project.");
  const data = await response.json();
  if (revision && data.revision !== revision) throw new Error("Incorrect publication revision");
  if (!data.content || !contentFiles.every((file) => typeof data.content[file] === "string")) {
    throw new Error("Invalid project files.");
  }
  return data.content;
}

export async function renameProject(projectId: string, userId: number, name: string, dbInstance = defaultDb) {
  const row = getPublication(projectId, dbInstance);
  if (!row || row.userId !== userId) throw new ProjectOwnershipError();
  const content = await readPublishedContent(row);
  return upload({
    projectId,
    name,
    content: { ...content },
    userId,
    email: row.email,
    tags: row.tags,
    previousRevision: row.revision,
    dbInstance,
  });
}
