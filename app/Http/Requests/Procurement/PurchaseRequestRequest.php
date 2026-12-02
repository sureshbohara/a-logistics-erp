<?php

namespace App\Http\Requests\Procurement;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PurchaseRequestRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('purchase_request')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'required|uuid|exists:branches,id',
            'request_number' => ['nullable', 'string', 'max:50',
                Rule::unique('purchase_requests', 'request_number')->ignore($id)->where('tenant_id', $tenantId)],
            'job_id' => 'nullable|uuid|exists:jobs,id',
            'department_id' => 'required|uuid|exists:departments,id',
            'request_date' => 'required|date',
            'required_date' => 'nullable|date|after_or_equal:request_date',
            'priority' => 'required|in:low,medium,high,urgent',
            'purpose' => 'nullable|string',
            'estimated_amount' => 'nullable|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'status' => 'required|in:draft,pending,approved,rejected,converted,cancelled',
            'remarks' => 'nullable|string',
            
       
            'items' => 'nullable|array',
            'items.*.item_name' => 'required|string|max:255',
            'items.*.description' => 'nullable|string', 
            'items.*.quantity' => 'required|numeric|min:0',
            'items.*.unit' => 'required|string|max:30',
            'items.*.estimated_unit_price' => 'nullable|numeric|min:0',
        ];
    }
}