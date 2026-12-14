<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InflationNote extends Model
{
    protected $fillable = [
        'user_id',
        'year',
        'inflation_rate',
        'note',
    ];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'inflation_rate' => 'decimal:2',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
