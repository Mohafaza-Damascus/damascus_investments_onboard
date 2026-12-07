<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Citizen extends Model
{
    protected $table = 'citizens';

    protected $fillable = [
        'name',
        'national_id',
        'phone_number',
        'address',
    ];

    public function seasonalLicenses(): HasMany
    {
        return $this->hasMany(SeasonalLicense::class, 'citizen_id');
    }
}