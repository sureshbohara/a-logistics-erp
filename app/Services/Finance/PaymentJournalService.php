<?php

namespace App\Services\Finance;

use App\Models\Finance\{Payment, JournalEntry, JournalEntryLine};
use App\Models\Finance\ChartOfAccount;
use Illuminate\Support\Facades\{Auth, DB, Log};

class PaymentJournalService
{
    public function createForPayment(Payment $payment): void
    {
        DB::transaction(function () use ($payment) {
            $tenantId = $payment->tenant_id;
            $cleanPayNum = strtoupper(preg_replace('/[^A-Z0-9]/', '', $payment->payment_number));
            $entryNumber = 'JE-PAY-' . substr($cleanPayNum, 0, 35) . '-' . now()->format('YmdHis');

            $journal = JournalEntry::create([
                'tenant_id' => $tenantId,
                'branch_id' => $payment->branch_id,
                'entry_number' => $entryNumber,
                'entry_date' => $payment->payment_date,
                'reference_type' => 'Payment',
                'reference_id' => $payment->id,
                'description' => "Payment {$payment->payment_number} - " . 
                    ($payment->payment_direction === 'inbound' ? ($payment->customer->company_name ?? 'Customer') : ($payment->supplier->company_name ?? 'Supplier')),
                'currency_id' => $payment->currency_id,
                'exchange_rate' => $payment->exchange_rate ?? 1,
                'total_debit' => $payment->base_amount,
                'total_credit' => $payment->base_amount,
                'status' => 'posted',
                'posted_by' => Auth::id(),
                'posted_at' => now(),
                'created_by' => Auth::id(),
            ]);

            // 1. Find Bank/Cash Account
            $bankAccountId = ChartOfAccount::where('tenant_id', $tenantId)
                ->where('account_type', 'asset')
                ->where(function($q) { 
                    $q->where('is_bank_account', true)
                      ->orWhere('account_name', 'like', '%Bank%')
                      ->orWhere('account_name', 'like', '%Cash%'); 
                })->value('id');

            if (!$bankAccountId) {
                $bankAccountId = ChartOfAccount::where('tenant_id', $tenantId)->where('account_type', 'asset')->value('id');
            }
            if (!$bankAccountId) {
                $bankAccountId = ChartOfAccount::create([
                    'tenant_id' => $tenantId, 'account_code' => '1000', 'account_name' => 'Cash/Bank (Auto)',
                    'account_type' => 'asset', 'is_active' => true, 'created_by' => Auth::id()
                ])->id;
            }

            if ($payment->payment_direction === 'inbound') {
                // Inbound: Debit Bank, Credit AR/Advance
                JournalEntryLine::create([
                    'tenant_id' => $tenantId, 'journal_entry_id' => $journal->id, 'account_id' => $bankAccountId,
                    'debit' => $payment->base_amount, 'credit' => 0, 'base_debit' => $payment->base_amount,
                    'description' => "Bank/Cash Receipt",
                ]);

                $arAccountId = ChartOfAccount::where('tenant_id', $tenantId)
                    ->where(function($q) { $q->where('account_type', 'asset')->where('account_name', 'like', '%Receivable%'); })
                    ->value('id');
                
                if (!$arAccountId) $arAccountId = ChartOfAccount::where('tenant_id', $tenantId)->where('account_type', 'liability')->where('account_name', 'like', '%Advance%')->value('id');
                if (!$arAccountId) $arAccountId = ChartOfAccount::where('tenant_id', $tenantId)->where('account_type', 'liability')->value('id');
                if (!$arAccountId) {
                    $arAccountId = ChartOfAccount::create([
                        'tenant_id' => $tenantId, 'account_code' => '2000', 'account_name' => 'Customer Payable/Advance (Auto)',
                        'account_type' => 'liability', 'is_active' => true, 'created_by' => Auth::id()
                    ])->id;
                }

                JournalEntryLine::create([
                    'tenant_id' => $tenantId, 'journal_entry_id' => $journal->id, 'account_id' => $arAccountId,
                    'debit' => 0, 'credit' => $payment->base_amount, 'base_credit' => $payment->base_amount,
                    'description' => "AR/Advance Reduction",
                ]);
            } else {
                // Outbound: Debit AP/Advance, Credit Bank
                $apAccountId = ChartOfAccount::where('tenant_id', $tenantId)->where('account_type', 'liability')->where('account_name', 'like', '%Payable%')->value('id');
                
                if (!$apAccountId) $apAccountId = ChartOfAccount::where('tenant_id', $tenantId)->where('account_type', 'asset')->where('account_name', 'like', '%Advance%')->value('id');
                if (!$apAccountId) $apAccountId = ChartOfAccount::where('tenant_id', $tenantId)->where('account_type', 'liability')->value('id');
                if (!$apAccountId) {
                    $apAccountId = ChartOfAccount::create([
                        'tenant_id' => $tenantId, 'account_code' => '2100', 'account_name' => 'Supplier Payable/Advance (Auto)',
                        'account_type' => 'liability', 'is_active' => true, 'created_by' => Auth::id()
                    ])->id;
                }

                JournalEntryLine::create([
                    'tenant_id' => $tenantId, 'journal_entry_id' => $journal->id, 'account_id' => $apAccountId,
                    'debit' => $payment->base_amount, 'credit' => 0, 'base_debit' => $payment->base_amount,
                    'description' => "AP/Advance Reduction",
                ]);

                JournalEntryLine::create([
                    'tenant_id' => $tenantId, 'journal_entry_id' => $journal->id, 'account_id' => $bankAccountId,
                    'debit' => 0, 'credit' => $payment->base_amount, 'base_credit' => $payment->base_amount,
                    'description' => "Bank/Cash Payment",
                ]);
            }

            $payment->update(['journal_entry_id' => $journal->id]);
            Log::info("Successfully created JE {$journal->id} for Payment {$payment->payment_number}");
        });
    }
}