"use server";

import { db, users, projects } from "@/db";
import { telegramHandle } from "@/services/profileService";
import { publicationKey } from "@/services/publicationKey";
import { eq, sql } from "drizzle-orm";

export interface ProjectTelegramDto {
  id: number;
  projectId: string;
  name: string;
  image: string | null;
  url: string;
}

export async function getTelegramProjects(telegramNik: string): Promise<ProjectTelegramDto[]> {
  try {
    const handle = telegramHandle(telegramNik);
    if (!handle) return [];
    const matches = db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.telegram, handle))
      .limit(2)
      .all();
    if (!matches.length) return [];
    if (matches.length > 1) throw new Error("Ambiguous Telegram username");
    const [user] = matches;

    const userProjects = await db
      .select({
        id: projects.id,
        projectId: projects.projectId,
        name: projects.name,
        image: projects.image,
        revision: projects.revision,
      })
      .from(projects)
      .where(
        sql`${projects.userId} = ${user.id} AND EXISTS (
          SELECT 1 FROM json_each(${projects.tags}) WHERE value = 'telegram'
        )`,
      )
      .all();

    const result = userProjects.map(({ revision, ...proj }) => ({
      ...proj,
      url: `${process.env.APP_HOST}/${publicationKey(proj.projectId, revision)}.html`,
    }));
    return result;
  } catch {
    console.error("telegram_projects_failed");
    throw new Error("Could not load Telegram projects.");
  }
}
