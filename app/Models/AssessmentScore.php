<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AssessmentScore extends Model
{
    protected $fillable = ['assessment_id', 'criterion_id', 'raw_value', 'rating', 'utility', 'weighted_score'];

    protected function casts(): array
    {
        return ['raw_value' => 'decimal:4', 'utility' => 'decimal:6', 'weighted_score' => 'decimal:6'];
    }

    /** @return BelongsTo<Assessment, $this> */
    public function assessment(): BelongsTo
    {
        return $this->belongsTo(Assessment::class);
    }

    /** @return BelongsTo<Criteria, $this> */
    public function criterion(): BelongsTo
    {
        return $this->belongsTo(Criteria::class, 'criterion_id');
    }
}
