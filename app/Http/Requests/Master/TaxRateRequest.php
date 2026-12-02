<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TaxRateRequest extends FormRequest
{
    public function authorize(): bool 
    { 
        return true; 
    }

    public function rules(): array
    {
        $id = $this->route('taxRate')?->id;
        $tenantId = auth()->user()->tenant_id;

        return [
            'tax_name' => 'required|string|max:100',
            'tax_code' => [
                'required', 
                'string', 
                'max:50', 
                Rule::unique('tax_rates', 'tax_code')->ignore($id)->where('tenant_id', $tenantId)
            ],
            'tax_type' => 'required|in:vat,pan,excise,tds,service_tax,other',
            'rate' => 'required|numeric|min:0|max:100',
            'is_compound' => 'required|boolean',
            'effective_from' => 'required|date',
            'effective_to' => 'nullable|date|after_or_equal:effective_from',
            'is_active' => 'required|boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'tax_code.unique' => 'यो Tax Code पहिले नै प्रयोग भइसकेको छ।',
            'effective_to.after_or_equal' => 'Effective To date, Effective From date भन्दा पछि हुनुपर्छ।',
        ];
    }
}