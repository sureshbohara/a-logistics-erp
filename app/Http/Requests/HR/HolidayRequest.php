<?php
namespace App\Http\Requests\HR;
use Illuminate\Foundation\Http\FormRequest;

class HolidayRequest extends FormRequest
{
    public function authorize(): bool { return true; }
    public function rules(): array
    {
        return [
            'holiday_name' => 'required|string|max:100',
            'holiday_date' => 'required|date',
            'holiday_type' => 'required|in:public,festival,company,weekly',
            'is_paid' => 'required|boolean',
            'is_recurring' => 'required|boolean',
            'description' => 'nullable|string',
        ];
    }
}