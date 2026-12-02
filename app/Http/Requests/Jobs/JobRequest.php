<?php

namespace App\Http\Requests\Jobs;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class JobRequest extends FormRequest
{
    public function authorize(): bool 
    { 
        return true; 
    }

    public function rules(): array
    {
        $id = $this->route('job')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'branch_id' => 'required|uuid|exists:branches,id',
            'job_number' => [
                'nullable', 'string', 'max:50',
                Rule::unique('jobs', 'job_number')->ignore($id)->where('tenant_id', $tenantId)
            ],
            'customer_id' => 'required|uuid|exists:customers,id',
            'customer_quotation_id' => 'nullable|uuid|exists:customer_quotations,id',
            'service_type' => 'required|string|max:100',
            'job_title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'origin_country_id' => 'nullable|uuid|exists:countries,id',
            'destination_country_id' => 'nullable|uuid|exists:countries,id',
            'origin_address' => 'nullable|string',
            'destination_address' => 'nullable|string',
            'shipment_mode' => 'nullable|string|max:50',
            'priority' => 'required|in:low,medium,high,urgent',
            'assigned_employee_id' => 'nullable|uuid|exists:employees,id',
            'sales_person_id' => 'nullable|uuid|exists:employees,id',
            'estimated_revenue' => 'nullable|numeric|min:0',
            'estimated_cost' => 'nullable|numeric|min:0',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'job_date' => 'required|date',
            'expected_completion_date' => 'nullable|date|after_or_equal:job_date',
            'actual_completion_date' => 'nullable|date|after_or_equal:job_date',
            'status' => 'required|in:draft,open,in_progress,pending_approval,completed,closed,cancelled',
            'remarks' => 'nullable|string',
        ];
    }
}