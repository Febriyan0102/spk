<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CriterionParameter extends Model
{
    protected $fillable = ['criterion_id', 'score', 'label', 'min_value', 'max_value', 'description'];

    protected function casts(): array
    {
        return ['min_value' => 'decimal:4', 'max_value' => 'decimal:4'];
    }

    /** @return BelongsTo<Criteria, $this> */
    public function criterion(): BelongsTo
    {
        return $this->belongsTo(Criteria::class, 'criterion_id');
    }
}
