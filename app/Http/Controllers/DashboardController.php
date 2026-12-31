<?php

namespace App\Http\Controllers;

use App\Models\Assessment;
use App\Models\AssessmentPeriod;
use App\Models\Criteria;
use App\Models\Employee;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('dashboard', [
            'stats' => [
                'employees' => Employee::count(),
                'activeEmployees' => Employee::where('is_active', true)->count(),
                'criteria' => Criteria::count(),
                'periods' => AssessmentPeriod::count(),
                'assessments' => Assessment::count(),
            ],
        ]);
    }
}
