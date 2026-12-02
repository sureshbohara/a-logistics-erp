<?php

namespace App\Http\Requests\Customs;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CustomsCaseRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('case')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'required|uuid|exists:branches,id',
            'case_number' => ['nullable', 'string', 'max:50',
                Rule::unique('customs_cases', 'case_number')->ignore($id)->where('tenant_id', $tenantId)],
            'job_id' => 'required|uuid|exists:jobs,id',
            'shipment_id' => 'nullable|uuid|exists:shipments,id',
            'customer_id' => 'required|uuid|exists:customers,id',
            'declaration_number' => 'nullable|string|max:100',
            'declaration_type' => 'required|in:import,export,transit,bonded',
            'customs_office' => 'nullable|string|max:200',
            'country_id' => 'required|uuid|exists:countries,id',
            'arrival_date' => 'nullable|date',
            'declaration_date' => 'nullable|date',
            'clearance_date' => 'nullable|date',
            'status' => 'required|in:draft,documents_pending,documents_verified,declaration_submitted,duty_assessed,duty_paid,inspection_required,inspection_completed,cleared,released,held,cancelled',
            'assigned_employee_id' => 'nullable|uuid|exists:employees,id',
            'remarks' => 'nullable|string',
        ];
    }
}