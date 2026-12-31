<?php

namespace App\Http\Controllers;

use App\Models\AssessmentPeriod;
use App\Models\Criteria;
use App\Services\SmartReportService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ResultController extends Controller
{
    public function __construct(
        private readonly SmartReportService $reportService,
    ) {}

    public function index(): Response
    {
        return Inertia::render('results/index', [
            'periods' => AssessmentPeriod::orderByDesc('start_date')->get(['id', 'name', 'status']),
            'selectedPeriod' => null,
            'results' => null,
            'criteria' => [],
        ]);
    }

    public function show(AssessmentPeriod $period): Response
    {
        $report = $this->reportService->computeForPeriod($period);

        return Inertia::render('results/index', [
            'periods' => AssessmentPeriod::orderByDesc('start_date')->get(['id', 'name', 'status']),
            'selectedPeriod' => $period->only(['id', 'name', 'status']),
            'results' => $report['results'],
            'criteria' => $report['criteria']->map(fn (Criteria $c) => $c->only(['code', 'name', 'weight'])),
        ]);
    }

    public function exportPdf(AssessmentPeriod $period): HttpResponse
    {
        $report = $this->reportService->computeForPeriod($period);
        abort_if($report['results'] === null || $report['results']->isEmpty(), 404, 'Belum ada data penilaian final pada periode ini.');

        $pdf = Pdf::loadView('reports.smart-pdf', [
            'period' => $period,
            'criteria' => $report['criteria'],
            'results' => $report['results'],
            'generatedAt' => now()->format('d/m/Y H:i'),
        ])->setPaper('a4', 'landscape');

        return $pdf->download('laporan-smart-'.Str::slug($period->name).'.pdf');
    }

    public function exportExcel(AssessmentPeriod $period): StreamedResponse
    {
        $report = $this->reportService->computeForPeriod($period);
        abort_if($report['results'] === null || $report['results']->isEmpty(), 404, 'Belum ada data penilaian final pada periode ini.');

        $spreadsheet = $this->reportService->buildSpreadsheet($period, $report['criteria'], $report['results']);
        $filename = 'laporan-smart-'.Str::slug($period->name).'.xlsx';

        return response()->streamDownload(function () use ($spreadsheet): void {
            (new Xlsx($spreadsheet))->save('php://output');
        }, $filename, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }
}
