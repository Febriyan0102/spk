<?php

namespace Database\Seeders;

use App\Models\Criteria;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $users = [
            ['name' => 'Admin HRD', 'email' => 'admin@spk.test', 'role' => 'admin'],
            ['name' => 'Penilai Sales', 'email' => 'penilai@spk.test', 'role' => 'penilai'],
            ['name' => 'Pimpinan Cabang', 'email' => 'pimpinan@spk.test', 'role' => 'pimpinan'],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['email' => $user['email']],
                [
                    'name' => $user['name'],
                    'password' => 'password',
                    'role' => $user['role'],
                ],
            );
        }

        $criteria = [
            ['code' => 'C1', 'name' => 'Pencapaian Target Penjualan', 'weight' => 35, 'attribute_type' => 'benefit', 'sort_order' => 1],
            ['code' => 'C2', 'name' => 'Pencapaian Target Pelanggan Baru', 'weight' => 25, 'attribute_type' => 'benefit', 'sort_order' => 2],
            ['code' => 'C3', 'name' => 'Kualitas Pelayanan kepada Pelanggan', 'weight' => 20, 'attribute_type' => 'benefit', 'sort_order' => 3],
            ['code' => 'C4', 'name' => 'Disiplin Kerja', 'weight' => 20, 'attribute_type' => 'benefit', 'sort_order' => 4],
        ];

        // Konversi nilai rata-rata dari Data Jurnal ke skala 1-5:
        // >= 95 = 5, 90 - 94.99 = 4, 87 - 89.99 = 3, 84 - 86.99 = 2, < 84 = 1.
        $parameters = [
            ['score' => 5, 'label' => 'Sangat Baik', 'min_value' => 95, 'max_value' => null],
            ['score' => 4, 'label' => 'Baik', 'min_value' => 90, 'max_value' => 94.9999],
            ['score' => 3, 'label' => 'Cukup', 'min_value' => 87, 'max_value' => 89.9999],
            ['score' => 2, 'label' => 'Kurang', 'min_value' => 84, 'max_value' => 86.9999],
            ['score' => 1, 'label' => 'Sangat Kurang', 'min_value' => null, 'max_value' => 83.9999],
        ];

        foreach ($criteria as $item) {
            $criterion = Criteria::firstOrCreate(['code' => $item['code']], $item);
            foreach ($parameters as $param) {
                $criterion->parameters()->firstOrCreate(
                    ['score' => $param['score']],
                    $param,
                );
            }
        }
    }
}
