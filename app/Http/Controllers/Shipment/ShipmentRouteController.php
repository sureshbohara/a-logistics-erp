<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\ShipmentRouteRequest;
use App\Models\Shipment\{Shipment, ShipmentRoute};
use App\Services\Shipment\ShipmentRouteService;
use Inertia\Inertia;

class ShipmentRouteController extends Controller
{
    public function __construct(protected ShipmentRouteService $service) {}

 

    public function store(ShipmentRouteRequest $request, Shipment $shipment)
    {
        $data = $request->validated();
        $data['shipment_id'] = $shipment->id;
        $this->service->create($data);
        return back()->with('success', 'Route added.');
    }

    public function update(ShipmentRouteRequest $request, Shipment $shipment, ShipmentRoute $route)
    {
        $this->service->update($route, $request->validated());
        return back()->with('success', 'Route updated.');
    }

    public function destroy(Shipment $shipment, ShipmentRoute $route)
    {
        $this->service->delete($route);
        return back()->with('success', 'Route deleted.');
    }
}