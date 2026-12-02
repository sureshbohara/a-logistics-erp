<?php

namespace Database\Seeders;

use App\Models\Master\Country;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CountrySeeder extends Seeder
{
    public function run(): void
    {
        $countries = [
            // South Asia
            ['NP', 'Nepal', '+977'], ['IN', 'India', '+91'], ['CN', 'China', '+86'],
            ['BD', 'Bangladesh', '+880'], ['PK', 'Pakistan', '+92'], ['LK', 'Sri Lanka', '+94'],
            ['BT', 'Bhutan', '+975'], ['MV', 'Maldives', '+960'], ['AF', 'Afghanistan', '+93'],

            // Middle East
            ['AE', 'United Arab Emirates', '+971'], ['SA', 'Saudi Arabia', '+966'],
            ['QA', 'Qatar', '+974'], ['KW', 'Kuwait', '+965'], ['BH', 'Bahrain', '+973'],
            ['OM', 'Oman', '+968'], ['IL', 'Israel', '+972'], ['JO', 'Jordan', '+962'],

            // East Asia
            ['JP', 'Japan', '+81'], ['KR', 'South Korea', '+82'], ['TW', 'Taiwan', '+886'],
            ['HK', 'Hong Kong', '+852'], ['MN', 'Mongolia', '+976'],

            // Europe
            ['GB', 'United Kingdom', '+44'], ['DE', 'Germany', '+49'], ['FR', 'France', '+33'],
            ['IT', 'Italy', '+39'], ['ES', 'Spain', '+34'], ['NL', 'Netherlands', '+31'],
            ['CH', 'Switzerland', '+41'], ['RU', 'Russia', '+7'], ['TR', 'Turkey', '+90'],

            // Americas
            ['US', 'United States', '+1'], ['CA', 'Canada', '+1'], ['BR', 'Brazil', '+55'],
            ['MX', 'Mexico', '+52'], ['AR', 'Argentina', '+54'],

            // Africa
            ['ZA', 'South Africa', '+27'], ['EG', 'Egypt', '+20'], ['NG', 'Nigeria', '+234'],
            ['KE', 'Kenya', '+254'],

            // Oceania
            ['AU', 'Australia', '+61'], ['NZ', 'New Zealand', '+64'],
        ];

        foreach ($countries as [$code, $name, $phone]) {
            Country::updateOrCreate(
                ['country_code' => $code],
                [
                    'id' => Str::uuid(),
                    'country_name' => $name,
                    'phone_code' => $phone,
                    'is_active' => true,
                ]
            );
        }

        $this->command->info('✅ Countries seeded! Total: ' . count($countries));
    }
}