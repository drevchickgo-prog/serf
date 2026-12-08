<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Школьная система') — {{ config('app.name') }}</title>
    <link rel="stylesheet" href="{{ asset('css/app.css') }}">
</head>
<body>
<div class="app-shell">
    <aside class="sidebar" id="sidebar">
        <a class="brand" href="{{ route('dashboard') }}">
            <span class="brand-mark">Ш</span>
            <span><strong>Школьная система</strong><small>Панель управления</small></span>
        </a>
        <div class="nav-caption">РАБОЧАЯ ОБЛАСТЬ</div>
        <nav class="navigation">
            <a class="nav-link {{ request()->routeIs('dashboard') ? 'active' : '' }}" href="{{ route('dashboard') }}"><span class="nav-icon">▦</span><span>Главная</span></a>
            @foreach (['students' => ['Ученики','♙'], 'teachers' => ['Учителя','♟'], 'parents' => ['Родители','♡'], 'classes' => ['Классы','▦'], 'rooms' => ['Кабинеты','⌂'], 'subjects' => ['Предметы','▤'], 'lessons' => ['Расписание','◷'], 'grades' => ['Оценки','★'], 'attendance' => ['Посещаемость','✓']] as $key => $item)
                <a class="nav-link {{ request()->route('entity') === $key ? 'active' : '' }}" href="{{ route('admin.index', $key) }}"><span class="nav-icon">{{ $item[1] }}</span><span>{{ $item[0] }}</span></a>
            @endforeach
        </nav>
        <div class="sidebar-bottom">
            <div class="admin-chip"><span class="avatar">А</span><span><strong>Администратор</strong><small>Управление школой</small></span></div>
            <form method="POST" action="{{ route('logout') }}">@csrf<button class="logout-button" type="submit">↪ Выйти</button></form>
        </div>
    </aside>
    <main class="main-area">
        <header class="topbar">
            <button type="button" class="menu-toggle" id="menuToggle" aria-label="Открыть меню">☰</button>
            <div class="breadcrumbs">Школа <span>/</span> @yield('breadcrumb', 'Главная')</div>
            <div class="topbar-right"><span class="status-dot"></span> Подключение к Supabase через сервер</div>
        </header>
        <div class="page-content">
            @if (session('success'))<div class="alert success" role="status">{{ session('success') }}</div>@endif
            @if (session('error'))<div class="alert error" role="alert">{{ session('error') }}</div>@endif
            @yield('content')
        </div>
        <footer class="footer">Школьная информационная система <span>Laravel · Supabase PostgreSQL</span></footer>
    </main>
</div>
<script>
document.getElementById('menuToggle')?.addEventListener('click', () => document.getElementById('sidebar')?.classList.toggle('open'));
</script>
</body>
</html>
