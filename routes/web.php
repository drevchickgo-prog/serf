<?php

use App\Http\Controllers\SchoolController;
use Illuminate\Support\Facades\Route;

Route::get('/login', [SchoolController::class, 'login'])->name('login');
Route::post('/login', [SchoolController::class, 'authenticate'])->name('login.store');

Route::middleware('school.admin')->group(function (): void {
    Route::get('/', [SchoolController::class, 'dashboard'])->name('dashboard');
    Route::post('/logout', [SchoolController::class, 'logout'])->name('logout');

    Route::prefix('admin/{entity}')
        ->name('admin.')
        ->controller(SchoolController::class)
        ->group(function (): void {
            Route::get('/', 'index')->name('index');
            Route::get('/create', 'create')->name('create');
            Route::post('/', 'store')->name('store');
            Route::get('/{id}/edit', 'edit')->whereNumber('id')->name('edit');
            Route::put('/{id}', 'update')->whereNumber('id')->name('update');
            Route::delete('/{id}', 'destroy')->whereNumber('id')->name('destroy');
        });
});
