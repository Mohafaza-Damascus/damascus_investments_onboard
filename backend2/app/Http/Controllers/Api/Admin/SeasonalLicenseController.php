<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Admin\StoreSeasonalLicenseRequest;
use App\Services\Admin\SeasonalLicenseService;
use Illuminate\Http\JsonResponse;
use RuntimeException;

class SeasonalLicenseController extends Controller
{
    public function __construct(
        private readonly SeasonalLicenseService $seasonalLicenseService
    ) {}

    /**
     * إنشاء رخصة موسمية لموقع.
     */
    public function store(
        StoreSeasonalLicenseRequest $request,
        int $locationId
    ): JsonResponse {
        try {
            $permit = $this->seasonalLicenseService->createPermit(
                $locationId,
                $request->validated()
            );

            return response()->json([
                'permit' => $this->seasonalLicenseService->permitInfo($permit),
            ], 201);

        } catch (RuntimeException $exception) {

            if ($exception->getMessage() === 'LOCATION_ALREADY_OCCUPIED') {
                return response()->json([
                    'error' => 'This location already has an active permit.',
                ], 409);
            }

            throw $exception;
        }
    }
}
