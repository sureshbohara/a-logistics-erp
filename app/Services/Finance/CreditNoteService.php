<?php
namespace App\Services\Finance;
use App\Models\Finance\CreditNote;
use App\Models\CRM\Customer;
use App\Models\Organization\{Branch, Currency};
use App\Services\BaseService;

class CreditNoteService extends BaseService {

    protected array $searchable = ['credit_note_number', 'reason'];

    protected array $filterable = ['status', 'customer_id'];

    protected array $relations  = ['customer', 'invoice', 'branch', 'currency'];

    protected string $defaultSort = 'credit_note_date';

    protected function model(): string { return CreditNote::class; }


    public function create(array $data): \Illuminate\Database\Eloquent\Model {
        $data['credit_note_number'] = $data['credit_note_number'] ?? (new CreditNote())->generateNumber('credit_note_number');
        return parent::create($data);
    }

    public function apply(CreditNote $creditNote): CreditNote {
        $creditNote->update(['status' => 'applied']);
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