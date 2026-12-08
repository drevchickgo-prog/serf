<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('teachers', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('full_name', 100);
            $table->string('phone', 20)->nullable();
        });

        Schema::create('rooms', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('number', 10);
            $table->integer('capacity');
        });

        Schema::create('classes', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('name', 5);
            $table->integer('teacher_id')->nullable();
            $table->foreign('teacher_id')->references('id')->on('teachers')->nullOnDelete();
        });

        Schema::create('students', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('full_name', 100);
            $table->date('birth_date');
            $table->integer('class_id');
            $table->foreign('class_id')->references('id')->on('classes')->restrictOnDelete();
        });

        Schema::create('parents', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('full_name', 100);
            $table->string('phone', 20);
            $table->integer('student_id');
            $table->foreign('student_id')->references('id')->on('students')->cascadeOnDelete();
        });

        Schema::create('subjects', function (Blueprint $table): void {
            $table->increments('id');
            $table->string('name', 50);
        });

        Schema::create('lessons', function (Blueprint $table): void {
            $table->increments('id');
            $table->integer('class_id');
            $table->integer('subject_id');
            $table->integer('teacher_id');
            $table->integer('room_id');
            $table->smallInteger('weekday');
            $table->smallInteger('lesson_num');

            $table->foreign('class_id')->references('id')->on('classes')->restrictOnDelete();
            $table->foreign('subject_id')->references('id')->on('subjects')->restrictOnDelete();
            $table->foreign('teacher_id')->references('id')->on('teachers')->restrictOnDelete();
            $table->foreign('room_id')->references('id')->on('rooms')->restrictOnDelete();
            $table->unique(['class_id', 'weekday', 'lesson_num'], 'lessons_class_day_num_unique');
        });

        Schema::create('grades', function (Blueprint $table): void {
            $table->increments('id');
            $table->integer('student_id');
            $table->integer('subject_id');
            $table->smallInteger('grade');
            $table->date('grade_date');

            $table->foreign('student_id')->references('id')->on('students')->cascadeOnDelete();
            $table->foreign('subject_id')->references('id')->on('subjects')->restrictOnDelete();
        });

        Schema::create('attendance', function (Blueprint $table): void {
            $table->increments('id');
            $table->integer('student_id');
            $table->date('visit_date');
            $table->string('status', 20);

            $table->foreign('student_id')->references('id')->on('students')->cascadeOnDelete();
        });

        DB::statement('ALTER TABLE rooms ADD CONSTRAINT rooms_capacity_positive CHECK (capacity > 0)');
        DB::statement('ALTER TABLE lessons ADD CONSTRAINT lessons_weekday_range CHECK (weekday BETWEEN 1 AND 6)');
        DB::statement('ALTER TABLE lessons ADD CONSTRAINT lessons_number_positive CHECK (lesson_num > 0)');
        DB::statement('ALTER TABLE grades ADD CONSTRAINT grades_value_range CHECK (grade BETWEEN 2 AND 5)');
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance');
        Schema::dropIfExists('grades');
        Schema::dropIfExists('lessons');
        Schema::dropIfExists('subjects');
        Schema::dropIfExists('parents');
        Schema::dropIfExists('students');
        Schema::dropIfExists('classes');
        Schema::dropIfExists('rooms');
        Schema::dropIfExists('teachers');
    }
};
