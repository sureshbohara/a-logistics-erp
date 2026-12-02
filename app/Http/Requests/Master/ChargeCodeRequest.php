<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ChargeCodeRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('charge_code')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'department_id' => 'nullable|uuid|exists:departments,id',
            'charge_code' => ['required', 'string', 'max:50',
                Rule::unique('charge_codes', 'charge_code')->ignore($id)->where('tenant_id', $tenantId)],
            'charge_name' => 'required|string|max:255',
            'charge_type' => 'required|in:revenue,cost,both',
            'service_type' => 'nullable|string|max:100',
            'unit' => 'required|string|max:30',
            'default_price' => 'nullable|numeric|min:0',
            'currency_id' => 'nullable|uuid|exists:currencies,id',
            'tax_id' => 'nullable|uuid|exists:tax_rates,id',
            'revenue_account_id' => 'nullable|uuid|exists:chart_of_accounts,id',
            'cost_account_id' => 'nullable|uuid|exists:chart_of_accounts,id',
            'is_active' => 'boolean',
        ];
    }
}