<?php

namespace App\Http\Controllers\Api\General;

use App\Http\Controllers\Controller;
use App\Models\AdminArea;
use App\Models\Location;
use App\Models\SeasonalLicense;
use App\Services\Admin\SeasonalLicenseService;
use App\Support\Geometry;
use Illuminate\Http\Request;

class NeighborhoodLocationsController extends Controller
{
    public function __construct(
        private readonly SeasonalLicenseService $licenseService
    ) {}

    public function index(Request $request, ?int $areaId = null)
    {
        $category = $request->query('category');

        $area = null;

        if ($areaId !== null) {
            $area = AdminArea::query()
                ->whereIn('level', [
                    AdminArea::LEVEL_MUNICIPALITY,
                    AdminArea::LEVEL_NEIGHBORHOOD,
                ])
                ->findOrFail($areaId);
        }

        $locations = Location::query()
            ->with('category')
            ->when(
                $category,
                fn ($query) => $query->whereHas(
                    'category',
                    fn ($categoryQuery) => $categoryQuery->where('slug', $category)
                )
            )
            ->orderBy('id')
            ->get();

        if ($area) {
            $locations = $locations->filter(
                fn (Location $location) => Geometry::pointInGeometry(
                    (float) $location->longitude,
                    (float) $location->latitude,
                    $area->boundary
                )
            )->values();
        }

        // أحدث رخصة فعّالة لكل موقع
        $activeLicenses = SeasonalLicense::query()
            ->with(['citizen', 'licenseType'])
            ->where('status', SeasonalLicense::STATUS_ACTIVE)
            ->whereIn('location_id', $locations->pluck('id'))
            ->orderByDesc('issue_date')
            ->orderByDesc('id')
            ->get()
            ->unique('location_id')
            ->keyBy('location_id');

        $features = $locations->map(function (Location $location) use ($activeLicenses) {
            $license = $activeLicenses->get($location->id);

            return [
                'type' => 'Feature',
                'id' => $location->id,
                'geometry' => [
                    'type' => 'Point',
                    'coordinates' => [
                        (float) $location->longitude,
                        (float) $location->latitude,
                    ],
                ],
                'properties' => [
                    'id' => $location->id,
                    'status' => $license ? 'active' : 'available',
                    'permit' => $license
                        ? $this->licenseService->permitInfo($license)
                        : null,
                ],
            ];
        })->values();

        return response()->json([
            'type' => 'FeatureCollection',
            'features' => $features,
            'count' => $features->count(),
        ]);
    }
}