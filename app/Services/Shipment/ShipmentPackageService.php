<?php

namespace App\Services\Shipment;

use App\Models\Shipment\ShipmentPackage;
use App\Services\BaseService;

class ShipmentPackageService extends BaseService
{
    protected array $filterable = ['shipment_id', 'container_id', 'package_type'];
    protected array $relations = ['shipment', 'container'];

    protected function model(): string
    {
        return ShipmentPackage::class;
    }

  
    public function getTotalWeight(string $shipmentId): float
    {
        return $this->model()::where('shipment_id', $shipmentId)
            ->sum('weight');
    }

 
    public function getTotalVolume(string $shipmentId): float
    {
        return $this->model()::where('shipment_id', $shipmentId)
            ->sum('volume_cbm');
    }

   
    public function getCountByType(string $shipmentId): array
    {
        return $this->model()::where('shipment_id', $shipmentId)
            ->selectRaw('package_type, COUNT(*) as count, SUM(quantity) as total_quantity')
            ->groupBy('package_type')
            ->pluck('count', 'package_type')
            ->toArray();
    }
}