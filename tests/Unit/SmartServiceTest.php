<?php

namespace Tests\Unit;

use App\Services\SmartService;
use InvalidArgumentException;
use PHPUnit\Framework\TestCase;

class SmartServiceTest extends TestCase
{
    public function test_it_calculates_benefit_utility_and_weighted_ranking(): void
    {
        $result = (new SmartService)->calculate(
            ['A1' => ['C1' => 100, 'C2' => 5], 'A2' => ['C1' => 50, 'C2' => 1]],
            ['C1' => ['weight' => 60, 'type' => 'benefit'], 'C2' => ['weight' => 40, 'type' => 'benefit']],
        );

        self::assertSame(1, $result['alternatives']['A1']['rank']);
        self::assertSame(100.0, $result['alternatives']['A1']['final_score']);
        self::assertSame(0.0, $result['alternatives']['A2']['final_score']);
    }

    public function test_it_reverses_utility_for_cost_criteria(): void
    {
        $result = (new SmartService)->calculate(
            ['A1' => ['C1' => 10], 'A2' => ['C1' => 30]],
            ['C1' => ['weight' => 100, 'type' => 'cost']],
        );

        self::assertSame(100.0, $result['alternatives']['A1']['final_score']);
        self::assertSame(0.0, $result['alternatives']['A2']['final_score']);
    }

    public function test_constant_criterion_gives_equal_full_utility_to_all_alternatives(): void
    {
        $result = (new SmartService)->calculate(
            ['A1' => ['C1' => 7], 'A2' => ['C1' => 7]],
            ['C1' => ['weight' => 100, 'type' => 'benefit']],
        );

        self::assertSame(100.0, $result['alternatives']['A1']['final_score']);
        self::assertSame(100.0, $result['alternatives']['A2']['final_score']);
    }

    public function test_it_rejects_weights_that_do_not_total_one_hundred(): void
    {
        $this->expectException(InvalidArgumentException::class);
        (new SmartService)->calculate(['A1' => ['C1' => 1]], ['C1' => ['weight' => 50]]);
    }
}
