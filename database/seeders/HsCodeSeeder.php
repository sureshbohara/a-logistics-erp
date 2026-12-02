<?php

namespace Database\Seeders;

use App\Models\Master\HsCode;
use App\Models\Organization\Country;
use Illuminate\Database\Seeder;

class HsCodeSeeder extends Seeder
{
    public function run(): void
    {
        $nepal = Country::where('country_code', 'NP')->first();

        $codes = [
            // Chapter 01-24 (Agriculture, Food)
            ['0101', 'Live horses, asses, mules', 'pcs', 5, 0, 13],
            ['0201', 'Meat of bovine animals, fresh or chilled', 'kg', 5, 0, 13],
            ['0901', 'Coffee, whether or not roasted', 'kg', 10, 0, 13],
            ['0902', 'Tea, whether or not flavoured', 'kg', 10, 0, 13],
            ['1006', 'Rice', 'kg', 5, 0, 13],
            ['1701', 'Cane or beet sugar', 'kg', 15, 0, 13],

            // Chapter 25-40 (Minerals, Chemicals)
            ['2523', 'Portland cement', 'kg', 5, 0, 13],
            ['2710', 'Petroleum oils', 'liter', 10, 0, 13],
            ['2804', 'Hydrogen, rare gases', 'kg', 5, 0, 13],
            ['3004', 'Medicaments', 'kg', 5, 0, 13],

            // Chapter 50-63 (Textiles)
            ['5201', 'Cotton, not carded or combed', 'kg', 10, 0, 13],
            ['6109', 'T-shirts, singlets, tank tops', 'pcs', 15, 0, 13],
            ['6203', 'Men\'s suits, jackets, trousers', 'pcs', 15, 0, 13],
            ['6302', 'Bed linen, table linen, toilet linen', 'pcs', 15, 0, 13],

            // Chapter 72-83 (Metals)
            ['7208', 'Flat-rolled iron or non-alloy steel', 'kg', 10, 0, 13],
            ['7214', 'Bars and rods of iron', 'kg', 10, 0, 13],
            ['7318', 'Screws, bolts, nuts of iron or steel', 'kg', 15, 0, 13],
            ['7601', 'Unwrought aluminium', 'kg', 10, 0, 13],

            // Chapter 84-85 (Machinery, Electronics)
            ['8414', 'Air or vacuum pumps, compressors', 'pcs', 5, 0, 13],
            ['8415', 'Air conditioning machines', 'pcs', 10, 0, 13],
            ['8450', 'Household or laundry-type washing machines', 'pcs', 15, 0, 13],
            ['8471', 'Automatic data processing machines (computers)', 'pcs', 0, 0, 13],
            ['8504', 'Electrical transformers', 'pcs', 10, 0, 13],
            ['8517', 'Telephone sets, smartphones', 'pcs', 10, 0, 13],
            ['8528', 'Monitors, projectors, TVs', 'pcs', 15, 0, 13],

            // Chapter 87 (Vehicles)
            ['8703', 'Motor cars, passenger vehicles', 'pcs', 80, 0, 13],
            ['8704', 'Motor vehicles for transport of goods', 'pcs', 30, 0, 13],
            ['8711', 'Motorcycles, mopeds', 'pcs', 50, 0, 13],

            // Chapter 90-97 (Miscellaneous)
            ['9018', 'Medical, surgical instruments', 'pcs', 5, 0, 13],
            ['9403', 'Furniture and parts', 'pcs', 15, 0, 13],
            ['9506', 'Sports equipment', 'pcs', 15, 0, 13],
        ];

        foreach ($codes as [$code, $desc, $unit, $duty, $excise, $vat]) {
            HsCode::updateOrCreate(
                ['country_id' => $nepal?->id, 'hs_code' => $code],
                [
                    'description'       => $desc,
                    'unit'              => $unit,
                    'customs_duty_rate' => $duty,
                    'excise_rate'       => $excise,
                    'vat_rate'          => $vat,
                    'other_rate'        => 0,
                    'is_active'         => true,
                ]
            );
        }

        $this->command->info('✅ HS Codes seeded! Total: ' . count($codes));
    }
}