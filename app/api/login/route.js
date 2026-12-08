import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const SITE_URL = "https://serf-ubih.layero.app";

export async function POST(request) {
  const form = await request.formData();
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");

  // Создаём один ответ и сохраняем в нём cookies Supabase.
  const response = NextResponse.redirect(new URL("/login?error=1", SITE_URL), 303);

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
  response.headers.set("Location", new URL("/", SITE_URL).toString());
  return response;
}
