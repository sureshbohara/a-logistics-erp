<?php
namespace App\Services\Finance;
use App\Models\Finance\DebitNote;
use App\Models\CRM\Supplier;
use App\Models\Organization\{Branch, Currency};
use App\Services\BaseService;

class DebitNoteService extends BaseService {

    protected array $searchable = ['debit_note_number', 'reason'];

    protected array $filterable = ['status', 'supplier_id'];

    protected array $relations  = ['supplier', 'bill', 'branch', 'currency'];

    protected string $defaultSort = 'debit_note_date';

    protected function model(): string { return DebitNote::class; }


    public function create(array $data): \Illuminate\Database\Eloquent\Model {
        $data['debit_note_number'] = $data['debit_note_number'] ?? (new DebitNote())->generateNumber('debit_note_number');
        return parent::create($data);
    }


    public function apply(DebitNote $debitNote): DebitNote {
        $debitNote->update(['status' => 'applied']);
        return $debitNote->refresh();
    }


    public function getDropdownData(): array {
        return [
            'suppliers' => Supplier::active()->select('id', 'supplier_code', 'company_name')->get(),
            'branches' => Branch::active()->select('id', 'branch_name')->get(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
    
}