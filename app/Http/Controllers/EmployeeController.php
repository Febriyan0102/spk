<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEmployeeRequest;
use App\Http\Requests\UpdateEmployeeRequest;
use App\Models\Employee;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('employees/index', ['employees' => Employee::query()->orderBy('name')->paginate(10)->withQueryString()]);
    }

    public function create(): Response
    {
        return Inertia::render('employees/form', ['employee' => null]);
    }

    public function store(StoreEmployeeRequest $request): RedirectResponse
    {
        Employee::create($request->validated());

        return to_route('employees.index')->with('success', 'Data karyawan berhasil ditambahkan.');
    }

    public function edit(Employee $employee): Response
    {
        return Inertia::render('employees/form', ['employee' => $employee]);
    }

    public function update(UpdateEmployeeRequest $request, Employee $employee): RedirectResponse
    {
        $employee->update($request->validated());

        return to_route('employees.index')->with('success', 'Data karyawan berhasil diperbarui.');
    }

    public function destroy(Employee $employee): RedirectResponse
    {
        if ($employee->assessments()->exists()) {
            return to_route('employees.index')->with('error', 'Karyawan sudah memiliki penilaian dan tidak dapat dihapus. Nonaktifkan karyawan sebagai gantinya.');
        }
        $employee->delete();

        return to_route('employees.index')->with('success', 'Data karyawan berhasil dihapus.');
    }
}
