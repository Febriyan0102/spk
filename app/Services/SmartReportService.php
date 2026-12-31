<?php

namespace App\Services;

use App\Models\Assessment;
use App\Models\AssessmentPeriod;
use App\Models\Criteria;
use Illuminate\Support\Collection;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;

/** Prepares SMART calculation results and spreadsheet exports for an assessment period. */
class SmartReportService
{
    public function __construct(
        private readonly SmartService $smart,
    ) {}

    /**
     * @return array{criteria: Collection<int, Criteria>, results: array<int, array<string, mixed>>|null}
     */
    public function computeForPeriod(AssessmentPeriod $period): array
    {
        $criteria = Criteria::where('is_active', true)->orderBy('sort_order')->orderBy('code')->get();
        $assessments = Assessment::with(['employee', 'scores'])
            ->where('assessment_period_id', $period->id)
            ->where('status', 'finalized')
            ->get();

        $results = null;
        if ($assessments->isNotEmpty() && $criteria->isNotEmpty()) {
            $alternatives = [];
            foreach ($assessments as $assessment) {
                $scoreMap = $assessment->scores->keyBy('criterion_id');
                $alternatives[(string) $assessment->employee_id] = [];
                foreach ($criteria as $criterion) {
                    $score = $scoreMap->get($criterion->id);
                    if (! $score || $score->rating === null) {
                        abort(422, 'Data penilaian belum lengkap untuk '.$assessment->employee->name);
                    }
                    $alternatives[(string) $assessment->employee_id][$criterion->code] = (int) $score->rating;
                }
            }

            $definitions = [];
            foreach ($criteria as $criterion) {
                $definitions[$criterion->code] = [
                    'weight' => (float) $criterion->weight,
                    'type' => $criterion->attribute_type,
                ];
            }

            $calculated = $this->smart->calculate($alternatives, $definitions);
            $employees = $assessments->keyBy(fn ($a) => (string) $a->employee_id);
            $results = collect($calculated['alternatives'])->map(function (array $result, int|string $employeeId) use ($employees): array {
                return [
                    'employee' => $employees[(string) $employeeId]->employee->only(['id', 'employee_code', 'name']),
                    ...$result,
                ];
            })->values()->all();
        }

        return ['criteria' => $criteria, 'results' => $results];
    }

    /**
     * @param  Collection<int, Criteria>  $criteria
     * @param  array<int, array<string, mixed>>  $results
     */
    public function buildSpreadsheet(AssessmentPeriod $period, Collection $criteria, array $results): Spreadsheet
    {
        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Hasil SMART');

        $sheet->setCellValue('A1', 'LAPORAN HASIL PENILAIAN KINERJA KARYAWAN (METODE SMART)');
        $sheet->setCellValue('A2', 'AJB Bumiputera 1912 Wilayah Jambi');
        $sheet->setCellValue('A3', 'Periode: '.$period->name);

        $headers = ['Rank', 'Kode Karyawan', 'Nama Karyawan'];
        foreach ($criteria as $criterion) {
            $headers[] = "{$criterion->code} Utility";
            $headers[] = "{$criterion->code} Terbobot ({$criterion->weight}%)";
        }
        $headers[] = 'Nilai Akhir';

        $headerRow = 5;
        foreach ($headers as $idx => $heading) {
            $col = Coordinate::stringFromColumnIndex($idx + 1);
            $sheet->setCellValue("{$col}{$headerRow}", $heading);
        }

        $lastCol = Coordinate::stringFromColumnIndex(count($headers));
        $sheet->getStyle("A{$headerRow}:{$lastCol}{$headerRow}")->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '1D4ED8']],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        $rowNum = $headerRow + 1;
        foreach ($results as $row) {
            $colIdx = 1;
            $sheet->setCellValue(Coordinate::stringFromColumnIndex($colIdx++).$rowNum, $row['rank']);
            $sheet->setCellValue(Coordinate::stringFromColumnIndex($colIdx++).$rowNum, $row['employee']['employee_code']);
            $sheet->setCellValue(Coordinate::stringFromColumnIndex($colIdx++).$rowNum, $row['employee']['name']);

            foreach ($criteria as $criterion) {
                $sheet->setCellValue(
                    Coordinate::stringFromColumnIndex($colIdx++).$rowNum,
                    round((float) $row['utilities'][$criterion->code], 2),
                );
                $sheet->setCellValue(
                    Coordinate::stringFromColumnIndex($colIdx++).$rowNum,
                    round((float) $row['weighted_scores'][$criterion->code], 4),
                );
            }

            $sheet->setCellValue(
                Coordinate::stringFromColumnIndex($colIdx).$rowNum,
                round((float) $row['final_score'], 4),
            );
            $rowNum++;
        }

        foreach (range(1, count($headers)) as $colIdx) {
            $sheet->getColumnDimension(Coordinate::stringFromColumnIndex($colIdx))->setAutoSize(true);
        }

        return $spreadsheet;
    }
}
