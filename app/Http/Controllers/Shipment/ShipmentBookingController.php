<?php

namespace App\Http\Controllers\Shipment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shipment\ShipmentBookingRequest;
use App\Models\Shipment\{Shipment, ShipmentBooking};
use App\Services\Shipment\ShipmentBookingService;
use Illuminate\Support\Facades\Auth;

class ShipmentBookingController extends Controller
{
    public function __construct(protected ShipmentBookingService $service) {}

    public function store(ShipmentBookingRequest $request, Shipment $shipment){
        $data = $request->validated();
        $data['shipment_id'] = $shipment->id;
        $data['tenant_id'] = Auth::user()->tenant_id;

        if (empty($data['booking_number'])) {
            $count = ShipmentBooking::where('tenant_id', $data['tenant_id'])->count() + 1;
            $data['booking_number'] = sprintf('BKG-%s-%05d', date('Y'), $count);
        }
        $this->service->create($data);
        return back()->with('success', 'Booking added successfully.');
    }

    public function update(ShipmentBookingRequest $request, Shipment $shipment, ShipmentBooking $booking){
        $this->service->update($booking, $request->validated());
        return back()->with('success', 'Booking updated successfully.');
    }

    public function destroy(Shipment $shipment, ShipmentBooking $booking){
        $this->service->delete($booking);
        return back()->with('success', 'Booking deleted successfully.');
    }
}