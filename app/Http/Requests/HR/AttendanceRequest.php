<?php

namespace App\Http\Requests\HR;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AttendanceRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'check_in_at'  => $this->filled('check_in_at') ? $this->input('check_in_at') : null,
            'check_out_at' => $this->filled('check_out_at') ? $this->input('check_out_at') : null,
        ]);
    }

    public function rules(): array
    {
        $routeParam = $this->route('attendance');
        $id = is_object($routeParam) ? $routeParam->id : $routeParam;
        $tenantId = auth()->user()->tenant_id;

        return [
            'employee_id' => 'required|uuid|exists:employees,id',
            'attendance_date' => [
                'required', 'date',
                Rule::unique('attendances', 'attendance_date')
                    ->where('employee_id', $this->employee_id)
                    ->where('tenant_id', $tenantId)
                    ->ignore($id),
            ],
            'check_in_at'  => 'nullable|date',
            'check_out_at' => [
                'nullable',
                'date',
                $this->filled('check_in_at') ? 'after_or_equal:check_in_at' : 'nullable',
            ],
            'worked_hours'   => 'nullable|numeric|min:0',
            'overtime_hours' => 'nullable|numeric|min:0',
            'status'         => 'required|in:present,absent,leave,holiday,half_day,late,remote',
            'remarks'        => 'nullable|string',
        ];
    }

    public function messages(): array
    {
        return [
            'attendance_date.unique'      => 'Attendance for this employee on this date already exists.',
            'check_out_at.after_or_equal' => 'Check-out time must be after check-in time.',
        ];
    }
}