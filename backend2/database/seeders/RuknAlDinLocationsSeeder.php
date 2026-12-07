<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Location;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class RuknAlDinLocationsSeeder extends Seeder
{
    public function run(): void
    {
        $file = database_path('seeders/data/rukn_al_din_2025.json');

        if (! file_exists($file)) {
            throw new RuntimeException(
                "Rukn Al-Din data file not found: {$file}"
            );
        }

        $points = json_decode(
            file_get_contents($file),
            true,
            512,
            JSON_THROW_ON_ERROR
        );

        $category = Category::where(
            'slug',
            'seasonal-licenses'
        )->firstOrFail();

        $created = 0;

        DB::transaction(function () use (
            $points,
            $category,
            &$created
        ) {
            foreach ($points as $point) {
                $location = Location::firstOrCreate(
                    [
                        'longitude' => $point['longitude'],
                        'latitude' => $point['latitude'],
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
            'Processed '.count($points).' Rukn Al-Din locations; '
            .$created.' new locations created.'
        );
    }
}
