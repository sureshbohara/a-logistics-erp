<?php
namespace App\Services\Finance;
use App\Models\Finance\{BankTransaction, BankAccount};
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class BankTransactionService extends BaseService {

    protected array $searchable = ['transaction_number', 'cheque_number', 'narration'];

    protected array $filterable = ['bank_account_id', 'transaction_type', 'reconciliation_status'];

    protected array $relations  = ['bankAccount', 'reconciledBy'];

    protected string $defaultSort = 'transaction_date';

    protected function model(): string { return BankTransaction::class; }

    public function reconcile(BankTransaction $transaction): BankTransaction {
        $transaction->update(['reconciliation_status' => 'reconciled', 'reconciled_at' => now(), 'reconciled_by' => Auth::id()]);
        return $transaction->refresh();
    }


    public function getDropdownData(): array {
        return ['bankAccounts' => BankAccount::active()->select('id', 'account_name', 'account_number')->get()];
    }
    
}