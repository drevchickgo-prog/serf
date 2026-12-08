import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

function publicUrl(request, path) {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
  const host = forwardedHost || "serf-ubih.layero.app";
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  const protocol = forwardedProto === "http" ? "http" : "https";
  return new URL(path, protocol + "://" + host);
}

export async function POST(request) {
  const response = NextResponse.redirect(publicUrl(request, "/login"), 303);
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
  await supabase.auth.signOut();
  return response;
}
