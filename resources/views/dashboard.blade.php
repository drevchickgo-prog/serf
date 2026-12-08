@extends('layouts.app')

@section('title', 'Главная')
@section('breadcrumb', 'Главная')

@section('content')
<div class="page-heading">
    <div><p class="eyebrow">ОБЗОР СИСТЕМЫ</p><h1>Главная панель</h1><p class="muted">Основная информация о школьной базе данных.</p></div>
</div>

<section class="stats-grid">
    @foreach ($stats as $stat)
        <a class="stat-card" href="{{ route('admin.index', $stat['key']) }}">
            <div class="stat-top"><span class="stat-label">{{ $stat['title'] }}</span><span class="stat-icon">{{ ['♙','♟','▦','⌂','♡','▤','◷','★','✓'][$loop->index] }}</span></div>
            <div class="stat-value">{{ number_format($stat['count'], 0, ',', ' ') }}</div>
            <div class="stat-foot">Открыть раздел →</div>
        </a>
    @endforeach
</section>

<section class="content-card recent-card">
    <div class="card-heading"><div><h2>Последние добавленные ученики</h2><p class="muted">Пять последних записей в таблице students</p></div><a class="button secondary small" href="{{ route('admin.index', 'students') }}">Все ученики</a></div>
    @if ($recentStudents->isEmpty())
        <div class="empty-state">В таблице учеников пока нет записей.</div>
    @else
        <div class="table-wrap"><table><thead><tr><th>ФИО</th><th>Дата рождения</th><th>Класс</th></tr></thead><tbody>
        @foreach ($recentStudents as $student)
            <tr><td class="primary-cell">{{ $student->full_name }}</td><td>{{ $student->birth_date ? \Illuminate\Support\Carbon::parse($student->birth_date)->format('d.m.Y') : '—' }}</td><td><span class="class-pill">{{ $student->class_name ?? 'Не указан' }}</span></td></tr>
        @endforeach
        </tbody></table></div>
    @endif
</section>
@endsection
