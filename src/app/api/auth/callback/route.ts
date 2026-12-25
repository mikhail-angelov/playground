import { NextRequest, NextResponse } from "next/server";
import { auth, AUTH_COOKIE, APP_URL } from "@/services/authService";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(`${APP_URL}/?error=missing_token`);
  }

  try {
    const sessionToken = await auth(token);

    const path = searchParams.get("returnTo") ?? "";
    const target = /^\/draft\/[\w-]+(\?share=1)?$/.test(path) ? path : "/";
    const destination = new URL(target, APP_URL);
    destination.searchParams.set("signed_in", "1");
    const res = NextResponse.redirect(destination);
    res.cookies.set(AUTH_COOKIE, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return res;
  } catch {
    return NextResponse.redirect(`${APP_URL}/?error=invalid_token`);
  }
}
