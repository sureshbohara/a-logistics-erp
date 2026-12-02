<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\ShipmentContainerRequest;
use App\Models\Shipment\{Shipment, ShipmentContainer};
use App\Services\Shipment\ShipmentContainerService;
use Illuminate\Support\Facades\Auth;

class ShipmentContainerController extends Controller
{
    public function __construct(protected ShipmentContainerService $service) {}

    public function store(ShipmentContainerRequest $request, Shipment $shipment){
        $data = $request->validated();
        $data['shipment_id'] = $shipment->id;
        $data['tenant_id']   = Auth::user()->tenant_id;

        $this->service->create($data);
        return back()->with('success', 'Container added successfully.');
    }

    public function update(ShipmentContainerRequest $request, Shipment $shipment, ShipmentContainer $container){
        abort_if($container->shipment_id !== $shipment->id, 403, 'Unauthorized action.');

        $this->service->update($container, $request->validated());
        return back()->with('success', 'Container updated successfully.');
    }

    public function destroy(Shipment $shipment, ShipmentContainer $container){
        abort_if($container->shipment_id !== $shipment->id, 403, 'Unauthorized action.');

        $this->service->delete($container);
        return back()->with('success', 'Container deleted successfully.');
    }
}