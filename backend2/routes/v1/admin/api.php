<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Admin\SeasonalLicenseController;

Route::post('locations/{locationId}/permit', [
    SeasonalLicenseController::class,
    'store',
])->name('locations.create_permit');