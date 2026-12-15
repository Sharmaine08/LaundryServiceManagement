<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\LaundryService;

class LaundryServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            [
                'name' => 'Regular Wash',
                'description' => 'Basic washing service for everyday clothes.',
                'price_per_kg' => 50.00,
                'is_active' => true,
            ],
            [
                'name' => 'Wash and Dry',
                'description' => 'Washing and drying service.',
                'price_per_kg' => 70.00,
                'is_active' => true,
            ],
            [
                'name' => 'Wash, Dry and Fold',
                'description' => 'Complete washing, drying and folding service.',
                'price_per_kg' => 90.00,
                'is_active' => true,
            ],
        ];

        foreach ($services as $service) {
            LaundryService::updateOrCreate(
                ['name' => $service['name']],
                $service
            );
        }
    }
}