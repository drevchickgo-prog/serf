import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { makeSession, sessionCookieName } from "@/lib/auth";

export async function POST(request) {
  const form = await request.formData();
  const username = String(form.get("username") || "");
  const password = String(form.get("password") || "");
  const expectedUser = process.env.ADMIN_USERNAME || "";
  const passwordHash = process.env.ADMIN_PASSWORD_HASH || "";

  if (!expectedUser || !passwordHash || username !== expectedUser || !(await bcrypt.compare(password, passwordHash))) {
    return NextResponse.redirect(new URL("/login?error=1", request.url), 303);
  }

  const response = NextResponse.redirect(new URL("/", request.url), 303);
  response.cookies.set(sessionCookieName, makeSession(), {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 60 * 60 * 8
  });
  return response;
}
