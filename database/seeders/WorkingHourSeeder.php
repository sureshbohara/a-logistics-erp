<?php

namespace Database\Seeders;

use App\Models\HR\WorkingHour;
use App\Models\Auth\Tenant;
use Illuminate\Database\Seeder;

class WorkingHourSeeder extends Seeder
{
    public function run(): void
    {
        Tenant::chunk(50, function ($tenants) {
            foreach ($tenants as $tenant) {
                WorkingHour::ensureForTenant($tenant->id);
            }
        });
    }
}