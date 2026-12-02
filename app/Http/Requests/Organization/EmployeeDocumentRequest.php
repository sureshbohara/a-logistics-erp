<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;

class EmployeeDocumentRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'employee_id'     => 'required|uuid|exists:employees,id',
            'document_type'   => 'required|string|max:100',
            'document_number' => 'nullable|string|max:100',
            
            'file'            => $this->isMethod('post') 
                ? 'required|file|mimes:pdf,jpg,jpeg,png,doc,docx|max:5120' 
                : 'nullable|file|mimes:pdf,jpg,jpeg,png,doc,docx|max:5120',
            
            'expiry_date'     => 'nullable|date',
        ];
    }
}