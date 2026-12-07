<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class JournalEntryRequest extends FormRequest 
{
    public function authorize(): bool { 
        return true; 
    }

    public function rules(): array 
    {
        $id = $this->route('journal_entry')?->id;
        $tenantId = auth()->user()->tenant_id;
        
        return [
            'branch_id' => 'required|uuid|exists:branches,id',
            'entry_number' => [
                'nullable', 
                'string', 
                'max:50', 
                Rule::unique('journal_entries', 'entry_number')->ignore($id)->where('tenant_id', $tenantId)
            ],
            'accounting_period_id' => 'nullable|uuid|exists:accounting_periods,id',
            'entry_date' => 'required|date',
            'currency_id' => 'required|uuid|exists:currencies,id',
            'exchange_rate' => 'nullable|numeric|min:0',
            'description' => 'required|string',
            'entry_type' => 'required|string',
            'status' => 'required|in:draft,posted,reversed,cancelled',
            'lines' => 'required|array|min:2',
            'lines.*.account_id' => 'required|uuid|exists:chart_of_accounts,id',
            'lines.*.description' => 'nullable|string',
            'lines.*.debit' => 'required|numeric|min:0',
            'lines.*.credit' => 'required|numeric|min:0',
        ];
    }
}