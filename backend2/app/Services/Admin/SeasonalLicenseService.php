<?php

namespace App\Services\Admin;

use App\Models\Citizen;
use App\Models\Location;
use App\Models\SeasonalLicense;
use App\Models\Type;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class SeasonalLicenseService
{
    /**
     * إنشاء رخصة موسمية لموقع.
     */
    public function createPermit(int $locationId, array $data): SeasonalLicense
    {
        return DB::transaction(function () use ($locationId, $data) {

            // قفل الموقع لمنع إنشاء رخصتين متزامنتين له
            $location = Location::query()
                ->lockForUpdate()
                ->findOrFail($locationId);

            // التأكد من أن الموقع غير مشغول
            $hasActiveLicense = SeasonalLicense::query()
                ->where('location_id', $location->id)
                ->where('status', SeasonalLicense::STATUS_ACTIVE)
                ->exists();

            if ($hasActiveLicense) {
                throw new RuntimeException('LOCATION_ALREADY_OCCUPIED');
            }

            // جلب نوع الرخصة
            $type = Type::query()
    ->whereKey($data['type_id'])
    ->where('duration', '>', 0)
    ->firstOrFail();

            // إنشاء المواطن أو استخدام الموجود
            // لا نغيّر بيانات المواطن إذا كان الرقم الوطني موجوداً مسبقاً
            $citizen = Citizen::firstOrCreate(
                [
                    'national_id' => $data['national_id'],
                ],
                [
                    'name' => $data['citizen_name'],
                ]
            );

            // تاريخ الإصدار والانتهاء
            $issueDate = Carbon::today();

            $expirationDate = $this->addMonths(
                $issueDate,
                (int) $type->duration
            );

            // إنشاء الرخصة
            return SeasonalLicense::create([
                'citizen_id' => $citizen->id,
                'license_type_id' => $type->id,
                'location_id' => $location->id,
                'issue_date' => $issueDate->toDateString(),
                'expiration_date' => $expirationDate->toDateString(),
                'status' => SeasonalLicense::STATUS_ACTIVE,
                'location_text' => $data['location_text'],
                'notes' => $data['notes'] ?? '',
            ]);
        });
    }

    /**
     * إضافة أشهر مع مراعاة نهاية الشهر.
     *
     * مثال:
     * 31-01-2026 + شهر = 28-02-2026
     */
    private function addMonths(Carbon $date, int $months): Carbon
    {
        return $date->copy()->addMonthsNoOverflow($months);
    }

    /**
     * تجهيز بيانات الرخصة بالشكل المستخدم في API.
     */
    public function permitInfo(SeasonalLicense $permit): array
    {
        $permit->loadMissing([
            'citizen',
            'licenseType',
        ]);

        return [
            'id' => $permit->id,
            'status' => $permit->status,
            'citizen_name' => $permit->citizen?->name,
            'type_name' => $permit->licenseType?->name,
            'fee' => $permit->licenseType?->fee,
            'issue_date' => $permit->issue_date?->toDateString(),
            'expiration_date' => $permit->expiration_date?->toDateString(),
            'location_text' => $permit->location_text,
            'notes' => $permit->notes,
        ];
    }
}
