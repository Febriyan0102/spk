<?php

namespace App\Http\Controllers;

use App\Models\AssessmentPeriod;
use App\Models\Criteria;
use App\Services\AssessmentImportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AssessmentImportController extends Controller
{
    public function __construct(
        private readonly AssessmentImportService $importService,
    ) {}

    public function create(): Response
    {
        $criteria = Criteria::withCount(['parameters' => fn ($q) => $q->whereNotNull('min_value')->orWhereNotNull('max_value')])
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('code')
            ->get(['id', 'code', 'name', 'weight']);

        return Inertia::render('assessments/import', [
            'periods' => AssessmentPeriod::where('status', 'open')->orderByDesc('start_date')->get(['id', 'name']),
            'criteria' => $criteria,
        ]);
    }

    public function template(): StreamedResponse
    {
        $spreadsheet = $this->importService->buildTemplate();

        return response()->streamDownload(function () use ($spreadsheet): void {
            (new Xlsx($spreadsheet))->save('php://output');
        }, 'template-import-penilaian-smart.xlsx', [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'assessment_period_id' => ['required', 'exists:assessment_periods,id'],
            'input_mode' => ['required', Rule::in(['rating', 'raw'])],
            'file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:5120'],
        ]);

        $period = AssessmentPeriod::query()->whereKey($data['assessment_period_id'])->firstOrFail();
        $imported = $this->importService->import(
            $period,
            $request->file('file')->getRealPath(),
            $data['input_mode'],
        );

        return to_route('assessments.index')->with('success', "Berhasil mengimpor {$imported} data penilaian dari Excel.");
    }
}
