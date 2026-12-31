<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Criteria extends Model
{
    protected $table = 'criteria';

    protected $fillable = ['code', 'name', 'description', 'weight', 'attribute_type', 'measurement_unit', 'sort_order', 'is_active'];

    protected function casts(): array
    {
        return ['weight' => 'decimal:2', 'is_active' => 'boolean'];
    }

    /** @return HasMany<CriterionParameter, $this> */
    public function parameters(): HasMany
    {
        return $this->hasMany(CriterionParameter::class, 'criterion_id')->orderBy('score');
    }

    /** @return HasMany<AssessmentScore, $this> */
    public function assessmentScores(): HasMany
    {
        return $this->hasMany(AssessmentScore::class, 'criterion_id');
    }
}
