<?php

namespace App\Services\Finance;

use App\Models\Finance\Payment;
use App\Models\Finance\PaymentAllocation;
use App\Models\Finance\Invoice;
use App\Models\Finance\Bill;
use App\Models\CRM\Customer;
use App\Models\CRM\Supplier;
use App\Models\Organization\Branch;
use App\Models\Organization\Currency;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;


class PaymentService extends BaseService
{
   
    protected array $searchable = [
        'payment_number',
        'reference_number',
        'cheque_number',
    ];

  
    protected array $filterable = [
        'status',
        'payment_direction',
        'customer_id',
        'supplier_id',
        'branch_id',
    ];

    protected array $relations = [
        'customer',
        'supplier',
        'branch',
        'currency',
        'allocations',
    ];

   
    protected string $defaultSort = 'payment_date';

   
    protected function model(): string
    {
        return Payment::class;
    }

  
    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $allocations = $data['allocations'] ?? [];
            unset($data['allocations']);

            $data['payment_number'] = $data['payment_number']
                ?? (new Payment())->generateNumber('payment_number');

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
                $this->processAllocations($payment, $allocations);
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
                    $this->processAllocations($model, $allocations);
                }
            }

            return $model->load(['allocations.document', 'customer', 'supplier', 'currency']);
        });
    }


    public function confirm(Payment $payment): Payment
    {
        if ($payment->status !== 'draft') {
            throw ValidationException::withMessages([
                'status' => 'Only draft payments can be confirmed.',
            ]);
        }

        $payment->update([
            'status' => 'confirmed',
        ]);

        return $payment->refresh();
    }


    public function reconcile(Payment $payment): Payment
    {
        if ($payment->status !== 'confirmed') {
            throw ValidationException::withMessages([
                'status' => 'Only confirmed payments can be reconciled.',
            ]);
        }

        $payment->update([
            'status' => 'reconciled',
        ]);

        return $payment->refresh();
    }


    private function processAllocations(Payment $payment, array $allocations): void
    {
        $documentTypeMap = [
            'invoice' => \App\Models\Finance\Invoice::class,
            'bill'    => \App\Models\Finance\Bill::class,
        ];

        $totalAllocated = 0;

        foreach ($allocations as $allocation) {
            $amount = (float) ($allocation['amount'] ?? 0);

            if ($amount <= 0) {
                continue;
            }

            $docType = $allocation['document_type'];
            $fullClassName = $documentTypeMap[$docType] ?? $docType;
            $payment->allocations()->create([
                'tenant_id'     => Auth::user()->tenant_id,
                'document_type' => $fullClassName, 
                'document_id'   => $allocation['document_id'],
                'amount'        => $amount,
                'created_by'    => Auth::id(),
            ]);

            $totalAllocated += $amount;
            $this->updateDocumentBalance($docType, $allocation['document_id'], $amount);
        }
        $payment->update([
            'allocated_amount'   => $totalAllocated,
            'unallocated_amount' => max(0, $payment->amount - $totalAllocated),
        ]);
    }

   
    private function updateDocumentBalance(string $documentType, string $documentId, float $amount): void
    {
        if ($documentType === 'invoice') {
            $invoice = Invoice::find($documentId);

            if ($invoice) {
                $invoice->paid_amount = ($invoice->paid_amount ?? 0) + $amount;
                $invoice->balance_amount = max(0, $invoice->total_amount - $invoice->paid_amount);

                if ($invoice->balance_amount <= 0) {
                    $invoice->status = 'paid';
                } else {
                    $invoice->status = 'partial';
                }

                $invoice->save();
            }
        } elseif ($documentType === 'bill') {
            $bill = Bill::find($documentId);

            if ($bill) {
                $bill->paid_amount = ($bill->paid_amount ?? 0) + $amount;
                $bill->balance_amount = max(0, $bill->total_amount - $bill->paid_amount);

                if ($bill->balance_amount <= 0) {
                    $bill->status = 'paid';
                } else {
                    $bill->status = 'partial';
                }

                $bill->save();
            }
        }
    }

    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;

        return [
            'customers' => Customer::active()
                ->where('tenant_id', $tenantId)
                ->select('id', 'customer_code', 'company_name')
                ->get()
                ->map(function ($customer) {
                    return [
                        'value' => (string) $customer->id,
                        'label' => $customer->company_name ?? $customer->customer_code,
                    ];
                })
                ->values(),

            'suppliers' => Supplier::active()
                ->where('tenant_id', $tenantId)
                ->select('id', 'supplier_code', 'company_name')
                ->get()
                ->map(function ($supplier) {
                    return [
                        'value' => (string) $supplier->id,
                        'label' => $supplier->company_name ?? $supplier->supplier_code,
                    ];
                })
                ->values(),

            'branches' => Branch::active()
                ->select('id', 'branch_name')
                ->get()
                ->map(function ($branch) {
                    return [
                        'value' => (string) $branch->id,
                        'label' => $branch->branch_name,
                    ];
                })
                ->values(),

            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(function ($currency) {
                    return [
                        'value' => (string) $currency->id,
                        'label' => "{$currency->code} - {$currency->name}",
                    ];
                })
                ->values(),

            'invoices' => Invoice::where('tenant_id', $tenantId)
                ->whereIn('status', ['sent', 'partial', 'overdue'])
                ->select('id', 'invoice_number', 'customer_id', 'total_amount', 'balance_amount', 'status')
                ->orderBy('invoice_date', 'desc')
                ->get()
                ->map(function ($invoice) {
                    return [
                        'id'            => (string) $invoice->id,
                        'invoice_number' => $invoice->invoice_number,
                        'customer_id'   => (string) $invoice->customer_id,
                        'total_amount'  => (float) $invoice->total_amount,
                        'balance_amount' => (float) $invoice->balance_amount,
                        'status'        => $invoice->status,
                    ];
                })
                ->values(),

            'bills' => Bill::where('tenant_id', $tenantId)
                ->whereIn('status', ['received', 'partial', 'overdue'])
                ->select('id', 'bill_number', 'supplier_id', 'total_amount', 'balance_amount', 'status')
                ->orderBy('bill_date', 'desc')
                ->get()
                ->map(function ($bill) {
                    return [
                        'id'            => (string) $bill->id,
                        'bill_number'   => $bill->bill_number,
                        'supplier_id'   => (string) $bill->supplier_id,
                        'total_amount'  => (float) $bill->total_amount,
                        'balance_amount' => (float) $bill->balance_amount,
                        'status'        => $bill->status,
                    ];
                })
                ->values(),
        ];
    }
}