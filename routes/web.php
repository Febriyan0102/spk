<?php

use App\Http\Controllers\AssessmentController;
use App\Http\Controllers\AssessmentImportController;
use App\Http\Controllers\AssessmentPeriodController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CriteriaController;
use App\Http\Controllers\CriterionParameterController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\ResultController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function (): void {
    Route::get('login', [AuthController::class, 'create'])->name('login');
    Route::post('login', [AuthController::class, 'store'])->name('login.store');
});

Route::middleware('auth')->group(function (): void {
    Route::post('logout', [AuthController::class, 'destroy'])->name('logout');
    Route::get('/', DashboardController::class)->name('home');

    Route::middleware('role:admin')->group(function (): void {
        Route::resource('employees', EmployeeController::class)->except(['show']);
        Route::resource('criteria', CriteriaController::class)->except(['show']);
        Route::resource('users', UserController::class)->except(['show']);

        Route::get('criteria/{criterion}/parameters', [CriterionParameterController::class, 'index'])->name('criteria.parameters.index');
        Route::post('criteria/{criterion}/parameters', [CriterionParameterController::class, 'store'])->name('criteria.parameters.store');
        Route::delete('criteria/{criterion}/parameters/{parameter}', [CriterionParameterController::class, 'destroy'])->name('criteria.parameters.destroy');

        Route::get('periods', [AssessmentPeriodController::class, 'index'])->name('periods.index');
        Route::post('periods', [AssessmentPeriodController::class, 'store'])->name('periods.store');
        Route::put('periods/{period}', [AssessmentPeriodController::class, 'update'])->name('periods.update');
        Route::delete('periods/{period}', [AssessmentPeriodController::class, 'destroy'])->name('periods.destroy');
    });

    Route::middleware('role:penilai')->group(function (): void {
        Route::get('assessments', [AssessmentController::class, 'index'])->name('assessments.index');
        Route::get('assessments/create', [AssessmentController::class, 'create'])->name('assessments.create');
        Route::post('assessments', [AssessmentController::class, 'store'])->name('assessments.store');
        Route::get('assessments/{assessment}/edit', [AssessmentController::class, 'edit'])->name('assessments.edit');
        Route::put('assessments/{assessment}', [AssessmentController::class, 'update'])->name('assessments.update');
        Route::delete('assessments/{assessment}', [AssessmentController::class, 'destroy'])->name('assessments.destroy');

        Route::get('assessments/import', [AssessmentImportController::class, 'create'])->name('assessments.import');
        Route::post('assessments/import', [AssessmentImportController::class, 'store'])->name('assessments.import.store');
        Route::get('assessments/import/template', [AssessmentImportController::class, 'template'])->name('assessments.import.template');
    });

    Route::get('results', [ResultController::class, 'index'])->name('results.index');
    Route::get('results/{period}', [ResultController::class, 'show'])->name('results.show');
    Route::get('results/{period}/pdf', [ResultController::class, 'exportPdf'])->name('results.pdf');
    Route::get('results/{period}/excel', [ResultController::class, 'exportExcel'])->name('results.excel');
});
