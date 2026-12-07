<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $rows = [
            ['slug' => 'seasonal-licenses', 'name' => 'الرخص الموسمية'],
            ['slug' => 'kiosks', 'name' => 'الأكشاك'],
            ['slug' => 'eid-squares', 'name' => 'ساحات العيد'],
            ['slug' => 'interactive-markets', 'name' => 'أسواق تفاعلية'],
            ['slug' => 'investment-centers', 'name' => 'مراكز استثمارية'],
        ];

        foreach ($rows as $row) {
            Category::updateOrCreate(
                ['slug' => $row['slug']],
                ['name' => $row['name']]
            );
        }
    }
}
