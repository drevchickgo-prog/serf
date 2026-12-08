@extends('layouts.app')

@section('title', ($record ? 'Изменить запись' : 'Добавить запись').' — '.$definition['title'])
@section('breadcrumb', $definition['title'])

@section('content')
<div class="page-heading"><div><p class="eyebrow">{{ $record ? 'РЕДАКТИРОВАНИЕ' : 'НОВАЯ ЗАПИСЬ' }}</p><h1>{{ $record ? 'Изменить запись' : 'Добавить запись' }}</h1><p class="muted">Раздел: {{ $definition['title'] }}. Данные сохраняются в Supabase PostgreSQL.</p></div></div>
<section class="content-card form-card">
    @if ($errors->any())
        <div class="alert error"><strong>Проверьте заполнение формы:</strong><ul>@foreach ($errors->all() as $error)<li>{{ $error }}</li>@endforeach</ul></div>
    @endif
    <form method="POST" action="{{ $record ? route('admin.update', [$entity, $record->id]) : route('admin.store', $entity) }}" class="form-stack">
        @csrf
        @if ($record) @method('PUT') @endif
        @foreach ($definition['fields'] as $name => $field)
            @php $current = old($name, $record?->{$name}); @endphp
            <label>
                <span>{{ $field['label'] }} @if (!($field['nullable'] ?? false))<em>*</em>@endif</span>
                @if ($field['type'] === 'select')
                    <select name="{{ $name }}" @if (!($field['nullable'] ?? false))required @endif>
                        <option value="">Выберите значение</option>
                        @foreach (($options[$name] ?? []) as $optionValue => $optionLabel)
                            <option value="{{ $optionValue }}" @selected((string) $current === (string) $optionValue)>{{ $optionLabel }}</option>
                        @endforeach
                    </select>
                @else
                    <input type="{{ $field['type'] }}" name="{{ $name }}" value="{{ $current }}" @if (!($field['nullable'] ?? false))required @endif @if ($field['type'] === 'number')min="1" @endif>
                @endif
                @error($name)<small class="field-error">{{ $message }}</small>@enderror
            </label>
        @endforeach
        <div class="form-actions"><button class="button primary" type="submit">{{ $record ? 'Сохранить изменения' : 'Добавить запись' }}</button><a class="button secondary" href="{{ route('admin.index', $entity) }}">Отмена</a></div>
    </form>
</section>
@endsection
