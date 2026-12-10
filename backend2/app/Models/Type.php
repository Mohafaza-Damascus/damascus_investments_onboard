<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Type extends Model
{
    protected $table = 'types';

    protected $fillable = [
        'name',
        'description',
        'start_date',
        'duration',
        'fee',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'duration' => 'integer',
            'fee' => 'integer',
        ];
    }
    public function seasonalLicenses(): HasMany
{
    return $this->hasMany(SeasonalLicense::class, 'license_type_id');
}
}
