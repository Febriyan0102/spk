<?php

namespace App\Http\Controllers;

use App\Models\Assessment;
use App\Models\AssessmentPeriod;
use App\Models\Criteria;
use App\Models\Employee;
use App\Services\AssessmentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AssessmentController extends Controller
{
    public function __construct(
        private readonly AssessmentService $assessmentService,
    ) {}

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $assessments = Assessment::with(['employee', 'period'])
            ->when($search !== '', function ($query) use ($search): void {
                $query->whereHas('employee', function ($q) use ($search): void {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('employee_code', 'like', "%{$search}%");
                })->orWhereHas('period', function ($q) use ($search): void {
                    $q->where('name', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('assessments/index', [
            'assessments' => $assessments,
            'periods' => AssessmentPeriod::orderByDesc('start_date')->get(['id', 'name']),
            'filters' => ['search' => $search],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('assessments/create', [
            'periods' => AssessmentPeriod::where('status', 'open')->orderByDesc('start_date')->get(['id', 'name']),
            'employees' => Employee::where('is_active', true)->orderBy('name')->get(['id', 'employee_code', 'name']),
            'criteria' => $this->activeCriteriaWithParameters(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'assessment_period_id' => ['required', 'exists:assessment_periods,id'],
            'employee_id' => ['required', 'exists:employees,id'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'input_mode' => ['nullable', Rule::in(['rating', 'raw'])],
            'ratings' => ['required_without:raw_values', 'array'],
            'ratings.*' => ['required_with:ratings', 'integer', 'between:1,5'],
            'raw_values' => ['required_without:ratings', 'array'],
            'raw_values.*' => ['required_with:raw_values', 'numeric'],
        ]);

        $mode = $data['input_mode'] ?? 'rating';
        $inputs = $mode === 'raw' ? ($data['raw_values'] ?? []) : ($data['ratings'] ?? []);
        $period = AssessmentPeriod::query()->whereKey($data['assessment_period_id'])->firstOrFail();

        $this->assessmentService->create(
            $period,
            (int) $data['employee_id'],
            $mode,
            $inputs,
            $data['notes'] ?? null,
        );

        return to_route('assessments.index')->with('success', 'Penilaian berhasil disimpan.');
    }

    public function edit(Assessment $assessment): Response
    {
        $assessment->load(['employee:id,employee_code,name', 'period:id,name,status', 'scores']);

        return Inertia::render('assessments/edit', [
            'assessment' => [
                'id' => $assessment->id,
                'notes' => $assessment->notes ?? '',
                'period' => $assessment->period,
                'employee' => $assessment->employee,
                'scores' => $assessment->scores->mapWithKeys(fn ($s) => [
                    (string) $s->criterion_id => [
                        'rating' => $s->rating !== null ? (string) $s->rating : '',
                        'raw_value' => $s->raw_value !== null ? (string) (float) $s->raw_value : '',
                    ],
                ]),
            ],
            'criteria' => $this->activeCriteriaWithParameters(),
        ]);
    }

    public function update(Request $request, Assessment $assessment): RedirectResponse
    {
        $data = $request->validate([
            'notes' => ['nullable', 'string', 'max:2000'],
            'input_mode' => ['nullable', Rule::in(['rating', 'raw'])],
            'ratings' => ['required_without:raw_values', 'array'],
            'ratings.*' => ['required_with:ratings', 'integer', 'between:1,5'],
            'raw_values' => ['required_without:ratings', 'array'],
            'raw_values.*' => ['required_with:raw_values', 'numeric'],
        ]);

        $mode = $data['input_mode'] ?? 'rating';
        $inputs = $mode === 'raw' ? ($data['raw_values'] ?? []) : ($data['ratings'] ?? []);

        $this->assessmentService->update($assessment, $mode, $inputs, $data['notes'] ?? null);

        return to_route('assessments.index')->with('success', 'Penilaian berhasil diperbarui.');
    }

    public function destroy(Assessment $assessment): RedirectResponse
    {
        $assessment->delete();

        return to_route('assessments.index')->with('success', 'Penilaian berhasil dihapus.');
    }

    /**
     * @return Collection<int, Criteria>
     */
    private function activeCriteriaWithParameters(): Collection
    {
        return Criteria::with(['parameters' => fn ($q) => $q->orderBy('score')])
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('code')
            ->get(['id', 'code', 'name', 'weight', 'measurement_unit']);
    }
}
