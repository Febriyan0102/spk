<?php

namespace App\Services;

use InvalidArgumentException;

/** SMART calculation service. Criterion weights are percentages (e.g. 35.00). */
class SmartService
{
    /**
     * @param  array<int|string, array<string, int|float|string>>  $alternatives  keyed by alternative ID, then criterion code
     * @param  array<string, array{weight:int|float|string, type?:string}>  $criteria  keyed by criterion code
     * @return array{criteria: array<string, array{min: float, max: float, type: string}>, alternatives: array<int|string, array{utilities: array<string, float>, weighted_scores: array<string, float>, final_score: float, rank: int}>}
     */
    public function calculate(array $alternatives, array $criteria): array
    {
        if ($criteria === []) {
            throw new InvalidArgumentException('Minimal satu kriteria diperlukan.');
        }

        $weightTotal = array_sum(array_map(static fn (array $criterion): float => (float) $criterion['weight'], $criteria));
        if (abs($weightTotal - 100.0) > 0.01) {
            throw new InvalidArgumentException('Total bobot kriteria harus 100%.');
        }

        $ranges = [];
        foreach ($criteria as $code => $criterion) {
            $type = $criterion['type'] ?? 'benefit';
            if (! in_array($type, ['benefit', 'cost'], true)) {
                throw new InvalidArgumentException("Tipe atribut untuk {$code} tidak valid.");
            }

            $values = [];
            foreach ($alternatives as $alternativeId => $scores) {
                if (! array_key_exists($code, $scores) || ! is_numeric($scores[$code])) {
                    throw new InvalidArgumentException("Nilai {$code} untuk alternatif {$alternativeId} belum valid.");
                }
                $values[] = (float) $scores[$code];
            }

            if ($values === []) {
                throw new InvalidArgumentException('Minimal satu alternatif diperlukan.');
            }

            $ranges[$code] = ['min' => min($values), 'max' => max($values), 'type' => $type];
        }

        $results = [];
        foreach ($alternatives as $alternativeId => $scores) {
            $utilities = [];
            $weightedScores = [];
            $total = 0.0;

            foreach ($criteria as $code => $criterion) {
                $value = (float) $scores[$code];
                $min = $ranges[$code]['min'];
                $max = $ranges[$code]['max'];

                // If every alternative has the same value, this criterion does not distinguish them.
                $utility = $max === $min
                    ? 100.0
                    : ($ranges[$code]['type'] === 'benefit'
                        ? (($value - $min) / ($max - $min)) * 100
                        : (($max - $value) / ($max - $min)) * 100);

                $weighted = $utility * ((float) $criterion['weight'] / 100);
                $utilities[$code] = round($utility, 6);
                $weightedScores[$code] = round($weighted, 6);
                $total += $weighted;
            }

            $results[$alternativeId] = [
                'utilities' => $utilities,
                'weighted_scores' => $weightedScores,
                'final_score' => round($total, 6),
            ];
        }

        uasort($results, static fn (array $a, array $b): int => $b['final_score'] <=> $a['final_score']);
        $rank = 1;
        foreach ($results as &$result) {
            $result['rank'] = $rank++;
        }
        unset($result);

        return ['criteria' => $ranges, 'alternatives' => $results];
    }
}
