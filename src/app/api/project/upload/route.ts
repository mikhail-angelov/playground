import { NextRequest, NextResponse } from "next/server";
import { screenUser } from "@/app/api/account";
import { upload, ProjectOwnershipError, PublicationConflict } from "@/services/projectsService";
import { contentFiles } from "@/dto/project.dto";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const user = await screenUser(body?.accountId);
  if (user instanceof Response) return user;
  const { name, projectId, content, image, tags = [], previousRevision = null } = body;
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof projectId !== "string" ||
    !/^[\w-]{1,100}$/.test(projectId) ||
    (previousRevision !== null && typeof previousRevision !== "string") ||
    !content ||
    !contentFiles.every((file) => typeof content[file] === "string") ||
    !Array.isArray(tags) ||
    !tags.every((tag) => typeof tag === "string") ||
    (image != null && (typeof image !== "string" || !image.startsWith("data:image/png;base64,")))
  ) {
    return NextResponse.json({ error: "Check the project name, files and cover." }, { status: 400 });
  }
  try {
    const publication = await upload({
      reconcileOnly: body.reconcileOnly === true,
      previousRevision,
      name: name.trim(),
      projectId,
      content,
      image,
      tags,
      userId: user.id,
      email: user.email,
    });
    return NextResponse.json(publication);
  } catch (error) {
    if (error instanceof PublicationConflict) {
      return NextResponse.json(
        { error: "Another publication was saved. Open the published version or save your work as a copy." },
        { status: 409 },
      );
    }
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
