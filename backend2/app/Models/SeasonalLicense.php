<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SeasonalLicense extends Model
{
    public const STATUS_ACTIVE = 'active';
    public const STATUS_EXPIRED = 'expired';
    public const STATUS_REVOKED = 'revoked';

    protected $table = 'seasonal_licenses';

    protected $fillable = [
        'citizen_id',
        'license_type_id',
        'location_id',
        'issue_date',
        'expiration_date',
        'status',
        'conditions',
        'notes',
        'location_text',
    ];

    protected function casts(): array
    {
        return [
            'issue_date' => 'date',
            'expiration_date' => 'date',
        ];
    }

    public function citizen(): BelongsTo
    {
        return $this->belongsTo(Citizen::class);
    }

    public function licenseType(): BelongsTo
    {
        return $this->belongsTo(Type::class, 'license_type_id');
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }
}