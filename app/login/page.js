import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";

export default async function LoginPage({ searchParams }) {
  if (await isAdmin()) redirect("/");
  const params = await searchParams;
  return <main className="login-page"><section className="login-card">
    <div className="login-logo">Ш</div><p className="eyebrow">АДМИНИСТРАТИВНАЯ ПАНЕЛЬ</p>
    <h1>Вход в систему</h1><p className="muted">Введите учётные данные администратора школы.</p>
    {params?.error && <div className="form-error">Неверный логин или пароль. Проверьте настройки администратора.</div>}
    <form method="POST" action="/api/login" className="form-stack">
      <label>Логин<input type="text" name="username" autoComplete="username" required autoFocus /></label>
      <label>Пароль<input type="password" name="password" autoComplete="current-password" required /></label>
      <button className="button primary full-width" type="submit">Войти</button>
    </form><p className="login-note">Данные администратора задаются в переменных окружения Layero.</p>
  </section></main>;
}
