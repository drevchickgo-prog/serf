@extends('layouts.app')

@section('title', $definition['title'])
@section('breadcrumb', $definition['title'])

@section('content')
<div class="page-heading">
    <div><p class="eyebrow">УПРАВЛЕНИЕ ДАННЫМИ</p><h1>{{ $definition['title'] }}</h1><p class="muted">Просмотр, добавление, изменение и удаление записей.</p></div>
    <a class="button primary" href="{{ route('admin.create', $entity) }}">＋ Добавить запись</a>
</div>

<section class="content-card">
    <div class="table-toolbar">
        <div><strong>{{ $records->total() }}</strong> записей</div>
        @if ($definition['search'] !== [])
            <form method="GET" action="{{ route('admin.index', $entity) }}" class="search-form">
                <input type="search" name="q" value="{{ $search }}" placeholder="Поиск по таблице..." aria-label="Поиск">
                <button class="button secondary small" type="submit">Найти</button>
                @if ($search !== '')<a class="clear-search" href="{{ route('admin.index', $entity) }}">Сбросить</a>@endif
            </form>
        @endif
    </div>
    <div class="table-wrap">
        <table>
            <thead><tr>@foreach ($definition['columns'] as $column)<th>{{ $column[1] }}</th>@endforeach<th class="actions-heading">Действия</th></tr></thead>
            <tbody>
            @forelse ($records as $record)
                <tr>
                    @foreach ($definition['columns'] as $column)
                        @php
                            $value = $record->{$column[0]} ?? null;
                            if ($column[0] === 'weekday_name' && isset($record->weekday)) {
                                $value = [1 => 'Понедельник', 2 => 'Вторник', 3 => 'Среда', 4 => 'Четверг', 5 => 'Пятница', 6 => 'Суббота'][(int) $record->weekday] ?? $record->weekday;
                            }
                            if (in_array($column[0], ['birth_date', 'grade_date', 'visit_date'], true) && $value) {
                                $value = \Illuminate\Support\Carbon::parse($value)->format('d.m.Y');
                            }
                        @endphp
                        <td>{{ $value === null || $value === '' ? '—' : $value }}</td>
                    @endforeach
                    <td class="row-actions">
                        <a class="icon-action edit" href="{{ route('admin.edit', [$entity, $record->id]) }}" title="Изменить" aria-label="Изменить">✎</a>
                        <form method="POST" action="{{ route('admin.destroy', [$entity, $record->id]) }}" onsubmit="return confirm('Удалить эту запись?');">
                            @csrf @method('DELETE')
                            <button class="icon-action delete" type="submit" title="Удалить" aria-label="Удалить">×</button>
                        </form>
                    </td>
                </tr>
            @empty
                <tr><td class="empty-cell" colspan="{{ count($definition['columns']) + 1 }}">Записи не найдены.</td></tr>
            @endforelse
            </tbody>
        </table>
    </div>
    @if ($records->hasPages())<div class="pagination-wrap">{{ $records->links() }}</div>@endif
</section>
@endsection
