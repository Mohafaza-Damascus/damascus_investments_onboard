<?php

namespace Database\Seeders;

use App\Models\AdminArea;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class AdminAreaSeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('seeders/data/damascus_admin_areas.geojson');

        if (! is_file($path)) {
            throw new RuntimeException(
                "GeoJSON file not found: {$path}"
            );
        }

        $geoJson = json_decode(
            file_get_contents($path),
            true,
            512,
            JSON_THROW_ON_ERROR
        );

        if (
            ! is_array($geoJson) ||
            ! isset($geoJson['features']) ||
            ! is_array($geoJson['features'])
        ) {
            throw new RuntimeException(
                'Invalid GeoJSON FeatureCollection.'
            );
        }

        // ترتيب العناصر حسب المستوى:
        // 8 قطاعات، 9 بلديات، 10 أحياء
        $features = collect($geoJson['features'])
            ->sortBy(fn ($feature) => (int) ($feature['properties']['level'] ?? 0))
            ->values();

        $this->command?->info(
            "Found {$features->count()} features in GeoJSON. Beginning import..."
        );

        // تجهيز أسماء المناطق لاستخدام اسم الأب في search_text
        $names = $features
            ->mapWithKeys(function ($feature) {
                $properties = $feature['properties'];

                return [
                    (int) $properties['id'] => $properties['name_ar'],
                ];
            })
            ->all();

        // التحقق من البيانات والعلاقات قبل بدء الاستيراد
        $this->validateFeatures($features);

        DB::transaction(function () use ($features, $names) {

            foreach ($features as $feature) {
                $properties = $feature['properties'];

                AdminArea::updateOrCreate(
                    [
                        'id' => (int) $properties['id'],
                    ],
                    $this->attributesFor($feature, $names)
                );
            }

            // مزامنة PostgreSQL sequence بعد إدخال IDs يدوياً
            if (DB::getDriverName() === 'pgsql') {
                DB::statement("
                    SELECT setval(
                        pg_get_serial_sequence('admin_areas', 'id'),
                        GREATEST(
                            (SELECT COALESCE(MAX(id), 1) FROM admin_areas),
                            1
                        ),
                        true
                    )
                ");
            }
        });

        $this->command?->info(
            "Imported {$features->count()} administrative areas successfully."
        );
    }

    /**
     * التحقق من العناصر والعلاقات الهرمية.
     *
     * @param  \Illuminate\Support\Collection<int, array<string, mixed>>  $features
     */
    private function validateFeatures($features): void
    {
        $areas = [];

        foreach ($features as $feature) {
            $properties = $feature['properties'] ?? null;
            $geometry = $feature['geometry'] ?? null;

            if (! is_array($properties) || ! is_array($geometry)) {
                throw new RuntimeException(
                    'A GeoJSON feature is missing properties or geometry.'
                );
            }

            $id = $properties['id'] ?? null;
            $level = (int) ($properties['level'] ?? 0);

            if (! is_numeric($id)) {
                throw new RuntimeException(
                    'An admin area has an invalid or missing ID.'
                );
            }

            $id = (int) $id;

            if (isset($areas[$id])) {
                throw new RuntimeException(
                    "Duplicate admin area ID: {$id}"
                );
            }

            if (! in_array($level, [8, 9, 10], true)) {
                throw new RuntimeException(
                    "Unsupported admin area level: {$level}"
                );
            }

            if (empty($properties['name_ar'])) {
                throw new RuntimeException(
                    "Admin area {$id} has no Arabic name."
                );
            }

            $areas[$id] = [
                'id' => $id,
                'level' => $level,
                'parent_id' => isset($properties['parent_id'])
                    ? (int) $properties['parent_id']
                    : null,
            ];
        }

        foreach ($areas as $area) {
            $parentId = $area['parent_id'];

            // القطاع لا يحتاج إلى أب
            if ($area['level'] === AdminArea::LEVEL_SECTOR) {
                if ($parentId !== null) {
                    throw new RuntimeException(
                        "Sector {$area['id']} cannot have a parent."
                    );
                }

                continue;
            }

            if ($parentId === null || ! isset($areas[$parentId])) {
                throw new RuntimeException(
                    "Parent not found for admin area {$area['id']}."
                );
            }

            $expectedParentLevel = match ($area['level']) {
                AdminArea::LEVEL_MUNICIPALITY => AdminArea::LEVEL_SECTOR,
                AdminArea::LEVEL_NEIGHBORHOOD => AdminArea::LEVEL_MUNICIPALITY,
            };

            if ($areas[$parentId]['level'] !== $expectedParentLevel) {
                throw new RuntimeException(
                    "Invalid parent level for admin area {$area['id']}."
                );
            }
        }
    }

    /**
     * تجهيز بيانات المنطقة للحفظ.
     *
     * @param  array<string, mixed>  $feature
     * @param  array<int, string>  $names
     * @return array<string, mixed>
     */
    private function attributesFor(array $feature, array $names): array
    {
        $properties = $feature['properties'];

        $parentId = isset($properties['parent_id'])
            ? (int) $properties['parent_id']
            : null;

        $parentName = $parentId !== null
            ? ($names[$parentId] ?? null)
            : null;

        return [
            'level' => (int) $properties['level'],
            'parent_id' => $parentId,
            'name_ar' => $properties['name_ar'],
            'name_en' => $properties['name_en'] ?? null,
            'code' => $properties['code'] ?? '',
            'pcode' => $properties['pcode'] ?? null,
            'boundary' => $feature['geometry'],

            // حساب search_text بنفس طريقة الموديل
            'search_text' => AdminArea::searchTextFor(
                $properties['name_ar'],
                $properties['name_en'] ?? null,
                $parentName,
                $properties['code'] ?? ''
            ),
        ];
    }
}
