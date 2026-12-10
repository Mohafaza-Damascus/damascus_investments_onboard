<?php

namespace Database\Seeders;

use App\Models\Type;
use Illuminate\Database\Seeder;

class TypeSeeder extends Seeder
{
    public function run(): void
    {
        $rows = [
            [
                'name' => 'الفستق الحلبي',
                'description' => 'مساحة 2×2 م توضع فوقها مظلة قماشية بشكل جميل',
                'duration' => 6,
                'fee' => 200000,
            ],
            [
                'name' => 'العوجة والجانرك',
                'description' => 'عربة متحركة وغير ثابتة بمساحة 2×2 م',
                'duration' => 3,
                'fee' => 500000,
            ],
            [
                'name' => 'تمر هندي وعرق سوس وتوت شامي',
                'description' => 'عربة محمولة على الكتف',
                'duration' => 12,
                'fee' => 500000,
            ],
            [
                'name' => 'الانكنار',
                'description' => 'عربة متحركة وغير ثابتة بمساحة 2×2 م',
                'duration' => 3,
                'fee' => 500000,
            ],
            [
                'name' => 'الصبارة',
                'description' => 'مساحة 2×2 م توضع فوقها مظلة قماشية بشكل جميل',
                'duration' => 6,
                'fee' => 200000,
            ],
            [
                'name' => 'البطيخ',
                'description' => 'مساحة 2×2 م توضع فوقها مظلة قماشية بشكل جميل',
                'duration' => 4,
                'fee' => 2500000,
            ],
            [
                'name' => 'فول نابت وبليلة وشوندر مسلوق',
                'description' => 'عربة متحركة وغير ثابتة بمساحة 2×2 م',
                'duration' => 6,
                'fee' => 800000,
            ],
            [
                'name' => 'درة مسلوقة ومشوية',
                'description' => 'عربة متحركة وغير ثابتة بمساحة 2×2 م',
                'duration' => 6,
                'fee' => 500000,
            ],
            [
                'name' => 'بوشار وترمس وغزل بنات وتماري ومعروك',
                'description' => 'عربة متحركة وغير ثابتة بمساحة 2×2 م',
                'duration' => 12,
                'fee' => 1000000,
            ],
        ];

        foreach ($rows as $row) {
            $type = Type::firstOrNew([
                'name' => $row['name'],
            ]);

            if (! $type->exists) {
                $type->start_date = now()->toDateString();
            }

            $type->description = $row['description'];
            $type->duration = $row['duration'];
            $type->fee = $row['fee'];

            $type->save();
        }
    }
}
