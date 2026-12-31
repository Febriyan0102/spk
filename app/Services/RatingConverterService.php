<?php

namespace App\Services;

use App\Models\Criteria;
use App\Models\CriterionParameter;
use InvalidArgumentException;

/**
 * Converts a raw numeric measurement into a 1-5 rating using a criterion's
 * configured min/max parameter ranges.
 */
class RatingConverterService
{
    public function convert(Criteria $criterion, float $rawValue): int
    {
        $parameters = CriterionParameter::where('criterion_id', $criterion->id)
            ->where(function ($query): void {
                $query->whereNotNull('min_value')->orWhereNotNull('max_value');
            })
            ->orderBy('score')
            ->get();

        if ($parameters->isEmpty()) {
            throw new InvalidArgumentException(
                "Kriteria {$criterion->code} ({$criterion->name}) belum memiliki rentang nilai min/maks pada Parameter Penilaian."
            );
        }

        $matched = $parameters->first(function (CriterionParameter $param) use ($rawValue): bool {
            $minOk = $param->min_value === null || $rawValue >= (float) $param->min_value;
            $maxOk = $param->max_value === null || $rawValue <= (float) $param->max_value;

            return $minOk && $maxOk;
        });

        if (! $matched) {
            throw new InvalidArgumentException(
                "Nilai mentah {$rawValue} untuk kriteria {$criterion->code} tidak masuk ke rentang parameter mana pun."
            );
        }

        return (int) $matched->score;
    }
}
