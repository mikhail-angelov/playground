import { NextResponse } from "next/server";
import { getUser } from "@/services/authService";

export async function screenUser(expectedId: unknown) {
  const user = await getUser();
  if (!user.id) return NextResponse.json({ error: "Sign in and reload this page." }, { status: 401 });
  if (user.id !== expectedId) {
    return NextResponse.json({ error: "Account changed. Reload this page before continuing." }, { status: 412 });
  }
  return user;
}
