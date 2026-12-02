<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\ShipmentTrackingRequest;
use App\Models\Shipment\{Shipment, ShipmentTracking};
use App\Services\Shipment\ShipmentTrackingService;
use Illuminate\Support\Facades\Auth;

class ShipmentTrackingController extends Controller
{
    public function __construct(protected ShipmentTrackingService $service) {}

    public function store(ShipmentTrackingRequest $request, Shipment $shipment){
        $data = $request->validated();
        $data['shipment_id'] = $shipment->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        if (empty($data['tracking_number'])) {
            $data['tracking_number'] = $shipment->shipment_number;
        }

        $this->service->create($data);
        return back()->with('success', 'Tracking event added successfully.');
    }

    public function destroy(Shipment $shipment, ShipmentTracking $tracking){
        abort_if($tracking->shipment_id !== $shipment->id, 403, 'Unauthorized action.');
        $this->service->delete($tracking);
        return back()->with('success', 'Tracking event deleted successfully.');
    }
    
}