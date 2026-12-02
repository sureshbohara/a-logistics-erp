<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\TenantRequest;
use App\Models\Auth\Tenant;
use App\Services\Auth\TenantService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TenantController extends Controller
{
    public function __construct(protected TenantService $service) {}

    public function index(){
        return Inertia::render('Auth/Tenants/Index', [
            'tenants' => $this->service->getAll(request()->all()),
        ]);
    }

    public function create(){
        return Inertia::render('Auth/Tenants/Form', [
            'tenant' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(TenantRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('tenants.index')->with('success', 'Tenant created successfully.');
    }

    public function edit(Tenant $tenant){
        return Inertia::render('Auth/Tenants/Form', [
            'tenant' => $tenant,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(TenantRequest $request, Tenant $tenant){
        $this->service->update($tenant, $request->validated());
        return redirect()->route('tenants.index')->with('success', 'Tenant updated successfully.');
    }

    public function destroy(Tenant $tenant){
        $this->service->delete($tenant);
        return redirect()->route('tenants.index')->with('success', 'Tenant deleted successfully.');
    }

    public function updateStatus(Request $request, Tenant $tenant){
        $request->validate(['status' => 'required|in:active,inactive,suspended']);
        $this->service->update($tenant, ['status' => $request->status]);
        return back()->with('success', 'Tenant status updated successfully.');
    }
}