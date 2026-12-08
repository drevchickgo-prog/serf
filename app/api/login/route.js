import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const SITE_URL = "https://serf-ubih.layero.app";

export async function POST(request) {
  const form = await request.formData();
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const response = NextResponse.redirect(new URL("/login?error=1", SITE_URL), 303);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        }
      }
    }
  );

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return response;

  const success = NextResponse.redirect(new URL("/", SITE_URL), 303);
  response.cookies.getAll().forEach(cookie => success.cookies.set(cookie));
  return success;
}
