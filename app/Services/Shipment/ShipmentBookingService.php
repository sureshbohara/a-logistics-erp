<?php

namespace App\Services\Shipment;

use App\Models\Shipment\ShipmentBooking;
use App\Models\CRM\Supplier;
use App\Services\BaseService;

class ShipmentBookingService extends BaseService
{
    protected array $searchable = ['booking_number'];
    protected array $filterable = ['shipment_id', 'booking_status', 'carrier_id'];
    protected array $relations  = ['shipment', 'carrier'];

    protected function model(): string
    {
        return ShipmentBooking::class;
    }

    public function getDropdownData(): array
    {
        return [
            'carriers' => Supplier::active()->select('id', 'supplier_code', 'company_name')->get(),
        ];
    }
}