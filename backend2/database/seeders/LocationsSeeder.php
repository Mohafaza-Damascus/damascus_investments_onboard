<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Location;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class LocationsSeeder extends Seeder
{
    public function run(): void
    {
        $file = database_path('seeders/data/seasonal_licenses_2026.json');

        if (! file_exists($file)) {
            throw new RuntimeException("Seasonal license locations data file not found: {$file}");
        }

        $points = json_decode(
            file_get_contents($file),
            true,
            512,
            JSON_THROW_ON_ERROR
        );

        $category = Category::where('slug', 'seasonal-licenses')->firstOrFail();
        $created = 0;

        DB::transaction(function () use ($points, $category, &$created): void {
            foreach ($points as [$longitude, $latitude]) {
                $location = Location::firstOrCreate(
                    [
                        'longitude' => $longitude,
                        'latitude' => $latitude,
                    ],
                    [
                        'category_id' => $category->id,
                    ]
                );

                if ($location->wasRecentlyCreated) {
                    $created++;
                }
            }
        });

        $this->command?->info(
            'Processed '.count($points).' seasonal license locations; '
            .$created.' new locations created.'
        );
    }
}