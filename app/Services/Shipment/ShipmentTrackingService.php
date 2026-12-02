<?php

namespace App\Services\Shipment;

use App\Models\Shipment\ShipmentTracking;
use App\Services\BaseService;

class ShipmentTrackingService extends BaseService
{
    protected array $searchable = ['tracking_number', 'location'];
    protected array $filterable = ['shipment_id', 'event_type', 'status', 'source'];
    protected array $relations = ['shipment'];
    protected string $defaultSort = 'event_date';
    protected string $defaultDirection = 'desc';

    protected function model(): string
    {
        return ShipmentTracking::class;
    }


    public function getLatestEvent(string $shipmentId): ?ShipmentTracking
    {
        return $this->model()::where('shipment_id', $shipmentId)
            ->orderBy('event_date', 'desc')
            ->first();
    }

   
    public function getTimeline(string $shipmentId)
    {
        return $this->model()::where('shipment_id', $shipmentId)
            ->orderBy('event_date', 'asc')
            ->get();
    }

  
    public function isDelivered(string $shipmentId): bool
    {
        return $this->model()::where('shipment_id', $shipmentId)
            ->where('event_type', 'delivered')
            ->exists();
    }

    public function getEventCounts(string $shipmentId): array
    {
        return $this->model()::where('shipment_id', $shipmentId)
            ->selectRaw('event_type, COUNT(*) as count')
            ->groupBy('event_type')
            ->pluck('count', 'event_type')
            ->toArray();
    }
}