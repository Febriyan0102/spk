<?php

namespace App\Http\Controllers;

use App\Models\Criteria;
use App\Models\CriterionParameter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CriterionParameterController extends Controller
{
    public function index(Criteria $criterion): Response
    {
        return Inertia::render('parameters/index', [
            'criterion' => $criterion,
            'parameters' => $criterion->parameters()->get(),
        ]);
    }

    public function store(Request $request, Criteria $criterion): RedirectResponse
    {
        $data = $request->validate([
            'score' => ['required', 'integer', 'between:1,5'],
            'label' => ['required', 'string', 'max:100'],
            'min_value' => ['nullable', 'numeric'],
            'max_value' => ['nullable', 'numeric', 'gte:min_value'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        $criterion->parameters()->updateOrCreate(['score' => $data['score']], $data);

        return back()->with('success', 'Parameter rating berhasil disimpan.');
    }

    public function destroy(Criteria $criterion, CriterionParameter $parameter): RedirectResponse
    {
        abort_unless($parameter->criterion_id === $criterion->id, 404);
        $parameter->delete();

        return back()->with('success', 'Parameter dihapus.');
    }
}
