import { NextRequest, NextResponse } from "next/server";
import { screenUser } from "@/app/api/account";
import { renameProject, PublicationConflict, ProjectOwnershipError } from "@/services/projectsService";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const user = await screenUser(body?.accountId);
  if (user instanceof Response) return user;
  const { name, projectId } = body;
  if (typeof name !== "string" || !name.trim() || typeof projectId !== "string") {
    return NextResponse.json({ error: "Invalid name or project." }, { status: 400 });
  }
  try {
    const result = await renameProject(projectId, user.id, name.trim());
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    if (error instanceof ProjectOwnershipError) {
      return NextResponse.json({ error: "Cannot rename this project." }, { status: 403 });
    }
    if (error instanceof PublicationConflict) {
      return NextResponse.json({ error: "The project changed. Reload and retry." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not publish the new name." }, { status: 502 });
  }
}
