<?php
namespace App\Http\Requests\HR;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LeaveTypeRequest extends FormRequest
{
    public function authorize(): bool { return true; }
    public function rules(): array
    {
        $id = $this->route('leave_type')?->id;
        $tenantId = auth()->user()->tenant_id;
        return [
            'leave_code' => ['required', 'string', 'max:20', Rule::unique('leave_types', 'leave_code')->ignore($id)->where('tenant_id', $tenantId)],
            'leave_name' => 'required|string|max:100',
            'annual_quota' => 'required|integer|min:0',
            'is_paid' => 'required|boolean',
            'requires_approval' => 'required|boolean',
            'is_carry_forward' => 'required|boolean',
            'max_carry_forward_days' => 'required|integer|min:0',
            'is_active' => 'required|boolean',
            'description' => 'nullable|string',
        ];
    }
}