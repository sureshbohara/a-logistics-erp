<?php

namespace App\Http\Controllers\Customs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customs\CustomsDutyTaxRequest;
use App\Models\Customs\{CustomsCase, CustomsDutyTax};
use App\Services\Customs\CustomsDutyTaxService;
use Illuminate\Support\Facades\Auth;

class CustomsDutyTaxController extends Controller
{
    public function __construct(protected CustomsDutyTaxService $service) {}

    public function store(CustomsDutyTaxRequest $request, CustomsCase $case){
        $data = $request->validated();
        $data['customs_case_id'] = $case->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
        $data['base_tax_amount'] = ($data['tax_amount'] ?? 0) * ($data['exchange_rate'] ?? 1);
        $this->service->create($data);
        return back()->with('success', 'Duty/tax added successfully.');
    }

    public function update(CustomsDutyTaxRequest $request, CustomsCase $case, CustomsDutyTax $dutyTax){
        abort_if($dutyTax->customs_case_id !== $case->id, 403, 'Unauthorized action.');
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        $data['base_tax_amount'] = ($data['tax_amount'] ?? 0) * ($data['exchange_rate'] ?? 1);
        $this->service->update($dutyTax, $data);
        return back()->with('success', 'Duty/tax updated successfully.');
    }

    public function destroy(CustomsCase $case, CustomsDutyTax $dutyTax){
        abort_if($dutyTax->customs_case_id !== $case->id, 403, 'Unauthorized action.');
        $this->service->delete($dutyTax);
        return back()->with('success', 'Duty/tax deleted successfully.');
    }
    
}