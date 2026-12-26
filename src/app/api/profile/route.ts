import { NextResponse } from "next/server";
import { screenUser } from "@/app/api/account";
import { getProfile, saveProfile } from "@/services/profileService";

export async function GET(request: Request) {
  const user = await screenUser(Number(request.headers.get("X-Account-Id")));
  if (user instanceof Response) return user;
  try {
    return NextResponse.json(getProfile(user.id), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not load profile." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const input = await request.json().catch(() => null);
  const user = await screenUser(input?.accountId);
  if (user instanceof Response) return user;
  try {
    if (!saveProfile(user.id, input)) {
      return NextResponse.json({ error: "Check provider, API key and Telegram." }, { status: 400 });
    }
    return NextResponse.json(getProfile(user.id));
  } catch (error) {
    if ((error as { code?: string })?.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return NextResponse.json({ error: "This Telegram name is already in use." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not save profile." }, { status: 500 });
  }
}
