<?php

namespace App\Http\Controllers\Api\General;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Type;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class LicenseCatalogController extends Controller
{
    /**
     * جلب تصنيفات المواقع.
     */
    public function categories(): JsonResponse
    {
        $items = Category::query()
            ->select(['slug', 'name'])
            ->orderBy('id')
            ->get();

        return response()->json([
            'items' => $items,
        ]);
    }

    /**
     * جلب أنواع الرخص المتاحة.
     */
    public function licenseTypes(): JsonResponse
    {
        $today = Carbon::today();

        $items = Type::query()
            ->where('duration', '>', 0)
            ->orderBy('id')
            ->get(['id', 'name', 'fee', 'duration'])
            ->map(function (Type $type) use ($today) {
                return [
                    'id' => $type->id,
                    'name' => $type->name,
                    'fee' => $type->fee,
                    'duration' => $type->duration,
                    'expiration_date' => $today
                        ->copy()
                        ->addMonthsNoOverflow((int) $type->duration)
                        ->toDateString(),
                ];
            });

        return response()->json([
            'server_date' => $today->toDateString(),
            'items' => $items,
        ]);
    }
}
