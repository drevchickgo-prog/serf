import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";

export default async function LoginPage({ searchParams }) {
  if (await isAdmin()) redirect("/");
  const params = await searchParams;

  return (
    <main className="login-page">
      <section className="login-layout">
        <aside className="login-intro">
          <div className="login-brand">
            <div className="login-logo">Ш</div>
            <div>
              <strong>Школьная система</strong>
              <span>Управление и учёт</span>
            </div>
          </div>
          <div className="login-welcome">
            <span className="login-kicker">ЕДИНОЕ ПРОСТРАНСТВО ШКОЛЫ</span>
            <h1>Всё важное<br />для школьной<br /><span>жизни.</span></h1>
            <p>Удобный доступ к информации об учениках, учителях, классах и учебном процессе.</p>
          </div>
          <div className="login-side-footer">
            <span className="login-side-dot"></span>
            Информационная система школы
          </div>
        </aside>

        <div className="login-form-side">
          <div className="login-form-wrap">
            <div className="login-mobile-brand">
              <div className="login-logo">Ш</div>
              <strong>Школьная система</strong>
            </div>
            <span className="login-kicker">РАДЫ ВАС ВИДЕТЬ</span>
            <h2>Вход в систему</h2>
            <p className="login-description">Введите данные своей учётной записи, чтобы продолжить.</p>

            {params?.error && (
              <div className="form-error" role="alert">
                Не удалось войти. Проверьте правильность email и пароля.
              </div>
            )}

            <form method="POST" action="/api/login" className="form-stack login-form">
              <label>
                Электронная почта
                <input type="email" name="email" placeholder="name@example.com" autoComplete="username" required autoFocus />
              </label>
              <label>
                Пароль
                <input type="password" name="password" placeholder="Введите пароль" autoComplete="current-password" required />
              </label>
              <button className="button primary full-width login-submit" type="submit">
                Войти в аккаунт <span aria-hidden="true">→</span>
              </button>
            </form>
            <p className="login-security"><span aria-hidden="true">◈</span> Ваши данные защищены системой авторизации.</p>
          </div>
          <div className="login-bottom-note">© Школьная информационная система</div>
        </div>
      </section>
    </main>
  );
}
