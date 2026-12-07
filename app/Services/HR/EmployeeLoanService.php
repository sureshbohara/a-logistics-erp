<?php
namespace App\Services\HR;
use App\Models\HR\{EmployeeLoan, EmployeeLoanInstallment};
use App\Services\BaseService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\{Auth, DB};
use App\Services\HR\Concerns\CreatesHRJournalEntry;
class EmployeeLoanService extends BaseService
{


    use CreatesHRJournalEntry;
    protected array $filterable = [
        'status',
        'loan_type',
        'employee_id',
    ];

    protected array $relations = [
        'employee',
        'installments',
    ];

    protected function model(): string
    {
        return EmployeeLoan::class;
    }

  
    public function create(array $data): Model
    {
        return DB::transaction(function () use ($data) {

            $data['tenant_id'] = Auth::user()->tenant_id;

         
            $loanModel = new EmployeeLoan();
            $loanModel->tenant_id = $data['tenant_id'];

            $data['loan_number'] = $data['loan_number']
                ?? $loanModel->generateNumber('loan_number', 'LOAN');

        
            $principal = (float) $data['principal_amount'];
            $installments = (int) $data['installment_count'];

            if ($principal <= 0) {
                throw new \InvalidArgumentException(
                    'Principal amount must be greater than zero.'
                );
            }

            if ($installments <= 0) {
                throw new \InvalidArgumentException(
                    'Installment count must be greater than zero.'
                );
            }

            $data['installment_amount'] = round(
                $principal / $installments,
                2
            );

            $data['paid_amount'] = 0;
            $data['remaining_amount'] = $principal;
            $data['status'] = 'active';

       
            $loan = parent::create($data);

         
            $this->generateInstallments($loan);

            return $loan->load([
                'employee',
                'installments',
            ]);
        });
    }


    protected function generateInstallments(EmployeeLoan $loan): void
    {
        $start = Carbon::parse($loan->start_date);

        for ($i = 1; $i <= $loan->installment_count; $i++) {

            EmployeeLoanInstallment::create([
                'tenant_id'          => $loan->tenant_id,
                'employee_loan_id'   => $loan->id,
                'installment_number' => $i,
                'due_date'           => $start->copy()
                    ->addMonths($i - 1)
                    ->toDateString(),
                'amount'             => $loan->installment_amount,
                'paid_amount'        => 0,
                'status'             => 'pending',
            ]);
        }
    }

  
   
public function markInstallmentPaid(EmployeeLoanInstallment $installment): EmployeeLoanInstallment {
    return DB::transaction(function () use ($installment) {
        if ($installment->status === 'paid') {
            throw new \Exception(
                'This installment has already been paid.'
            );
        }

        $installment->loadMissing('loan');
        $loan = $installment->loan;
        $amount = (float) $installment->amount;
        // Resolve currency
        $currencyId = $loan->currency_id
            ?? Auth::user()?->tenant?->base_currency_id;
        if (!$currencyId) {
            throw new \Exception(
                'Currency not configured for employee loan.'
            );
        }
        // Update installment
        $installment->update([
            'paid_amount' => $amount,
            'status'      => 'paid',
            'paid_at'     => now(),
        ]);
        // Update loan balance
        $loan->increment('paid_amount', $amount);
        $loan->decrement('remaining_amount', $amount);
        $loan->refresh();
        if ((float) $loan->remaining_amount <= 0) {
            $loan->update([
                'remaining_amount' => 0,
                'status' => 'completed',
            ]);
        }
        // Create Journal Entry
        $this->createHRJournalEntry(
            reference: $installment,
            entryType: 'employee_loan_installment_payment',
            linesConfig: [
                [
                    'account_key' => 'loan_cash',
                    'debit'       => $amount,
                    'credit'      => 0,
                    'description' => 'Employee loan installment received',
                ],
                [
                    'account_key' => 'employee_loan_receivable',
                    'debit'       => 0,
                    'credit'      => $amount,
                    'description' => 'Employee loan receivable recovered',
                ],
            ],
            meta: [
                'currency_id' => $currencyId,
                'entry_date'  => now()->toDateString(),
                'description' => 'Employee Loan Installment Payment - '
                    . $loan->loan_number
                    . ' - Installment #'
                    . $installment->installment_number,
            ]
        );
        return $installment->refresh();
    });
}


}
