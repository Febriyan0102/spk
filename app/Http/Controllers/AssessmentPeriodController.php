<?php

namespace App\Http\Controllers;

use App\Models\AssessmentPeriod;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AssessmentPeriodController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('periods/index', [
            'periods' => AssessmentPeriod::withCount('assessments')->latest('start_date')->paginate(10),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'status' => ['required', Rule::in(['draft', 'open', 'closed'])],
        ]);
        AssessmentPeriod::create($data);

        return to_route('periods.index')->with('success', 'Periode penilaian berhasil dibuat.');
    }

    public function update(Request $request, AssessmentPeriod $period): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'status' => ['required', Rule::in(['draft', 'open', 'closed'])],
        ]);
        $period->update($data);

        return to_route('periods.index')->with('success', 'Periode berhasil diperbarui.');
    }

    public function destroy(AssessmentPeriod $period): RedirectResponse
    {
        if ($period->assessments()->exists()) {
            return back()->with('error', 'Periode yang sudah memiliki penilaian tidak dapat dihapus.');
        }
        $period->delete();

        return to_route('periods.index')->with('success', 'Periode berhasil dihapus.');
    }
}
