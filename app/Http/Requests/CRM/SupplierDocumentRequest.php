<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;

class SupplierDocumentRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'document_type'   => 'required|string|max:100',
            'document_number' => 'nullable|string|max:100',
            'file_key'        => 'required|string',
            'expiry_date'     => 'nullable|date',
        ];
    }
}