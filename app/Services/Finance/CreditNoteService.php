<?php

namespace App\Services\Finance;

use App\Models\Finance\CreditNote;
use App\Models\Finance\Invoice;
use App\Models\CRM\Customer;
use App\Models\Organization\{Branch, Currency};
use App\Services\BaseService;
use Illuminate\Support\Facades\DB;

class CreditNoteService extends BaseService {

    protected array $searchable = ['credit_note_number', 'reason'];
    protected array $filterable = ['status', 'customer_id'];
    protected array $relations  = ['customer', 'invoice', 'branch', 'currency'];
    protected string $defaultSort = 'credit_note_date';

    protected function model(): string { return CreditNote::class; }

    public function create(array $data): \Illuminate\Database\Eloquent\Model {
        $data['credit_note_number'] = $data['credit_note_number'] ?? (new CreditNote())->generateNumber('credit_note_number');
        $data['applied_amount'] = 0;
        $data['balance_amount'] = $data['total_amount'] ?? 0;
        
        return parent::create($data);
    }

    public function apply(CreditNote $creditNote): CreditNote {
        if ($creditNote->balance_amount <= 0) {
            return $creditNote;
        }
        DB::transaction(function () use ($creditNote) {
            $creditNote->update([
                'status' => 'applied',
                'applied_amount' => $creditNote->total_amount, 
                'balance_amount' => 0,
            ]);
            if ($creditNote->invoice_id) {
                $invoice = Invoice::find($creditNote->invoice_id);
                if ($invoice) {
                    $invoice->balance_amount = max(0, $invoice->balance_amount - $creditNote->balance_amount);
                    if ($invoice->balance_amount <= 0) {
                        $invoice->status = 'paid';
                    } else {
                        $invoice->status = 'partial';
                    }
                    $invoice->save();
                }
            }
        });

        return $creditNote->refresh();
    }

    public function getDropdownData(): array {
        return [
            'customers' => Customer::active()->select('id', 'customer_code', 'company_name')->get(),
            'branches' => Branch::active()->select('id', 'branch_name')->get(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}