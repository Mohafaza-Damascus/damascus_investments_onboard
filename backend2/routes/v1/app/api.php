<?php

use App\Http\Controllers\Api\General\AdminAreaController;
use App\Http\Controllers\Api\General\StreetController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\General\LicenseCatalogController;
use App\Http\Controllers\Api\General\LocationStatsController;
use App\Http\Controllers\Api\General\NeighborhoodLocationsController;

Route::get('admin-areas/', [AdminAreaController::class, 'index'])
    ->name('admin_areas_geojson');


Route::get('streets/geojson', [StreetController::class, 'geojson'])
    ->name('streets_geojson');

    Route::get('categories', [
    LicenseCatalogController::class,
    'categories',
])->name('categories');

Route::get('license-types', [
    LicenseCatalogController::class,
    'licenseTypes',
])->name('license_types');

Route::get('location-stats', [LocationStatsController::class, 'index'])
    ->name('location_stats');

    Route::get('neighborhood-locations', [
    NeighborhoodLocationsController::class,
    'index',
])->name('neighborhood_locations');

Route::get('neighborhood-locations/{areaId}', [
    NeighborhoodLocationsController::class,
    'index',
])->whereNumber('areaId')->name('neighborhood_locations_by_area');