<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Вход — Школьная система</title>
    <link rel="stylesheet" href="{{ asset('css/app.css') }}">
</head>
<body class="login-page">
    <div class="login-card">
        <div class="login-logo">Ш</div>
        <p class="eyebrow">АДМИНИСТРАТИВНАЯ ПАНЕЛЬ</p>
        <h1>Вход в систему</h1>
        <p class="muted">Введите учётные данные администратора школы.</p>
        @if ($errors->any())<div class="alert error">{{ $errors->first() }}</div>@endif
        <form method="POST" action="{{ route('login.store') }}" class="form-stack">
            @csrf
            <label>Логин<input type="text" name="username" value="{{ old('username') }}" autocomplete="username" required autofocus></label>
            <label>Пароль<input type="password" name="password" autocomplete="current-password" required></label>
            <button class="button primary full-width" type="submit">Войти</button>
        </form>
        <p class="login-note">Пароль администратора задаётся в настройках окружения сервера.</p>
    </div>
</body>
</html>
