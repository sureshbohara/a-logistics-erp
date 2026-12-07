<?php

namespace App\Services\HR;
use App\Models\HR\EmployeeReimbursement;
use App\Models\Organization\Employee;
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\{Auth, DB};

class EmployeeReimbursementService extends BaseService
{
    protected array $filterable = ['status', 'reimbursement_type', 'employee_id', 'search'];
    protected array $relations  = ['employee', 'currency', 'approvedBy'];

    protected function model(): string
    {
        return EmployeeReimbursement::class;
    }

    public function create(array $data): Model
    {
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['reimbursement_number'] = $data['reimbursement_number'] 
            ?? $this->generateUniqueReimbursementNumber($data['tenant_id']);
            
        $data['base_amount'] = ($data['amount'] ?? 0) * ($data['exchange_rate'] ?? 1);
        $data['status'] = 'pending';

        return parent::create($data);
    }

    protected function generateUniqueReimbursementNumber(string $tenantId): string
    {
        $year = date('Y');
        $prefix = 'REIM-' . $year . '-';
        
        $lastReimbursement = EmployeeReimbursement::where('tenant_id', $tenantId)
            ->where('reimbursement_number', 'like', $prefix . '%')
            ->withTrashed() 
            ->orderBy('reimbursement_number', 'desc')
            ->first();

        if ($lastReimbursement) {
            $lastNumber = (int) substr($lastReimbursement->reimbursement_number, -5);
            $newNumber = str_pad($lastNumber + 1, 5, '0', STR_PAD_LEFT);
        } else {
            $newNumber = '00001';
        }

        return $prefix . $newNumber;
    }

    public function approve(EmployeeReimbursement $reimbursement): EmployeeReimbursement
    {
        $reimbursement->update([
            'status'      => 'approved',
            'approved_by' => Auth::id(),
            'approved_at' => now(),
        ]);

        return $reimbursement->refresh();
    }

    public function reject(EmployeeReimbursement $reimbursement): EmployeeReimbursement
    {
        $reimbursement->update(['status' => 'rejected']);
        return $reimbursement->refresh();
    }

    public function getDropdownData(): array
    {
        return [
            'employees' => Employee::active()
                ->select('id', 'first_name', 'last_name', 'employee_code')
                ->get()
                ->map(fn($e) => [
                    'value' => (string) $e->id,
                    'label' => "{$e->first_name} {$e->last_name}",
                ])
                ->values(),

            'currencies' => \App\Models\Organization\Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn($c) => [
                    'value' => (string) $c->id,
                    'label' => "{$c->code} - {$c->name}",
                ])
                ->values(),
        ];
    }
}