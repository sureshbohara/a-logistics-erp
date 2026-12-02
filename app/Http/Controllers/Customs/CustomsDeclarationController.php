<?php

namespace App\Http\Controllers\Customs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customs\CustomsDeclarationRequest;
use App\Models\Customs\{CustomsCase, CustomsDeclaration};
use App\Services\Customs\CustomsDeclarationService;
use Illuminate\Support\Facades\Auth;

class CustomsDeclarationController extends Controller
{
    public function __construct(protected CustomsDeclarationService $service) {}

    public function store(CustomsDeclarationRequest $request, CustomsCase $case){
        $data = $request->validated();
        $data['customs_case_id'] = $case->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['submitted_by'] = Auth::id();
        $data['submitted_at'] = now();
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
        $data['base_declared_value'] = ($data['declared_value'] ?? 0) * ($data['exchange_rate'] ?? 1);
        $this->service->create($data);
        return back()->with('success', 'Declaration submitted successfully.');
    }

    public function update(CustomsDeclarationRequest $request, CustomsCase $case, CustomsDeclaration $declaration){
        abort_if($declaration->customs_case_id !== $case->id, 403, 'Unauthorized action.');
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        $data['base_declared_value'] = ($data['declared_value'] ?? 0) * ($data['exchange_rate'] ?? 1);
        
        $this->service->update($declaration, $data);
        return back()->with('success', 'Declaration updated successfully.');
    }

    public function destroy(CustomsCase $case, CustomsDeclaration $declaration){
        abort_if($declaration->customs_case_id !== $case->id, 403, 'Unauthorized action.');
        $this->service->delete($declaration);
        return back()->with('success', 'Declaration deleted successfully.');
    }
    
}