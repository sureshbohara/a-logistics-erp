<?php

namespace App\Http\Controllers\Biometric;

use App\Http\Controllers\Controller;
use App\Models\Biometric\BiometricDevice;
use App\Services\Biometric\BiometricService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class BiometricController extends Controller
{
    public function __construct(protected BiometricService $service) {}

    public function index(Request $request){
        return Inertia::render('Biometric/Index', [
            'devices' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(Request $request){
        $validated = $request->validate([
            'device_name' => 'required|string|max:100',
            'serial_number' => 'required|string|max:100|unique:biometric_devices',
            'ip_address' => 'required|string|max:100', 
            'port' => 'required|integer|min:1|max:65535',
            'device_type' => 'required|in:zkteco,hikvision',
            'branch_id' => 'nullable|uuid|exists:branches,id',
            'comm_key' => 'nullable|string|max:50',
            'is_active' => 'boolean',
        ]);

        $validated['tenant_id'] = auth()->user()->tenant_id;
        $this->service->create($validated);

        return back()->with('success', 'Device registered successfully.');
    }

    public function update(Request $request, BiometricDevice $device){
        $validated = $request->validate([
            'device_name' => 'required|string|max:100',
            'serial_number' => 'required|string|max:100|unique:biometric_devices,serial_number,' . $device->id,
            'ip_address' => 'required|string|max:100',
            'port' => 'required|integer|min:1|max:65535',
            'device_type' => 'required|in:zkteco,hikvision',
            'branch_id' => 'nullable|uuid|exists:branches,id',
            'comm_key' => 'nullable|string|max:50',
            'is_active' => 'boolean',
        ]);

        $this->service->update($device, $validated);

        return back()->with('success', 'Device updated successfully.');
    }

    public function destroy(BiometricDevice $device){
        $this->service->delete($device);
        return back()->with('success', 'Device deleted successfully.');
    }

    public function status(BiometricDevice $device){
        $this->service->updateStatus($device, request('is_active'));
        return back()->with('success', 'Device status updated.');
    }

    // ── Webhook Methods ─────────────────────────────────────
    public function deviceRegister(Request $request){
        $sn = $request->input('SN');
        Log::info('Biometric Device Connected: ' . $sn, $request->all());
        
        $device = BiometricDevice::where('serial_number', $sn)->first();
        if (!$device) {
            Log::warning('Unknown device tried to connect: ' . $sn);
            return response('Unknown device', 403);
        }
        
        $device->update(['is_active' => true, 'last_sync_at' => now()]);
        return response("OK")->header('Content-Type', 'text/plain');
    }

    public function attendancePush(Request $request){
        $sn = $request->input('SN');
        $device = BiometricDevice::where('serial_number', $sn)->first();
        if (!$device) return response('Unknown device', 403);
        
        Log::info('Attendance Push from device: ' . $sn, $request->all());
        $this->service->processAttendancePush($device, $request->all());

        return response('OK')->header('Content-Type', 'text/plain');
    }

    public function biometricDataPush(Request $request){
        $sn = $request->input('SN');
        $device = BiometricDevice::where('serial_number', $sn)->first();
        if (!$device) return response('Unknown device', 403);

        $this->service->processBiometricDataPush($device, $request->all());
        return response('OK')->header('Content-Type', 'text/plain');
    }

    public function syncDevice(BiometricDevice $device){
        try {
            $count = $this->service->pullLogsFromDevice($device);
            return back()->with('success', "Synced {$count} new attendance logs from device.");
        } catch (\Exception $e) {
            return back()->with('error', 'Sync failed: ' . $e->getMessage());
        }
    }

    public function syncToAttendance(){
        try {
            $count = $this->service->syncLogsToAttendance();
            return back()->with('success', "{$count} logs synced to attendance table.");
        } catch (\Exception $e) {
            return back()->with('error', 'Sync failed: ' . $e->getMessage());
        }
    }

    public function registerEmployee(Request $request){
        $validated = $request->validate([
            'employee_id' => 'required|uuid|exists:employees,id',
            'device_id' => 'required|uuid|exists:biometric_devices,id',
            'device_user_id' => 'required|string|max:50',
        ]);

        $this->service->registerEmployeeToDevice(
            $validated['employee_id'],
            $validated['device_id'],
            $validated['device_user_id']
        );

        return back()->with('success', 'Employee registered to device successfully.');
    }
}