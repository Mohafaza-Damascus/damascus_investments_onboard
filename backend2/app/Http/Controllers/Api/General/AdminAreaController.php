<?php

namespace App\Http\Controllers\Api\General;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\General\IndexAdminAreaRequest;
use App\Http\Resources\AdminAreaFeatureCollection;
use App\Services\General\AdminAreaService;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

class AdminAreaController extends Controller
{
    public function __construct(private readonly AdminAreaService $service) {}

    /**
     * قائمة التقسيمات الإدارية
     *
     * بترجع FeatureCollection بصيغة GeoJSON. (views.list_admin_areas_geojson)
     */
    public function index(IndexAdminAreaRequest $request): AdminAreaFeatureCollection
    {
        return new AdminAreaFeatureCollection(
            $this->service->list($request->level(), $request->parentId())
        );
    }

}
