import { NextRequest, NextResponse } from "next/server";
import { getUser } from "@/services/authService";
import { upload, ProjectOwnershipError } from "@/services/projectsService";
import { contentFiles } from "@/dto/project.dto";

export async function POST(req: NextRequest) {
  const user = await getUser();
  if (!user.id) return NextResponse.json({ error: "Sign in to publish." }, { status: 401 });
  const body = await req.json().catch(() => null);
  const { name, projectId, content, image, tags = [] } = body ?? {};
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof projectId !== "string" ||
    !/^[\w-]{1,100}$/.test(projectId) ||
    !content ||
    !contentFiles.every((file) => typeof content[file] === "string") ||
    !Array.isArray(tags) ||
    !tags.every((tag) => typeof tag === "string") ||
    (image != null && (typeof image !== "string" || !image.startsWith("data:image/png;base64,")))
  ) {
    return NextResponse.json(
      { error: "Check the project name, files and cover." },
      { status: 400 },
    );
  }
  try {
    await upload({
      name: name.trim(),
      projectId,
      content,
      image,
      tags,
      userId: user.id,
      email: user.email,
    });
    return NextResponse.json({ projectId });
  } catch (error) {
    if (error instanceof ProjectOwnershipError) {
      return NextResponse.json(
        { error: "Only the owner can update this project. Make a copy first." },
        { status: 403 },
      );
    }
    return NextResponse.json(
      { error: "Publishing failed. Your draft is still here. Please retry." },
      { status: 502 },
    );
  }
}
