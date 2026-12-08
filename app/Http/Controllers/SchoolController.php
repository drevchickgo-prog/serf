<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Grade;
use App\Models\Lesson;
use App\Models\Room;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentParent;
use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\View\View;

class SchoolController extends Controller
{
    /**
     * Описание существующих таблиц. Названия таблиц и полей соответствуют схеме Supabase.
     */
    private const ENTITIES = [
        'teachers' => [
            'title' => 'Учителя', 'table' => 'teachers', 'model' => Teacher::class,
            'columns' => [['id', 'ID'], ['full_name', 'ФИО'], ['phone', 'Телефон']],
            'search' => ['full_name', 'phone'],
            'fields' => [
                'full_name' => ['label' => 'ФИО учителя', 'type' => 'text', 'rules' => 'required|string|max:100'],
                'phone' => ['label' => 'Телефон', 'type' => 'tel', 'rules' => 'nullable|string|max:20', 'nullable' => true],
            ],
        ],
        'rooms' => [
            'title' => 'Кабинеты', 'table' => 'rooms', 'model' => Room::class,
            'columns' => [['id', 'ID'], ['number', 'Номер кабинета'], ['capacity', 'Вместимость']],
            'search' => ['number'],
            'fields' => [
                'number' => ['label' => 'Номер кабинета', 'type' => 'text', 'rules' => 'required|string|max:10'],
                'capacity' => ['label' => 'Вместимость', 'type' => 'number', 'rules' => 'required|integer|min:1'],
            ],
        ],
        'classes' => [
            'title' => 'Классы', 'table' => 'classes', 'model' => SchoolClass::class,
            'columns' => [['id', 'ID'], ['name', 'Название'], ['teacher_name', 'Классный руководитель']],
            'search' => ['name'],
            'joins' => [['teachers as teacher', 'teacher.id', '=', 't.teacher_id']],
            'select' => ['teacher.full_name as teacher_name'],
            'fields' => [
                'name' => ['label' => 'Название класса', 'type' => 'text', 'rules' => 'required|string|max:5'],
                'teacher_id' => ['label' => 'Классный руководитель', 'type' => 'select', 'rules' => 'nullable|integer|exists:teachers,id', 'options' => ['teachers', 'full_name'], 'nullable' => true],
            ],
        ],
        'students' => [
            'title' => 'Ученики', 'table' => 'students', 'model' => Student::class,
            'columns' => [['id', 'ID'], ['full_name', 'ФИО ученика'], ['birth_date', 'Дата рождения'], ['class_name', 'Класс']],
            'search' => ['full_name'],
            'joins' => [['classes as school_class', 'school_class.id', '=', 't.class_id']],
            'select' => ['school_class.name as class_name'],
            'fields' => [
                'full_name' => ['label' => 'ФИО ученика', 'type' => 'text', 'rules' => 'required|string|max:100'],
                'birth_date' => ['label' => 'Дата рождения', 'type' => 'date', 'rules' => 'required|date|before_or_equal:today'],
                'class_id' => ['label' => 'Класс', 'type' => 'select', 'rules' => 'required|integer|exists:classes,id', 'options' => ['classes', 'name']],
            ],
        ],
        'parents' => [
            'title' => 'Родители', 'table' => 'parents', 'model' => StudentParent::class,
            'columns' => [['id', 'ID'], ['full_name', 'ФИО родителя'], ['phone', 'Телефон'], ['student_name', 'Ученик']],
            'search' => ['full_name', 'phone'],
            'joins' => [['students as student', 'student.id', '=', 't.student_id']],
            'select' => ['student.full_name as student_name'],
            'fields' => [
                'full_name' => ['label' => 'ФИО родителя', 'type' => 'text', 'rules' => 'required|string|max:100'],
                'phone' => ['label' => 'Телефон', 'type' => 'tel', 'rules' => 'required|string|max:20'],
                'student_id' => ['label' => 'Ученик', 'type' => 'select', 'rules' => 'required|integer|exists:students,id', 'options' => ['students', 'full_name']],
            ],
        ],
        'subjects' => [
            'title' => 'Предметы', 'table' => 'subjects', 'model' => Subject::class,
            'columns' => [['id', 'ID'], ['name', 'Название предмета']],
            'search' => ['name'],
            'fields' => [
                'name' => ['label' => 'Название предмета', 'type' => 'text', 'rules' => 'required|string|max:50'],
            ],
        ],
        'lessons' => [
            'title' => 'Расписание', 'table' => 'lessons', 'model' => Lesson::class,
            'columns' => [['id', 'ID'], ['class_name', 'Класс'], ['subject_name', 'Предмет'], ['teacher_name', 'Учитель'], ['room_number', 'Кабинет'], ['weekday_name', 'День'], ['lesson_num', '№ урока']],
            'search' => [],
            'joins' => [
                ['classes as school_class', 'school_class.id', '=', 't.class_id'],
                ['subjects as subject', 'subject.id', '=', 't.subject_id'],
                ['teachers as teacher', 'teacher.id', '=', 't.teacher_id'],
                ['rooms as room', 'room.id', '=', 't.room_id'],
            ],
            'select' => ['school_class.name as class_name', 'subject.name as subject_name', 'teacher.full_name as teacher_name', 'room.number as room_number'],
            'fields' => [
                'class_id' => ['label' => 'Класс', 'type' => 'select', 'rules' => 'required|integer|exists:classes,id', 'options' => ['classes', 'name']],
                'subject_id' => ['label' => 'Предмет', 'type' => 'select', 'rules' => 'required|integer|exists:subjects,id', 'options' => ['subjects', 'name']],
                'teacher_id' => ['label' => 'Учитель', 'type' => 'select', 'rules' => 'required|integer|exists:teachers,id', 'options' => ['teachers', 'full_name']],
                'room_id' => ['label' => 'Кабинет', 'type' => 'select', 'rules' => 'required|integer|exists:rooms,id', 'options' => ['rooms', 'number']],
                'weekday' => ['label' => 'День недели', 'type' => 'select', 'rules' => 'required|integer|between:1,6', 'values' => [1 => 'Понедельник', 2 => 'Вторник', 3 => 'Среда', 4 => 'Четверг', 5 => 'Пятница', 6 => 'Суббота']],
                'lesson_num' => ['label' => 'Номер урока', 'type' => 'number', 'rules' => 'required|integer|between:1,20'],
            ],
        ],
        'grades' => [
            'title' => 'Оценки', 'table' => 'grades', 'model' => Grade::class,
            'columns' => [['id', 'ID'], ['student_name', 'Ученик'], ['subject_name', 'Предмет'], ['grade', 'Оценка'], ['grade_date', 'Дата']],
            'search' => [],
            'joins' => [['students as student', 'student.id', '=', 't.student_id'], ['subjects as subject', 'subject.id', '=', 't.subject_id']],
            'select' => ['student.full_name as student_name', 'subject.name as subject_name'],
            'fields' => [
                'student_id' => ['label' => 'Ученик', 'type' => 'select', 'rules' => 'required|integer|exists:students,id', 'options' => ['students', 'full_name']],
                'subject_id' => ['label' => 'Предмет', 'type' => 'select', 'rules' => 'required|integer|exists:subjects,id', 'options' => ['subjects', 'name']],
                'grade' => ['label' => 'Оценка', 'type' => 'select', 'rules' => 'required|integer|in:2,3,4,5', 'values' => [2 => '2', 3 => '3', 4 => '4', 5 => '5']],
                'grade_date' => ['label' => 'Дата выставления', 'type' => 'date', 'rules' => 'required|date'],
            ],
        ],
        'attendance' => [
            'title' => 'Посещаемость', 'table' => 'attendance', 'model' => Attendance::class,
            'columns' => [['id', 'ID'], ['student_name', 'Ученик'], ['visit_date', 'Дата занятия'], ['status', 'Статус']],
            'search' => [],
            'joins' => [['students as student', 'student.id', '=', 't.student_id']],
            'select' => ['student.full_name as student_name'],
            'fields' => [
                'student_id' => ['label' => 'Ученик', 'type' => 'select', 'rules' => 'required|integer|exists:students,id', 'options' => ['students', 'full_name']],
                'visit_date' => ['label' => 'Дата занятия', 'type' => 'date', 'rules' => 'required|date'],
                'status' => ['label' => 'Статус посещения', 'type' => 'select', 'rules' => 'required|string|max:20', 'values' => ['Присутствовал' => 'Присутствовал', 'Болел' => 'Болел', 'Отсутствовал' => 'Отсутствовал']],
            ],
        ],
    ];

