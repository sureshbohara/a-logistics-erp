<?php

namespace App\Http\Requests\Customs;

use Illuminate\Foundation\Http\FormRequest;

class CustomsDocumentRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('put') || $this->isMethod('patch');

        return [
            'document_type'       => 'required|string|max:100',
            'document_number'     => 'nullable|string|max:100',
            'file'                => ($isUpdate ? 'nullable' : 'required') . '|file|mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png|max:10240',
            'issue_date'          => 'nullable|date',
            'expiry_date'         => 'nullable|date|after_or_equal:issue_date',
            'verification_status' => 'required|in:pending,verified,rejected,expired',
            'remarks'             => 'nullable|string',
        ];
    }
}