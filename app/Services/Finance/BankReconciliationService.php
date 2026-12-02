<?php
namespace App\Services\Finance;
use App\Models\Finance\{BankReconciliation, BankAccount};
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class BankReconciliationService extends BaseService {

    protected array $filterable = ['bank_account_id', 'status'];

    protected array $relations  = ['bankAccount', 'completedBy'];

    protected string $defaultSort = 'statement_date';

    protected function model(): string { return BankReconciliation::class; }


    public function complete(BankReconciliation $reconciliation): BankReconciliation {
        $reconciliation->update(['status' => 'completed', 'completed_at' => now(), 'completed_by' => Auth::id()]);
        return $reconciliation->refresh();
    }


    public function getDropdownData(): array {
        return ['bankAccounts' => BankAccount::active()->select('id', 'account_name', 'account_number')->get()];
    }
    
}