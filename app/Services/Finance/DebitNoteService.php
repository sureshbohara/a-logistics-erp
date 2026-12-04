<?php

namespace App\Services\Finance;

use App\Models\Finance\Bill;
use App\Models\Finance\DebitNote;
use App\Models\CRM\Supplier;
use App\Models\Organization\Branch;
use App\Models\Organization\Currency;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;


class DebitNoteService extends BaseService
{
  
    protected array $searchable = [
        'debit_note_number',
        'reason',
    ];

  
    protected array $filterable = [
        'status',
        'supplier_id',
    ];

 
    protected array $relations = [
        'supplier',
        'bill',
        'branch',
        'currency',
    ];


    protected string $defaultSort = 'debit_note_date';

 
    protected function model(): string
    {
        return DebitNote::class;
    }


    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        $data['debit_note_number'] = $data['debit_note_number']
            ?? (new DebitNote())->generateNumber('debit_note_number');

        // नयाँ Debit Note को Applied 0 र Balance = Total हुन्छ
        $data['applied_amount'] = 0;
        $data['balance_amount'] = $data['total_amount'] ?? 0;

        return parent::create($data);
    }


    public function update($model, array $data): \Illuminate\Database\Eloquent\Model
    {
        if (isset($data['total_amount'])) {
            $currentApplied = $model->applied_amount ?? 0;
            $data['balance_amount'] = max(
                0,
                ($data['total_amount'] ?? 0) - $currentApplied
            );
        }

        return parent::update($model, $data);
    }

  
    public function apply(DebitNote $debitNote): DebitNote
    {

        if ($debitNote->balance_amount <= 0) {
            return $debitNote;
        }

        DB::transaction(function () use ($debitNote) {

            $debitNote->update([
                'status'         => 'applied',
                'applied_amount' => $debitNote->total_amount,
                'balance_amount' => 0,
            ]);


            if ($debitNote->bill_id) {
                $bill = Bill::find($debitNote->bill_id);

                if ($bill) {
                    $bill->balance_amount = max(
                        0,
                        $bill->balance_amount - $debitNote->total_amount
                    );

                    if ($bill->balance_amount <= 0) {
                        $bill->status = 'paid';
                    } else {
                        $bill->status = 'partial';
                    }

                    $bill->save();
                }
            }
        });

        return $debitNote->refresh();
    }

    public function getDropdownData(): array
    {
        return [
            'suppliers' => Supplier::active()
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
        ];
    }
}