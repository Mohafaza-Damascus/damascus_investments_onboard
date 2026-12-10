<?php

namespace App\Http\Controllers\Api\General;

use App\Http\Controllers\Controller;
use App\Models\AdminArea;
use App\Models\Location;
use App\Models\SeasonalLicense;
use App\Support\Geometry;
use Illuminate\Http\Request;

class LocationStatsController extends Controller
{
    public function index(Request $request)
    {
        $category = $request->query('category');

        // جلب المواقع، مع تطبيق فلتر التصنيف عند إرساله
        $locations = Location::query()
            ->when(
                $category,
                fn ($query) => $query->whereHas(
                    'category',
                    fn ($categoryQuery) => $categoryQuery->where('slug', $category)
                )
            )
            ->get();

        $locationIds = $locations->pluck('id');

        // المواقع التي لديها رخصة فعّالة
        $occupiedIds = SeasonalLicense::query()
            ->where('status', SeasonalLicense::STATUS_ACTIVE)
            ->whereIn('location_id', $locationIds)
            ->pluck('location_id')
            ->flip();

        $total = $locations->count();
        $occupied = $occupiedIds->count();

        // جلب البلديات فقط: المستوى 9
        $areas = AdminArea::query()
            ->where('level', AdminArea::LEVEL_MUNICIPALITY)
            ->orderBy('name_ar')
            ->get();

        $areaStats = [];

        foreach ($areas as $area) {
            $areaTotal = 0;
            $areaOccupied = 0;

            foreach ($locations as $location) {
                $inside = Geometry::pointInGeometry(
                    (float) $location->longitude,
                    (float) $location->latitude,
                    $area->boundary
                );

                if (! $inside) {
                    continue;
                }

                $areaTotal++;

                if ($occupiedIds->has($location->id)) {
                    $areaOccupied++;
                }
            }

            $areaStats[] = [
                'id' => $area->id,
                'name' => $area->name_ar,
                'total' => $areaTotal,
                'occupied' => $areaOccupied,
                'available' => $areaTotal - $areaOccupied,
            ];
        }

        return response()->json([
            'total' => $total,
            'occupied' => $occupied,
            'available' => $total - $occupied,
            'areas' => $areaStats,
        ]);
    }
}