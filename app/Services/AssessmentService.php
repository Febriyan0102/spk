<?php

namespace App\Services;

use App\Models\Assessment;
use App\Models\AssessmentPeriod;
use App\Models\Criteria;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;

/** Handles creation and updates of employee assessments and their criterion scores. */
class AssessmentService
{
    public function __construct(
        private readonly RatingConverterService $converter,
    ) {}

    /**
     * @param  array<int|string, mixed>  $inputs
     */
    public function create(AssessmentPeriod $period, int $employeeId, string $mode, array $inputs, ?string $notes): Assessment
    {
        if ($period->status !== 'open') {
            throw ValidationException::withMessages([
                'assessment_period_id' => 'Periode tidak sedang dibuka.',
            ]);
        }

        if (Assessment::where('assessment_period_id', $period->id)->where('employee_id', $employeeId)->exists()) {
            throw ValidationException::withMessages([
                'employee_id' => 'Karyawan ini sudah dinilai pada periode tersebut.',
            ]);
        }

        $criteria = $this->validateActiveCriteria();
        $resolved = $this->resolveScores($mode, $inputs, $criteria);

        return DB::transaction(function () use ($period, $employeeId, $notes, $resolved): Assessment {
            $assessment = Assessment::create([
                'assessment_period_id' => $period->id,
                'employee_id' => $employeeId,
                'status' => 'finalized',
                'notes' => $notes,
                'assessed_at' => now(),
            ]);

            foreach ($resolved as $criterionId => $score) {
                $assessment->scores()->create([
                    'criterion_id' => $criterionId,
                    'raw_value' => $score['raw_value'],
                    'rating' => $score['rating'],
                ]);
            }

            return $assessment;
        });
    }

    /**
     * @param  array<int|string, mixed>  $inputs
     */
    public function update(Assessment $assessment, string $mode, array $inputs, ?string $notes): Assessment
    {
        $assessment->load('period');
        if ($assessment->period->status === 'closed') {
            throw ValidationException::withMessages([
                'ratings' => 'Periode penilaian sudah ditutup dan tidak dapat diubah.',
            ]);
        }

        $criteria = $this->validateActiveCriteria();
        $resolved = $this->resolveScores($mode, $inputs, $criteria);

        return DB::transaction(function () use ($assessment, $notes, $resolved): Assessment {
            $assessment->update([
                'notes' => $notes,
                'assessed_at' => now(),
            ]);

            foreach ($resolved as $criterionId => $score) {
                $assessment->scores()->updateOrCreate(
                    ['criterion_id' => $criterionId],
                    [
                        'raw_value' => $score['raw_value'],
                        'rating' => $score['rating'],
                    ],
                );
            }

            return $assessment;
        });
    }

    /**
     * @return Collection<int, Criteria>
     */
    private function validateActiveCriteria(): Collection
    {
        $criteria = Criteria::with('parameters')->where('is_active', true)->get();
        if ($criteria->isEmpty() || abs((float) $criteria->sum('weight') - 100.0) > 0.01) {
            throw ValidationException::withMessages([
                'ratings' => 'Kriteria aktif harus tersedia dan total bobotnya tepat 100%.',
            ]);
        }

        return $criteria;
    }

    /**
     * @param  array<int|string, mixed>  $inputs
     * @param  Collection<int, Criteria>  $criteria
     * @return array<int, array{raw_value: float, rating: int}>
     */
    private function resolveScores(string $mode, array $inputs, Collection $criteria): array
    {
        $field = $mode === 'raw' ? 'raw_values' : 'ratings';
        $expected = $criteria->pluck('id')->map(fn ($id) => (string) $id)->all();
        $provided = array_map('strval', array_keys($inputs));
        sort($expected);
        sort($provided);

        if ($expected !== $provided) {
            throw ValidationException::withMessages([
                $field => 'Nilai untuk seluruh kriteria aktif wajib diisi.',
            ]);
        }

        $resolved = [];
        foreach ($criteria as $criterion) {
            if ($mode === 'raw') {
                $rawValue = (float) $inputs[$criterion->id];
                try {
                    $rating = $this->converter->convert($criterion, $rawValue);
                } catch (InvalidArgumentException $e) {
                    throw ValidationException::withMessages([
                        'raw_values' => $e->getMessage(),
                    ]);
                }
                $resolved[$criterion->id] = ['raw_value' => $rawValue, 'rating' => $rating];
            } else {
                $rating = (int) $inputs[$criterion->id];
                $resolved[$criterion->id] = ['raw_value' => (float) $rating, 'rating' => $rating];
            }
        }

        return $resolved;
    }
}
