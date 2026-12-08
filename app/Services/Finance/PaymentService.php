<?php

namespace App\Services\Finance;

use App\Models\Finance\{Payment, Invoice, Bill};
use App\Models\CRM\{Customer, Supplier};
use App\Models\Organization\{Branch, Currency};
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB};
use Illuminate\Validation\ValidationException;
use App\Models\Master\NumberSequence;
class PaymentService extends BaseService
{
    protected array $searchable = ['payment_number', 'reference_number', 'cheque_number'];
    protected array $filterable = ['status', 'payment_direction', 'customer_id', 'supplier_id', 'branch_id'];
    protected array $relations = ['customer', 'supplier', 'branch', 'currency', 'allocations.document'];
    protected string $defaultSort = 'payment_date';

    public function __construct(
        protected PaymentAllocationService $allocationService,
        protected PaymentJournalService $journalService
    ) {}

    protected function model(): string 
    { 
        return Payment::class; 
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $allocations = $data['allocations'] ?? [];
            unset($data['allocations']);

            
             if (empty($data['payment_number'])) {
                $data['payment_number'] = NumberSequence::generate(
                    Auth::user()->tenant_id,
                    'payment'
                );
            }
    
            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();
            $data['status'] = $data['status'] ?? 'draft';

            $amount = (float) ($data['amount'] ?? 0);
            $exchangeRate = (float) ($data['exchange_rate'] ?? 1);
            $data['base_amount'] = $amount * $exchangeRate;
            $data['allocated_amount'] = 0;
            $data['unallocated_amount'] = $amount;

            $payment = parent::create($data);

            if (!empty($allocations)) {
                $this->allocationService->processAllocations($payment, $allocations);
            }

            return $payment->load(['allocations.document', 'customer', 'supplier', 'currency']);
        });
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($model, $data) {
            $hasAllocations = array_key_exists('allocations', $data);
            $allocations = $data['allocations'] ?? [];
            unset($data['allocations']);
            $data['updated_by'] = Auth::id();

            if (isset($data['amount']) || isset($data['exchange_rate'])) {
                $amount = (float) ($data['amount'] ?? $model->amount);
                $exchangeRate = (float) ($data['exchange_rate'] ?? $model->exchange_rate);
                $data['base_amount'] = $amount * $exchangeRate;
            }

            $model->update($data);

            if ($hasAllocations) {
                $model->allocations()->delete();
                if (!empty($allocations)) {
                    $this->allocationService->processAllocations($model, $allocations);
                }
            }

            return $model->load(['allocations.document', 'customer', 'supplier', 'currency']);
        });
    }

    public function confirm(Payment $payment): Payment
    {
        if ($payment->status !== 'draft') {
            throw ValidationException::withMessages(['status' => 'Only draft payments can be confirmed.']);
        }

        return DB::transaction(function () use ($payment) {
            $payment->update(['status' => 'confirmed']);
    
            if (!$payment->journal_entry_id) {
                $this->journalService->createForPayment($payment);
            }
            
            return $payment->refresh();
        });
    }

    public function reconcile(Payment $payment): Payment
    {
        if ($payment->status !== 'confirmed') {
            throw ValidationException::withMessages(['status' => 'Only confirmed payments can be reconciled.']);
        }
        
        return DB::transaction(function () use ($payment) {
            $payment->update(['status' => 'reconciled']);
            return $payment->refresh();
        });
    }

    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;
        return [
            'customers' => Customer::active()->where('tenant_id', $tenantId)->select('id', 'customer_code', 'company_name')->get()->map(fn ($c) => ['value' => (string) $c->id, 'label' => $c->company_name ?? $c->customer_code])->values(),
            'suppliers' => Supplier::active()->where('tenant_id', $tenantId)->select('id', 'supplier_code', 'company_name')->get()->map(fn ($s) => ['value' => (string) $s->id, 'label' => $s->company_name ?? $s->supplier_code])->values(),
            'branches' => Branch::active()->select('id', 'branch_name')->get()->map(fn ($b) => ['value' => (string) $b->id, 'label' => $b->branch_name])->values(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get()->map(fn ($c) => ['value' => (string) $c->id, 'label' => "{$c->code} - {$c->name}"])->values(),
            'invoices' => Invoice::where('tenant_id', $tenantId)->whereIn('status', ['sent', 'partial', 'overdue'])->select('id', 'invoice_number', 'customer_id', 'total_amount', 'balance_amount', 'status')->orderBy('invoice_date', 'desc')->get()->map(fn ($i) => ['id' => (string) $i->id, 'invoice_number' => $i->invoice_number, 'customer_id' => (string) $i->customer_id, 'total_amount' => (float) $i->total_amount, 'balance_amount' => (float) $i->balance_amount, 'status' => $i->status])->values(),
            'bills' => Bill::where('tenant_id', $tenantId)->whereIn('status', ['received', 'partial', 'overdue'])->select('id', 'bill_number', 'supplier_id', 'total_amount', 'balance_amount', 'status')->orderBy('bill_date', 'desc')->get()->map(fn ($b) => ['id' => (string) $b->id, 'bill_number' => $b->bill_number, 'supplier_id' => (string) $b->supplier_id, 'total_amount' => (float) $b->total_amount, 'balance_amount' => (float) $b->balance_amount, 'status' => $b->status])->values(),
        ];
    }
}