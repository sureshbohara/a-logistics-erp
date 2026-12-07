<?php

namespace App\Services\Customs;

use App\Models\Customs\CustomsPayment;
use App\Models\Organization\Currency;
use App\Services\BaseService;
use App\Services\Customs\Concerns\CreatesCustomsJournalEntry;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\{Auth, DB};

class CustomsPaymentService extends BaseService
{
    use CreatesCustomsJournalEntry;

    protected array $filterable = ['customs_case_id', 'payment_status', 'payment_type'];
    protected array $relations  = ['customsCase', 'currency'];

    protected function model(): string
    {
        return CustomsPayment::class;
    }


    public function create(array $data): Model
    {
        return DB::transaction(function () use ($data) {
            $payment = parent::create($data);

            if ($payment->payment_status === 'paid') {
                $this->postPaymentJournal($payment);
            }

            return $payment->load($this->relations);
        });
    }

  
    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $previousStatus = $model->payment_status;


            if ($previousStatus === 'paid') {
                $this->reverseCustomsJournalEntry($model, 'customs_payment');
            }

            $model = parent::update($model, $data);

            if ($model->payment_status === 'paid') {
                $this->postPaymentJournal($model);
            }

            return $model->load($this->relations);
        });
    }


    public function delete(Model $model): bool
    {
        return DB::transaction(function () use ($model) {
            $this->reverseCustomsJournalEntry($model, 'customs_payment');
            return parent::delete($model);
        });
    }
    protected function postPaymentJournal(CustomsPayment $payment): void
    {
        $payment->loadMissing('customsCase');

        $amount = (float) $payment->base_amount;

        if ($amount > 0) {
            $this->createCustomsJournalEntry(
                reference: $payment,
                entryType: 'customs_payment',
                linesConfig: [
                    [
                        'account_key' => 'customs_payable',
                        'debit'       => $amount,
                        'credit'      => 0,
                        'description' => "Customs payment — {$payment->payment_type}",
                    ],
                    [
                        'account_key' => $this->resolvePaymentAccountKey($payment),
                        'debit'       => 0,
                        'credit'      => $amount,
                        'description' => "Paid — {$payment->payment_method}",
                    ],
                ],
                meta: [
                    'entry_date'    => $payment->payment_date,
                    'currency_id'   => $payment->currency_id,
                    'exchange_rate' => $payment->exchange_rate ?? 1,
                    'description'   => "Customs payment: {$payment->payment_type} — Case #{$payment->customsCase?->case_number}",
                ]
            );
        }

        $this->advanceCaseStatus($payment);
    }


    protected function advanceCaseStatus(CustomsPayment $payment): void
    {
        $case = $payment->customsCase;
        if (!$case) {
            return;
        }

        $statusFlow = [
            'draft'                  => 1,
            'documents_pending'      => 2,
            'documents_verified'     => 3,
            'declaration_submitted'  => 4,
            'duty_assessed'          => 5,
            'duty_paid'              => 6,
            'inspection_required'    => 7,
            'inspection_completed'   => 8,
            'cleared'                => 9,
            'released'               => 10,
        ];

        $currentLevel  = $statusFlow[$case->status] ?? 0;
        $dutyPaidLevel = $statusFlow['duty_paid'];
        if ($currentLevel < $dutyPaidLevel) {
            $case->update([
                'status'     => 'duty_paid',
                'updated_by' => Auth::id(),
            ]);
        }
    }

 
    protected function resolvePaymentAccountKey(CustomsPayment $payment): string
    {
        return match (strtolower($payment->payment_method ?? 'bank')) {
            'cash'                       => 'cash',
            'bank', 'cheque', 'transfer' => 'bank',
            default                      => 'bank',
        };
    }

    public function getDropdownData(): array
    {
        return [
            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn($c) => [
                    'value' => (string) $c->id,
                    'label' => "{$c->code} - {$c->name}",
                ])->values(),
        ];
    }
}