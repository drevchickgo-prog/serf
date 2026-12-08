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
  const form = await request.formData();
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");

  // Создаём один ответ и сохраняем в нём cookies Supabase.
  const response = NextResponse.redirect(publicUrl(request, "/login?error=1"), 303);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        }
      }
    }
  );

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return response;
  }

  // Меняем только адрес перенаправления, не создавая новый ответ.
  // Так cookies сессии остаются в ответе и браузер их получает.
  response.headers.set("Location", publicUrl(request, "/").toString());
  return response;
}
