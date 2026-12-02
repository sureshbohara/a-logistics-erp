<?php

namespace Database\Seeders;

use App\Models\Master\Location;
use App\Models\Organization\Country;
use Illuminate\Database\Seeder;

class LocationSeeder extends Seeder
{
    public function run(): void
    {
        $countries = Country::pluck('id', 'country_code');

        if ($countries->isEmpty()) {
            $this->command->error('❌ Run CountrySeeder first!');
            return;
        }

        $locations = [
            // ─── Nepal Cities ──────────────────────
            ['KTM',            'Kathmandu',                       'city',          'NP'],
            ['PKR',            'Pokhara',                         'city',          'NP'],
            ['BIR',            'Biratnagar',                      'city',          'NP'],
            ['BWA',            'Bhairahawa',                      'city',          'NP'],
            ['NGJ',            'Nepalgunj',                       'city',          'NP'],
            ['BTL',            'Butwal',                          'city',          'NP'],
            ['DHN',            'Dharan',                          'city',          'NP'],
            ['HET',            'Hetauda',                         'city',          'NP'],

            // ─── Nepal Airports ───────────────────
            ['KTM-AIR',        'Tribhuvan International Airport',  'airport',       'NP'],
            ['PKR-AIR',        'Pokhara International Airport',    'airport',       'NP'],
            ['BIR-AIR',        'Biratnagar Airport',              'airport',       'NP'],
            ['BWA-AIR',        'Gautam Buddha International Airport','airport',     'NP'],

            // ─── Nepal Dry Ports / ICD ────────────
            ['BIRGUNJ-DRY',    'Birgunj Dry Port (ICD)',          'dry_port',      'NP'],
            ['BHAIRAHAWA-DRY', 'Bhairahawa Dry Port (ICD)',       'dry_port',      'NP'],
            ['KTM-DRY',        'Kathmandu Dry Port',              'dry_port',      'NP'],

            // ─── Nepal Border Points ──────────────
            ['BIRGUNJ-BP',     'Birgunj Border (Raxaul)',         'border_point',  'NP'],
            ['BHAIRAHAWA-BP',  'Bhairahawa Border (Belahiya)',    'border_point',  'NP'],
            ['KAKARBHITTA-BP', 'Kakarbhitta Border',              'border_point',  'NP'],
            ['NEPALGUNJ-BP',   'Nepalgunj Border (Jamunaha)',     'border_point',  'NP'],
            ['RASUWA-BP',      'Rasuwa Border (Kerung)',          'border_point',  'NP'],
            ['TATOPANI-BP',    'Tatopani Border',                 'border_point',  'NP'],

            // ─── India ────────────────────────────
            ['DEL',            'Delhi',                           'city',          'IN'],
            ['DEL-AIR',        'Indira Gandhi Intl Airport',      'airport',       'IN'],
            ['BOM',            'Mumbai',                          'city',          'IN'],
            ['BOM-AIR',        'Chhatrapati Shivaji Intl Airport','airport',       'IN'],
            ['CCU',            'Kolkata',                         'city',          'IN'],
            ['CCU-AIR',        'Netaji Subhas Chandra Bose Airport','airport',     'IN'],
            ['MAA',            'Chennai',                         'city',          'IN'],
            ['MAA-AIR',        'Chennai International Airport',   'airport',       'IN'],
            ['NSA-SEA',        'Nhava Sheva Port (JNPT)',         'seaport',       'IN'],
            ['MUN-SEA',        'Mundra Port',                     'seaport',       'IN'],
            ['CHN-SEA',        'Chennai Port',                    'seaport',       'IN'],

            // ─── China ────────────────────────────
            ['SHA',            'Shanghai',                        'city',          'CN'],
            ['SHA-AIR',        'Shanghai Pudong Airport',         'airport',       'CN'],
            ['SHA-SEA',        'Port of Shanghai',                'seaport',       'CN'],
            ['SZX',            'Shenzhen',                        'city',          'CN'],
            ['SZX-SEA',        'Port of Shenzhen',                'seaport',       'CN'],
            ['NGB-SEA',        'Port of Ningbo',                  'seaport',       'CN'],

            // ─── UAE ──────────────────────────────
            ['DXB',            'Dubai',                           'city',          'AE'],
            ['DXB-AIR',        'Dubai International Airport',     'airport',       'AE'],
            ['AUH-AIR',        'Abu Dhabi International Airport', 'airport',       'AE'],
            ['JEA-SEA',        'Jebel Ali Port',                  'seaport',       'AE'],

            // ─── Hong Kong ────────────────────────
            ['HKG',            'Hong Kong',                       'city',          'HK'],
            ['HKG-AIR',        'Hong Kong International Airport', 'airport',       'HK'],
            ['HKG-SEA',        'Port of Hong Kong',               'seaport',       'HK'],

            // ─── Singapore ────────────────────────
            ['SIN',            'Singapore',                       'city',          'SG'],
            ['SIN-AIR',        'Singapore Changi Airport',        'airport',       'SG'],
            ['SIN-SEA',        'Port of Singapore',               'seaport',       'SG'],

            // ─── Malaysia ─────────────────────────
            ['KUL',            'Kuala Lumpur',                    'city',          'MY'],
            ['KUL-AIR',        'Kuala Lumpur International Airport','airport',     'MY'],
            ['PKG-SEA',        'Port Klang',                      'seaport',       'MY'],

            // ─── Thailand ─────────────────────────
            ['BKK',            'Bangkok',                         'city',          'TH'],
            ['BKK-AIR',        'Suvarnabhumi Airport',            'airport',       'TH'],
            ['LCB-SEA',        'Laem Chabang Port',               'seaport',       'TH'],

            // ─── Bangladesh ───────────────────────
            ['DAC',            'Dhaka',                           'city',          'BD'],
            ['DAC-AIR',        'Hazrat Shahjalal Intl Airport',   'airport',       'BD'],
            ['CGP-SEA',        'Chittagong Port',                 'seaport',       'BD'],

            // ─── UK ───────────────────────────────
            ['LON',            'London',                          'city',          'GB'],
            ['LHR-AIR',        'Heathrow Airport',                'airport',       'GB'],
            ['FXT-SEA',        'Port of Felixstowe',              'seaport',       'GB'],

            // ─── Germany ──────────────────────────
            ['FRA',            'Frankfurt',                       'city',          'DE'],
            ['FRA-AIR',        'Frankfurt Airport',               'airport',       'DE'],
            ['HAM-SEA',        'Port of Hamburg',                 'seaport',       'DE'],

            // ─── Netherlands ──────────────────────
            ['AMS',            'Amsterdam',                       'city',          'NL'],
            ['AMS-AIR',        'Schiphol Airport',                'airport',       'NL'],
            ['RTM-SEA',        'Port of Rotterdam',               'seaport',       'NL'],

            // ─── USA ──────────────────────────────
            ['NYC',            'New York',                        'city',          'US'],
            ['JFK-AIR',        'John F. Kennedy Intl Airport',    'airport',       'US'],
            ['LAX-AIR',        'Los Angeles International Airport','airport',      'US'],
            ['NYC-SEA',        'Port of New York/New Jersey',     'seaport',       'US'],
            ['LAX-SEA',        'Port of Los Angeles',             'seaport',       'US'],

            // ─── Australia ────────────────────────
            ['SYD',            'Sydney',                          'city',          'AU'],
            ['SYD-AIR',        'Sydney Airport',                  'airport',       'AU'],
            ['SYD-SEA',        'Port of Sydney',                  'seaport',       'AU'],
            ['MEL-SEA',        'Port of Melbourne',               'seaport',       'AU'],
        ];

        $count = 0;
        foreach ($locations as [$code, $name, $type, $countryCode]) {
            $countryId = $countries[$countryCode] ?? null;
            if (!$countryId) continue;

            Location::updateOrCreate(
                ['location_code' => $code],
                [
                    'country_id'    => $countryId,
                    'location_name' => $name,
                    'location_type' => $type,
                    'is_active'     => true,
                ]
            );
            $count++;
        }

        $this->command->info("✅ Locations seeded! Total: {$count}");
    }
}