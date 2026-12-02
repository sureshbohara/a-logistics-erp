<?php

namespace App\Http\Controllers\Customs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customs\CustomsCaseRequest;
use App\Models\Customs\CustomsCase;
use App\Services\Customs\CustomsCaseService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CustomsCaseController extends Controller
{
    public function __construct(protected CustomsCaseService $service) {}

    public function index(Request $request){
        return inertia('Customs/Index', [
            'cases'   => $this->service->getAll($request->all()),
            'filters' => $request->only('search', 'status', 'declaration_type'),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return inertia('Customs/Form', [
            'customsCase' => null,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(CustomsCaseRequest $request){
        $data = $request->validated();
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
        
        $this->service->create($data);
        return redirect()->route('customs.cases.index')->with('success', 'Customs case created successfully.');
    }

    public function show(CustomsCase $case){
        return inertia('Customs/Show', [
            'case' => $case->load([
                'customer', 'job', 'branch', 'country', 'assignedEmployee',
                'items.currency', 'items.hsCodeRef', 'items.countryOfOrigin',
                'customsDocuments.verifiedBy',
                'declarations.currency', 'declarations.submittedBy', 'declarations.approvedBy',
                'dutyTaxes.currency', 'dutyTaxes.customsItem',
                'payments.currency',
                'release.releasedBy',
            ]),
            'currencies' => \App\Models\Organization\Currency::active()->select('id', 'code', 'name')->get(),
            'hsCodes' => \App\Models\Master\HsCode::active()->select('id', 'hs_code', 'description')->get(),
            'countries' => \App\Models\Organization\Country::active()->select('id', 'country_name')->get(),
        ]);
    }

    public function edit(CustomsCase $case){
        return inertia('Customs/Form', [
            'customsCase' => $case,
            ...$this->service->getDropdownData(),
        ]);
    }

    public function update(CustomsCaseRequest $request, CustomsCase $case){
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        
        $this->service->update($case, $data);
        return redirect()->route('customs.cases.index')->with('success', 'Customs case updated successfully.');
    }

    public function destroy(CustomsCase $case){
        $this->service->delete($case);
        return back()->with('success', 'Customs case deleted successfully.');
    }

    public function updateStatus(Request $request, CustomsCase $case){
        $request->validate([
            'status' => 'required|in:draft,documents_pending,documents_verified,declaration_submitted,duty_assessed,duty_paid,inspection_required,inspection_completed,cleared,released,held,cancelled',
        ]);
        
        $this->service->update($case, [
            'status' => $request->status,
            'updated_by' => Auth::id(),
        ]);
        
        return back()->with('success', 'Status updated successfully.');
    }
    
}