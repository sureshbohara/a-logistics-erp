<?php

namespace App\Http\Controllers\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\FuelRecordRequest;
use App\Models\Transport\{Trip, FuelRecord};
use App\Services\Transport\FuelRecordService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class FuelRecordController extends Controller
{
    public function __construct(protected FuelRecordService $service) {}

    public function store(FuelRecordRequest $request, Trip $trip){
        $data = $request->validated();
        $data['trip_id'] = $trip->id;
        $data['vehicle_id'] = $trip->vehicle_id;
        $data['driver_id'] = $trip->driver_id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();

        if ($request->hasFile('receipt_file')) {
            $file = $request->file('receipt_file');
            $tenantId = Auth::user()->tenant_id;
            $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();
            $data['receipt_file_key'] = $file->storeAs(
                "tenants/{$tenantId}/trips/{$trip->id}/fuel",
                $fileName,
                'public'
            );
        }

        $this->service->create($data);
        return back()->with('success', 'Fuel record added successfully.');
    }

    public function update(FuelRecordRequest $request, Trip $trip, FuelRecord $fuelRecord){
        abort_if($fuelRecord->trip_id !== $trip->id, 403, 'Unauthorized action.'); 
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        if ($request->hasFile('receipt_file')) {
            if ($fuelRecord->receipt_file_key) {
                Storage::disk('public')->delete($fuelRecord->receipt_file_key);
            }
            $file = $request->file('receipt_file');
            $tenantId = Auth::user()->tenant_id;
            $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();
            $data['receipt_file_key'] = $file->storeAs(
                "tenants/{$tenantId}/trips/{$trip->id}/fuel",
                $fileName,
                'public'
            );
        }

        $this->service->update($fuelRecord, $data);
        return back()->with('success', 'Fuel record updated successfully.');
    }

    public function destroy(Trip $trip, FuelRecord $fuelRecord){
        abort_if($fuelRecord->trip_id !== $trip->id, 403, 'Unauthorized action.');
        if ($fuelRecord->receipt_file_key) {
            Storage::disk('public')->delete($fuelRecord->receipt_file_key);
        }
        $this->service->delete($fuelRecord);
        return back()->with('success', 'Fuel record deleted successfully.');
    }
}