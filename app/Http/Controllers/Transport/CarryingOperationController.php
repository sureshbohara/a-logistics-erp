<?php

namespace App\Http\Controllers\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\CarryingOperationRequest;
use App\Models\Transport\CarryingOperation;
use App\Services\Transport\CarryingOperationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CarryingOperationController extends Controller
{
    public function __construct(protected CarryingOperationService $service) {}


    public function index(Request $request){
        return inertia('Transport/Carrying/Index', [
            'operations' => $this->service->getAll($request->all()),
            'filters'    => $request->only('search', 'status', 'operation_type'),
            ...$this->service->getDropdownData(),
        ]);
    }


    public function create(){
        return inertia('Transport/Carrying/Form', [
            'carryingOperation' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(CarryingOperationRequest $request){
        $data = $request->validated();
        $data['package_count'] = $data['package_count'] === '' ? null : $data['package_count'];
        $data['total_weight'] = $data['total_weight'] === '' ? null : $data['total_weight'];
        $data['total_volume_cbm'] = $data['total_volume_cbm'] === '' ? null : $data['total_volume_cbm'];
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
        $this->service->create($data);
        return redirect()->route('transport.carrying.index')->with('success', 'Operation created successfully.');
    }


    public function show(CarryingOperation $carrying){
        return inertia('Transport/Carrying/Show', [
            'carryingOperation' => $carrying->load([
                'branch', 'job', 'shipment', 'team', 'vehicle',
                'assignments.employee',
                'expenses.currency'
            ]),
            'employees'  => \App\Models\Organization\Employee::active()->select('id', 'first_name', 'last_name')->get()
                ->map(fn($e) => ['value' => (string)$e->id, 'label' => "{$e->first_name} {$e->last_name}"])->values(),
            'currencies' => \App\Models\Organization\Currency::active()->select('id', 'code', 'name')->get(),
        ]);
    }

    public function edit(CarryingOperation $carrying){
        return inertia('Transport/Carrying/Form', [
            'carryingOperation' => $carrying,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(CarryingOperationRequest $request, CarryingOperation $carrying){
        $data = $request->validated();
        $data['package_count'] = $data['package_count'] === '' ? null : $data['package_count'];
        $data['total_weight'] = $data['total_weight'] === '' ? null : $data['total_weight'];
        $data['total_volume_cbm'] = $data['total_volume_cbm'] === '' ? null : $data['total_volume_cbm'];
        $data['updated_by'] = Auth::id();
        $this->service->update($carrying, $data);
        return redirect()->route('transport.carrying.index')->with('success', 'Operation updated successfully.');
    }

    public function destroy(CarryingOperation $carrying){
        $this->service->delete($carrying);
        return back()->with('success', 'Operation deleted successfully.');
    }

    public function updateStatus(Request $request, CarryingOperation $carrying){
        $request->validate(['status' => 'required|in:scheduled,in_progress,completed,cancelled']);
        $this->service->update($carrying, [
            'status' => $request->status,
            'updated_by' => Auth::id(),
        ]);
        return back()->with('success', 'Status updated successfully.');
    }
}