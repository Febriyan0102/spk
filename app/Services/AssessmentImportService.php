<?php

namespace App\Services;

use App\Models\Assessment;
use App\Models\AssessmentPeriod;
use App\Models\Criteria;
use App\Models\Employee;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;

/** Handles Excel template generation and batch assessment imports from research workbooks. */
class AssessmentImportService
{
    public function __construct(
        private readonly RatingConverterService $converter,
    ) {}

    public function buildTemplate(): Spreadsheet
    {
        $criteria = Criteria::where('is_active', true)->orderBy('sort_order')->orderBy('code')->get(['code']);

        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Template Penilaian');

        $headers = ['kode_karyawan', 'nama_karyawan'];
        foreach ($criteria as $criterion) {
            $headers[] = $criterion->code;
        }
        $headers[] = 'catatan';

        foreach ($headers as $idx => $heading) {
            $col = Coordinate::stringFromColumnIndex($idx + 1);
            $sheet->setCellValue("{$col}1", $heading);
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        $sample = ['A1', 'Contoh Sales'];
        foreach ($criteria as $ignored) {
            $sample[] = 4;
        }
        $sample[] = 'Data contoh';

        foreach ($sample as $idx => $value) {
            $col = Coordinate::stringFromColumnIndex($idx + 1);
            $sheet->setCellValue("{$col}2", $value);
        }

        return $spreadsheet;
    }

    public function import(AssessmentPeriod $period, string $filePath, string $inputMode): int
    {
        if ($period->status !== 'open') {
            throw ValidationException::withMessages([
                'assessment_period_id' => 'Periode tidak sedang dibuka.',
            ]);
        }

        $criteria = Criteria::with('parameters')->where('is_active', true)->orderBy('sort_order')->orderBy('code')->get();
        if ($criteria->isEmpty() || abs((float) $criteria->sum('weight') - 100.0) > 0.01) {
            throw ValidationException::withMessages([
                'file' => 'Kriteria aktif harus tersedia dan total bobotnya tepat 100%.',
            ]);
        }

        $spreadsheet = IOFactory::load($filePath);
        $sheet = $spreadsheet->getSheetByName('Data Jurnal')
            ?? $spreadsheet->getSheetByName('Perhitungan SMART')
            ?? $spreadsheet->getActiveSheet();

        $rows = $sheet->toArray(null, true, true, false);
        if (count($rows) < 2) {
            throw ValidationException::withMessages([
                'file' => 'File Excel kosong atau belum memiliki baris data.',
            ]);
        }

        [$headerRowIndex, $headerMap, $codeColumnKey] = $this->detectHeaderRow($rows, $criteria, $inputMode);
        if ($headerRowIndex === null || $codeColumnKey === null) {
            throw ValidationException::withMessages([
                'file' => 'Header tabel tidak ditemukan. Pastikan terdapat kolom "kode_karyawan" (atau "Kode") serta seluruh kode kriteria aktif ('.$criteria->pluck('code')->implode(', ').').',
            ]);
        }

        $nameColumnKey = $this->firstExistingKey($headerMap, ['nama_karyawan', 'nama karyawan', 'nama']);
        $notesColumnKey = $this->firstExistingKey($headerMap, ['catatan', 'keterangan']);
        $imported = 0;

        try {
            DB::transaction(function () use (
                $rows,
                $headerRowIndex,
                $headerMap,
                $codeColumnKey,
                $nameColumnKey,
                $notesColumnKey,
                $criteria,
                $period,
                $inputMode,
                &$imported,
            ): void {
                foreach (array_slice($rows, $headerRowIndex + 1, null, true) as $rowIndex => $row) {
                    $rowNumber = $rowIndex + 1;
                    $employeeCode = trim((string) ($row[$headerMap[$codeColumnKey]] ?? ''));
                    if ($employeeCode === '') {
                        continue;
                    }

                    $lowerCode = strtolower($employeeCode);
                    if (str_starts_with($lowerCode, 'nilai ') || str_starts_with($lowerCode, 'total') || str_starts_with($lowerCode, 'catatan')) {
                        break;
                    }

                    $firstCriterionKey = $this->criterionHeaderKey($headerMap, $criteria->first()->code, $inputMode);
                    if ($firstCriterionKey === null || ! is_numeric($row[$headerMap[$firstCriterionKey]] ?? null)) {
                        continue;
                    }

                    $employeeName = $nameColumnKey !== null
                        ? trim((string) ($row[$headerMap[$nameColumnKey]] ?? ''))
                        : '';

                    $employee = Employee::where('employee_code', $employeeCode)->first();
                    if (! $employee) {
                        if ($employeeName === '') {
                            throw new InvalidArgumentException("Baris {$rowNumber}: karyawan dengan kode {$employeeCode} belum terdaftar dan kolom nama kosong.");
                        }
                        $employee = Employee::create([
                            'employee_code' => $employeeCode,
                            'name' => $employeeName,
                            'position' => 'Sales',
                            'is_active' => true,
                        ]);
                    }

                    $notes = $notesColumnKey !== null
                        ? trim((string) ($row[$headerMap[$notesColumnKey]] ?? ''))
                        : null;

                    $assessment = Assessment::updateOrCreate(
                        [
                            'assessment_period_id' => $period->id,
                            'employee_id' => $employee->id,
                        ],
                        [
                            'status' => 'finalized',
                            'notes' => $notes !== '' ? $notes : null,
                            'assessed_at' => now(),
                        ],
                    );

                    foreach ($criteria as $criterion) {
                        $colKey = $this->criterionHeaderKey($headerMap, $criterion->code, $inputMode);
                        $cellVal = $colKey !== null ? ($row[$headerMap[$colKey]] ?? null) : null;
                        if (! is_numeric($cellVal)) {
                            throw new InvalidArgumentException("Baris {$rowNumber}: nilai {$criterion->code} harus berupa angka.");
                        }

                        if ($inputMode === 'raw') {
                            $rawValue = (float) $cellVal;
                            $rating = $this->converter->convert($criterion, $rawValue);
                        } else {
                            $rating = (int) $cellVal;
                            if ($rating < 1 || $rating > 5 || (float) $cellVal !== (float) $rating) {
                                throw new InvalidArgumentException("Baris {$rowNumber}: rating {$criterion->code} harus bilangan bulat 1 sampai 5.");
                            }
                            $rawValue = (float) $rating;
                        }

                        $assessment->scores()->updateOrCreate(
                            ['criterion_id' => $criterion->id],
                            ['raw_value' => $rawValue, 'rating' => $rating],
                        );
                    }

                    $imported++;
                }
            });
        } catch (InvalidArgumentException $e) {
            throw ValidationException::withMessages(['file' => $e->getMessage()]);
        }

        if ($imported === 0) {
            throw ValidationException::withMessages(['file' => 'Tidak ada baris data valid yang dapat diimpor.']);
        }

        return $imported;
    }

    /**
     * @param  array<int, array<int, mixed>>  $rows
     * @param  Collection<int, Criteria>  $criteria
     * @return array{0: int|null, 1: array<string, int>, 2: string|null}
     */
    private function detectHeaderRow(array $rows, Collection $criteria, string $inputMode): array
    {
        foreach ($rows as $rowIndex => $row) {
            $map = [];
            foreach ($row as $colIndex => $cell) {
                $normalized = strtolower(trim((string) $cell));
                if ($normalized !== '') {
                    $map[$normalized] = $colIndex;
                }
            }

            $codeKey = $this->firstExistingKey($map, ['kode_karyawan', 'kode']);
            if ($codeKey === null) {
                continue;
            }

            $allCriteriaFound = $criteria->every(
                fn (Criteria $criterion): bool => $this->criterionHeaderKey($map, $criterion->code, $inputMode) !== null
            );

            if ($allCriteriaFound) {
                return [$rowIndex, $map, $codeKey];
            }
        }

        return [null, [], null];
    }

    /**
     * @param  array<string, int>  $headerMap
     * @param  list<string>  $candidates
     */
    private function firstExistingKey(array $headerMap, array $candidates): ?string
    {
        foreach ($candidates as $candidate) {
            if (array_key_exists($candidate, $headerMap)) {
                return $candidate;
            }
        }

        return null;
    }

    /**
     * @param  array<string, int>  $headerMap
     */
    private function criterionHeaderKey(array $headerMap, string $code, string $inputMode): ?string
    {
        $lower = strtolower($code);
        if ($inputMode === 'raw' && array_key_exists("rata {$lower}", $headerMap)) {
            return "rata {$lower}";
        }

        return array_key_exists($lower, $headerMap) ? $lower : null;
    }
}
