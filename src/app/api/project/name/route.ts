import { NextRequest, NextResponse } from "next/server";
import { getUser } from "@/services/authService";
import { updateProject } from "@/services/projectsService";

export async function POST(req: NextRequest) {
  const user = await getUser();
  if (!user.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { name, projectId } = (await req.json().catch(() => null)) ?? {};
  if (typeof name !== "string" || !name.trim() || typeof projectId !== "string") {
    return NextResponse.json({ error: "Invalid name or project." }, { status: 400 });
  }
  const result = await updateProject(projectId, user.id, { name: name.trim() });
  if (!result.changes)
    return NextResponse.json({ error: "Cannot rename this project." }, { status: 403 });
  return NextResponse.json({ success: true });
}
