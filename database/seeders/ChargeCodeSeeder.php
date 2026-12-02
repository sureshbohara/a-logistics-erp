<?php

namespace Database\Seeders;

use App\Models\Auth\Tenant;
use App\Models\Master\ChargeCode;
use App\Models\Organization\Currency;
use Illuminate\Database\Seeder;

class ChargeCodeSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        if (!$tenant) {
            $this->command->error('❌ Run TenantSeeder first!');
            return;
        }

        $npr = Currency::where('code', 'NPR')->first();

        $charges = [
            // ─── Revenue (Freight) ─────────────────
            ['AIR-FRT',   'Air Freight',             'revenue', 'kg',        500,  'air'],
            ['SEA-FRT',   'Sea Freight',             'revenue', 'cbm',       200,  'sea'],
            ['LND-FRT',   'Land Freight',            'revenue', 'trip',      5000, 'land'],
            ['RAIL-FRT',  'Rail Freight',            'revenue', 'trip',      3000, 'rail'],

            // ─── Revenue (Customs) ────────────────
            ['CUS-CLR',   'Customs Clearance',       'revenue', 'job',       3000, 'customs'],
            ['CUS-FRM',   'Customs Formalities',     'revenue', 'job',       1500, 'customs'],
            ['EDI-FEE',   'EDI Processing Fee',      'revenue', 'job',       500,  'customs'],

            // ─── Revenue (Handling) ───────────────
            ['HANDLING',  'Handling Charge',         'revenue', 'job',       1000, null],
            ['DOC-FEE',   'Documentation Fee',       'revenue', 'job',       500,  null],
            ['PACKING',   'Packing & Repacking',     'revenue', 'job',       800,  null],
            ['WAREHOUSE', 'Warehouse Storage',       'revenue', 'day',       200,  null],
            ['TRANSPORT', 'Local Transportation',    'revenue', 'trip',      1500, null],
            ['DOOR-DLV',  'Door Delivery',           'revenue', 'job',       2000, null],
            ['DG-FEE',    'Dangerous Goods Fee',     'revenue', 'job',       3000, null],
            ['DEMURRAGE', 'Demurrage/Detention',     'revenue', 'day',       500,  null],
            ['INSURANCE', 'Cargo Insurance',         'revenue', 'job',       0,    null],
            ['FUMIGATION','Fumigation Charge',       'revenue', 'job',       1500, null],
            ['WEIGHT-FEE','Weight Certificate Fee',  'revenue', 'job',       300,  null],
            ['PHYTO-FEE', 'Phytosanitary Cert Fee',  'revenue', 'job',       500,  null],
            ['COO-FEE',   'Certificate of Origin',   'revenue', 'job',       800,  null],
            ['LABELING',  'Labeling Charge',         'revenue', 'job',       200,  null],
            ['REPACKING', 'Repacking Charge',        'revenue', 'job',       500,  null],

            // ─── Cost (Buy side) ──────────────────
            ['AIR-FRT-BUY',  'Air Freight (Cost)',    'cost',   'kg',        400,  'air'],
            ['SEA-FRT-BUY',  'Sea Freight (Cost)',    'cost',   'cbm',       150,  'sea'],
            ['LND-FRT-BUY',  'Land Freight (Cost)',   'cost',   'trip',      4000, 'land'],
            ['DUTY',         'Customs Duty',          'cost',   'job',       0,    'customs'],
            ['VAT-PMT',      'VAT Payment',           'cost',   'job',       0,    'customs'],
            ['EXCISE',       'Excise Duty',           'cost',   'job',       0,    'customs'],
            ['THC-BUY',      'Terminal Handling (Cost)', 'cost','container', 6000, 'sea'],
            ['WAREHOUSE-BUY','Warehouse Storage (Cost)','cost','day',       150,  null],

            // ─── Both ─────────────────────────────
            ['THC',      'Terminal Handling Charge',  'both',   'container', 8000, 'sea'],
            ['BILL-FEE', 'Bill of Lading Fee',        'both',   'bl',        1000, 'sea'],
            ['AWB-FEE',  'Airway Bill Fee',           'both',   'awb',       500,  'air'],
        ];

        foreach ($charges as [$code, $name, $type, $unit, $price, $service]) {
            ChargeCode::updateOrCreate(
                ['tenant_id' => $tenant->id, 'charge_code' => $code],
                [
                    'charge_name'   => $name,
                    'charge_type'   => $type,
                    'unit'          => $unit,
                    'default_price' => $price,
                    'service_type'  => $service,
                    'currency_id'   => $npr?->id,
                    'is_active'     => true,
                ]
            );
        }

        $this->command->info('✅ Charge Codes seeded! Total: ' . count($charges));
    }
}