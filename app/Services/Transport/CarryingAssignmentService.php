<?php

namespace App\Services\Transport;

use App\Models\Transport\CarryingAssignment;
use App\Models\Organization\Employee;
use App\Services\BaseService;
use App\Services\Transport\Concerns\CreatesTransportJournalEntry;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\{Auth, DB};
use Illuminate\Validation\ValidationException;

class CarryingAssignmentService extends BaseService
{
    use CreatesTransportJournalEntry;

    protected array $filterable = ['carrying_operation_id', 'status', 'employee_id'];
    protected array $relations  = ['carryingOperation', 'employee', 'assignedBy'];

    protected function model(): string
    {
        return CarryingAssignment::class;
    }

 
    public function create(array $data): Model
    {
        return DB::transaction(function () use ($data) {
            $data['assigned_by'] = Auth::id();

            $this->calculateTotalAmount($data);
            $this->syncCompletedAt($data);

   
            $assignment = parent::create($data);

            if ($this->shouldAccrue($assignment)) {
                $this->postLaborAccrualJournal($assignment);
            }

            return $assignment->load($this->relations);
        });
    }

  
    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $wasCompleted = !empty($model->completed_at);

            $this->calculateTotalAmount($data);
            $this->syncCompletedAt($data, $model);

    
            $model = parent::update($model, $data);

            $isCompleted = !empty($model->completed_at);

        
            if ($wasCompleted) {
                $this->reverseTransportJournalEntry($model, 'labor_accrual');
            }

       
            if ($isCompleted && $this->shouldAccrue($model)) {
                $this->postLaborAccrualJournal($model);
            }

            return $model->load($this->relations);
        });
    }

    public function delete(Model $model): bool
    {
        return DB::transaction(function () use ($model) {
            $this->reverseTransportJournalEntry($model, 'labor_accrual');
            return parent::delete($model);
        });
    }


    protected function calculateTotalAmount(array &$data): void
    {
        if (empty($data['total_amount'])
            && !empty($data['hours_worked'])
            && !empty($data['rate_per_hour'])) {
            $data['total_amount'] = (float) $data['hours_worked'] * (float) $data['rate_per_hour'];
        }
    }

  
    protected function syncCompletedAt(array &$data, ?CarryingAssignment $existing = null): void
    {
        $newStatus = $data['status'] ?? $existing?->status;


        if ($newStatus === 'completed' && empty($data['completed_at'])) {
            $data['completed_at'] = now();
        }

   
        if ($newStatus !== 'completed' && $existing?->status === 'completed') {
            $data['completed_at'] = null;
        }
    }

   
    protected function shouldAccrue(CarryingAssignment $assignment): bool
    {
        return !empty($assignment->completed_at)
            && (float) $assignment->total_amount > 0;
    }

    protected function postLaborAccrualJournal(CarryingAssignment $assignment): void
    {
        $assignment->loadMissing('employee', 'carryingOperation');

        $amount = (float) $assignment->total_amount;

        $currencyId = $this->resolveCurrencyId($assignment);

        if (!$currencyId) {
            throw ValidationException::withMessages([
                'currency_id' => 'Base currency not configured. Please configure tenant base currency.',
            ]);
        }

        $this->createTransportJournalEntry(
            reference: $assignment,
            entryType: 'labor_accrual',
            linesConfig: [
                [
                    'account_key' => 'labor_expense',
                    'debit'       => $amount,
                    'credit'      => 0,
                    'description' => "Labor — {$assignment->assignment_role} ({$assignment->hours_worked}h × {$assignment->rate_per_hour})",
                ],
                [
                    'account_key' => 'wages_payable',
                    'debit'       => 0,
                    'credit'      => $amount,
                    'description' => 'Wages payable — ' . ($assignment->employee?->first_name ?? ''),
                ],
            ],
            meta: [
                'entry_date'  => optional($assignment->completed_at)->toDateString() ?? now()->toDateString(),
                'currency_id' => $currencyId,
                'description' => "Labor accrual: {$assignment->assignment_role} — Operation #{$assignment->carrying_operation_id}",
            ]
        );
    }

  
    protected function resolveCurrencyId(CarryingAssignment $assignment): ?string
    {

        if (!empty($assignment->currency_id)) {
            return $assignment->currency_id;
        }

 
        if (!empty($assignment->carryingOperation?->currency_id)) {
            return $assignment->carryingOperation->currency_id;
        }

 
        $tenantBase = Auth::user()?->tenant?->base_currency_id;
        if (!empty($tenantBase)) {
            return $tenantBase;
        }

 
        return \App\Models\Organization\Currency::where('is_active', true)->value('id');
    }

    public function getDropdownData(): array
    {
        return [
            'employees' => Employee::active()->select('id', 'first_name', 'last_name')->get(),
        ];
    }
}