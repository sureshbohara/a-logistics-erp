<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\ShipmentRouteRequest;
use App\Models\Shipment\{Shipment, ShipmentRoute};
use App\Services\Shipment\ShipmentRouteService;

class ShipmentRouteController extends Controller
{
    public function __construct(protected ShipmentRouteService $service) {}

    public function store(ShipmentRouteRequest $request, Shipment $shipment)
    {
        $data = $request->validated();
        $data['shipment_id'] = $shipment->id;
        $data['sequence'] = $this->resolveSequence($shipment, $data['sequence'] ?? null);

        $this->service->create($data);

        return back()->with('success', 'Route added.');
    }

    public function update(ShipmentRouteRequest $request, Shipment $shipment, ShipmentRoute $route){
        $data = $request->validated();
        if (isset($data['sequence'])) {
            $exists = ShipmentRoute::where('shipment_id', $shipment->id)
                ->where('sequence', $data['sequence'])
                ->where('id', '!=', $route->id)
                ->exists();

            if ($exists) {
                $data['sequence'] = $this->resolveSequence($shipment, null, $route->id);
            }
        }
        $this->service->update($route, $data);
        return back()->with('success', 'Route updated.');
    }

    public function destroy(Shipment $shipment, ShipmentRoute $route){
        $this->service->delete($route);
        return back()->with('success', 'Route deleted.');
    }

    protected function resolveSequence(Shipment $shipment, $sequence = null, $excludeId = null): int
    {
        if ($sequence && !$this->sequenceExists($shipment->id, $sequence, $excludeId)) {
            return (int) $sequence;
        }
        $max = ShipmentRoute::where('shipment_id', $shipment->id)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->max('sequence');

        return ($max ?? 0) + 1;
    }

    protected function sequenceExists(string $shipmentId, $sequence, $excludeId = null): bool
    {
        return ShipmentRoute::where('shipment_id', $shipmentId)
            ->where('sequence', $sequence)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->exists();
    }
}