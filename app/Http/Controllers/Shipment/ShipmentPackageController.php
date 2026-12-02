<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\ShipmentPackageRequest;
use App\Models\Shipment\{Shipment, ShipmentPackage};
use App\Services\Shipment\ShipmentPackageService;
use Illuminate\Support\Facades\Auth;

class ShipmentPackageController extends Controller
{
    public function __construct(protected ShipmentPackageService $service) {}

    public function store(ShipmentPackageRequest $request, Shipment $shipment){
        $data = $request->validated();
        $data['shipment_id'] = $shipment->id;
        $data['tenant_id'] = Auth::user()->tenant_id;

        $this->service->create($data);
        return back()->with('success', 'Package added successfully.');
    }

    public function update(ShipmentPackageRequest $request, Shipment $shipment, ShipmentPackage $package){
        abort_if($package->shipment_id !== $shipment->id, 403, 'Unauthorized action.');
        $this->service->update($package, $request->validated());
        return back()->with('success', 'Package updated successfully.');
    }

    public function destroy(Shipment $shipment, ShipmentPackage $package){
        abort_if($package->shipment_id !== $shipment->id, 403, 'Unauthorized action.');
        $this->service->delete($package);
        return back()->with('success', 'Package deleted successfully.');
    }
}