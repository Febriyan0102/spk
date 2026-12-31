<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCriteriaRequest;
use App\Http\Requests\UpdateCriteriaRequest;
use App\Models\Criteria;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CriteriaController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('criteria/index', ['criteria' => Criteria::query()->with('parameters')->orderBy('sort_order')->orderBy('code')->paginate(10)]);
    }

    public function create(): Response
    {
        return Inertia::render('criteria/form', ['criterion' => null]);
    }

    public function store(StoreCriteriaRequest $request): RedirectResponse
    {
        Criteria::create($request->validated());

        return to_route('criteria.index')->with('success', 'Kriteria berhasil ditambahkan.');
    }

    public function edit(Criteria $criterion): Response
    {
        return Inertia::render('criteria/form', ['criterion' => $criterion]);
    }

    public function update(UpdateCriteriaRequest $request, Criteria $criterion): RedirectResponse
    {
        $criterion->update($request->validated());

        return to_route('criteria.index')->with('success', 'Kriteria berhasil diperbarui.');
    }

    public function destroy(Criteria $criterion): RedirectResponse
    {
        if ($criterion->assessmentScores()->exists()) {
            return to_route('criteria.index')->with('error', 'Kriteria sudah dipakai pada penilaian dan tidak dapat dihapus.');
        }
        $criterion->delete();

        return to_route('criteria.index')->with('success', 'Kriteria berhasil dihapus.');
    }
}