    public function login(): View|RedirectResponse
    {
        if (session('school_admin_authenticated')) {
            return redirect()->route('dashboard');
        }

        return view('auth.login');
    }

    public function authenticate(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'max:100'],
            'password' => ['required', 'string', 'max:200'],
        ]);

        $configuredUsername = (string) config('school.admin_username');
        $passwordHash = (string) config('school.admin_password_hash');

        if (
            $passwordHash === '' ||
            ! hash_equals($configuredUsername, $data['username']) ||
            ! Hash::check($data['password'], $passwordHash)
        ) {
            return back()
                ->withErrors(['username' => 'Неверный логин или пароль. Проверьте настройки администратора.'])
                ->onlyInput('username');
        }

        $request->session()->regenerate();
        $request->session()->put('school_admin_authenticated', true);

        return redirect()->intended(route('dashboard'));
    }

    public function logout(Request $request): RedirectResponse
    {
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }

    public function dashboard(): View
    {
        $stats = [];
        foreach (self::ENTITIES as $key => $entity) {
            $model = $entity['model'];
            $stats[] = ['key' => $key, 'title' => $entity['title'], 'count' => $model::query()->count()];
        }

        $recentStudents = Student::query()
            ->with('schoolClass')
            ->orderByDesc('id')
            ->limit(5)
            ->get();

        return view('dashboard', compact('stats', 'recentStudents'));
    }

    public function index(Request $request, string $entity): View
    {
        $definition = $this->definition($entity);
        $query = $this->baseQuery($definition);

        $search = trim((string) $request->query('q', ''));
        if ($search !== '' && $definition['search'] !== []) {
            $query->where(function ($builder) use ($definition, $search): void {
                foreach ($definition['search'] as $column) {
                    $builder->orWhere('t.'.$column, 'ILIKE', '%'.$search.'%');
                }
            });
        }

        $records = $query->orderByDesc('t.id')->paginate(15)->withQueryString();

        return view('entities.index', compact('entity', 'definition', 'records', 'search'));
    }

    public function create(string $entity): View
    {
        return $this->form($entity, null);
    }

    public function store(Request $request, string $entity): RedirectResponse
    {
        $definition = $this->definition($entity);
        $model = $definition['model'];
        $model::query()->create($request->validate($this->rules($definition)));

        return redirect()->route('admin.index', $entity)->with('success', 'Запись успешно добавлена.');
    }

    public function edit(string $entity, int $id): View
    {
        $definition = $this->definition($entity);
        $model = $definition['model'];
        $record = $model::query()->findOrFail($id);

        return $this->form($entity, $record);
    }

    public function update(Request $request, string $entity, int $id): RedirectResponse
    {
        $definition = $this->definition($entity);
        $model = $definition['model'];
        $record = $model::query()->findOrFail($id);
        $record->fill($request->validate($this->rules($definition)))->save();

        return redirect()->route('admin.index', $entity)->with('success', 'Изменения успешно сохранены.');
    }

    public function destroy(string $entity, int $id): RedirectResponse
    {
        $definition = $this->definition($entity);
        $model = $definition['model'];
        $record = $model::query()->findOrFail($id);

        try {
            $record->delete();
        } catch (QueryException $exception) {
            report($exception);

            return redirect()
                ->route('admin.index', $entity)
                ->with('error', 'Не удалось удалить запись: на неё могут ссылаться другие записи. Сначала измените связанные данные.');
        }

        return redirect()->route('admin.index', $entity)->with('success', 'Запись удалена.');
    }

    private function definition(string $key): array
    {
        abort_unless(isset(self::ENTITIES[$key]), 404);

        return self::ENTITIES[$key];
    }

    private function baseQuery(array $definition)
    {
        $model = $definition['model'];
        $query = $model::query()->from($definition['table'].' as t')->select('t.*');

        foreach ($definition['joins'] ?? [] as $join) {
            $query->leftJoin(...$join);
        }

        foreach ($definition['select'] ?? [] as $select) {
            $query->addSelect($select);
        }

        return $query;
    }

    private function rules(array $definition): array
    {
        $rules = [];
        foreach ($definition['fields'] as $name => $field) {
            $rules[$name] = $field['rules'];
        }

        return $rules;
    }

    private function form(string $entity, ?object $record): View
    {
        $definition = $this->definition($entity);
        $options = [];

        foreach ($definition['fields'] as $name => $field) {
            if (isset($field['options'])) {
                [$table, $label] = $field['options'];
                $options[$name] = DB::table($table)->orderBy($label)->pluck($label, 'id')->all();
            } elseif (isset($field['values'])) {
                $options[$name] = $field['values'];
            }
        }

        return view('entities.form', compact('entity', 'definition', 'record', 'options'));
    }
}
