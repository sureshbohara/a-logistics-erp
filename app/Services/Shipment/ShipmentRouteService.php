<?php

namespace App\Services\Shipment;

use App\Models\Shipment\ShipmentRoute;
use App\Models\CRM\Supplier;
use App\Models\Master\Location;
use App\Services\BaseService;

class ShipmentRouteService extends BaseService
{
    protected array $filterable = ['shipment_id', 'transport_mode'];
    protected array $relations  = ['shipment', 'originLocation', 'destinationLocation', 'carrier'];

    protected function model(): string
    {
        return ShipmentRoute::class;
    }

    public function getDropdownData(): array
    {
        return [
            'locations' => Location::active()
                ->select('id', 'location_code', 'location_name')
                ->get()
                ->map(fn($l) => [
                    'value'         => (string) $l->id,
                    'label'         => "{$l->location_code} - {$l->location_name}",
                    'location_name' => $l->location_name,
                    'location_code' => $l->location_code,
                ])->values(),

            'carriers' => Supplier::active()
                ->select('id', 'supplier_code', 'company_name')
                ->get()
                ->map(fn($s) => [
                    'id'           => (string) $s->id,
                    'company_name' => $s->company_name,
                    'supplier_code'=> $s->supplier_code,
                    'value'        => (string) $s->id,
                    'label'        => $s->company_name,
                ])->values(),
        ];
    }
}