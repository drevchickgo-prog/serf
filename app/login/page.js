import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";

export default async function LoginPage({ searchParams }) {
  if (await isAdmin()) redirect("/");
  const params = await searchParams;
  return <main className="login-page"><section className="login-card">
    <div className="login-logo">Ш</div><p className="eyebrow">АДМИНИСТРАТИВНАЯ ПАНЕЛЬ</p>
    <h1>Вход в систему</h1><p className="muted">Войдите с помощью email и пароля Supabase.</p>
    {params?.error && <div className="form-error">Неверный email или пароль. Проверьте учётную запись Supabase Auth.</div>}
    <form method="POST" action="/api/login" className="form-stack">
      <label>Email<input type="email" name="email" autoComplete="username" required autoFocus /></label>
      <label>Пароль<input type="password" name="password" autoComplete="current-password" required /></label>
      <button className="button primary full-width" type="submit">Войти</button>
    </form><p className="login-note">Учётная запись создаётся в Supabase → Authentication → Users.</p>
  </section></main>;
}
