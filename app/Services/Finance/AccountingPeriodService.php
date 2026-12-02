<?php
namespace App\Services\Finance;
use App\Models\Finance\AccountingPeriod;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;

class AccountingPeriodService extends BaseService {

    protected array $filterable = ['status'];

    protected function model(): string { return AccountingPeriod::class; }


    public function close(AccountingPeriod $period): AccountingPeriod {
        $period->update(['status' => 'closed', 'closed_by' => Auth::id(), 'closed_at' => now()]);
        return $period->refresh();
    }
    
}