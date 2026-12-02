<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SalaryComponentRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {

     
        $routeParam = $this->route('salary_component');
        $id = is_object($routeParam) ? $routeParam->id : $routeParam;
        $tenantId = auth()->user()->tenant_id;

        return [
            'component_code' => [
                'required', 'string', 'max:50', 
                Rule::unique('salary_components', 'component_code')->ignore($id)->where('tenant_id', $tenantId)
            ],
            'component_name' => 'required|string|max:100',
            'component_type' => 'required|in:earning,deduction,employer_contribution',
            'calculation_type' => 'required|in:fixed,percentage_of_basic,percentage_of_gross,formula',
            'default_value' => 'required|numeric|min:0',
            'is_taxable' => 'required|boolean',
            'is_statutory' => 'required|boolean',
            'is_active' => 'required|boolean',
            'description' => 'nullable|string',
        ];
    }
}