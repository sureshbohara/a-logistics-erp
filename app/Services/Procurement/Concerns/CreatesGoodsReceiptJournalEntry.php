<?php

namespace App\Services\Procurement\Concerns;

use App\Models\Finance\ChartOfAccount;
use App\Models\Finance\JournalEntry;
use App\Services\Finance\JournalEntryService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

trait CreatesGoodsReceiptJournalEntry
{
    /**
     * Create Journal Entry for Goods Receipt
     * Debit: Inventory Asset (AST-INV)
     * Credit: Accounts Payable / GR-IR Clearing (LIA-PAYABLE)
     */
    protected function createGoodsReceiptJournalEntry(
        Model $reference,
        string $entryType,
        array $linesConfig,
        array $meta = []
    ): ?JournalEntry {

        // Prevent duplicate JE
        $exists = JournalEntry::where('tenant_id', $reference->tenant_id)
            ->where('reference_type', $reference::class)
            ->where('reference_id', $reference->id)
            ->where('entry_type', $entryType)
            ->whereIn('status', ['draft', 'posted'])
            ->exists();

        if ($exists) {
            Log::info('Goods Receipt JE already exists, skipping.', [
                'reference_type' => $reference::class,
                'reference_id'   => $reference->id,
                'entry_type'     => $entryType,
            ]);
            return null;
        }

        $lines = $this->buildGoodsReceiptJournalLines($linesConfig);

        if (empty($lines)) {
            throw ValidationException::withMessages([
                'lines' => 'Journal entry lines empty. Check config/accounting.php mapping.',
            ]);
        }

        $currencyId = $meta['currency_id'] ?? $reference->currency_id ?? null;

        if (!$currencyId) {
            throw ValidationException::withMessages([
                'currency_id' => 'Currency is required for Journal Entry.',
            ]);
        }

        $payload = [
            'tenant_id'            => $reference->tenant_id,
            'branch_id'            => $meta['branch_id'] ?? $reference->branch_id ?? Auth::user()?->branch_id,
            'accounting_period_id' => $meta['accounting_period_id'] ?? $this->resolveGoodsReceiptOpenPeriodId(),
            'entry_date'           => $meta['entry_date'] ?? now()->toDateString(),
            'currency_id'          => $currencyId,
            'exchange_rate'        => $meta['exchange_rate'] ?? 1,
            'description'          => $meta['description'] ?? ($entryType . ' — ' . class_basename($reference) . ' #' . $reference->id),
            'reference_type'       => $reference::class,
            'reference_id'         => $reference->id,
            'entry_type'           => $entryType,
            'status'               => 'draft',
            'lines'                => $lines,
        ];

        $jeService = app(JournalEntryService::class);
        return $jeService->create($payload);
    }

    /**
     * Build Journal Entry Lines from config
     */
    protected function buildGoodsReceiptJournalLines(array $linesConfig): array
    {
        $lines = [];

        foreach ($linesConfig as $row) {
            $accountKey = $row['account_key'] ?? null;
            $debit      = (float) ($row['debit'] ?? 0);
            $credit     = (float) ($row['credit'] ?? 0);

            if (!$accountKey || ($debit <= 0 && $credit <= 0)) {
                continue;
            }

            $accountCode = config("accounting.procurement.{$accountKey}");

            if (!$accountCode) {
                throw ValidationException::withMessages([
                    'account' => "Missing account mapping for '{$accountKey}' in config/accounting.php",
                ]);
            }

            $account = ChartOfAccount::where('account_code', $accountCode)
                ->where('is_group', false)
                ->where('is_active', true)
                ->first();

            if (!$account) {
                throw ValidationException::withMessages([
                    'account' => "ChartOfAccount '{$accountCode}' not found or inactive.",
                ]);
            }

            $lines[] = [
                'account_id'  => $account->id,
                'description' => $row['description'] ?? null,
                'debit'       => $debit,
                'credit'      => $credit,
            ];
        }

        return $lines;
    }

    /**
     * Get open accounting period
     */
    protected function resolveGoodsReceiptOpenPeriodId(): ?string
    {
        return \App\Models\Finance\AccountingPeriod::where('status', 'open')
            ->orderByDesc('start_date')
            ->value('id');
    }

    /**
     * Reverse/Cancell Journal Entry (used when GR is cancelled)
     */
    protected function reverseGoodsReceiptJournalEntry(Model $reference, string $entryType): void
    {
        $entry = JournalEntry::where('tenant_id', $reference->tenant_id)
            ->where('reference_type', $reference::class)
            ->where('reference_id', $reference->id)
            ->where('entry_type', $entryType)
            ->whereIn('status', ['draft', 'posted'])
            ->first();

        if (!$entry) {
            return;
        }

        $jeService = app(JournalEntryService::class);

        if ($entry->status === 'posted') {
            $jeService->reverse($entry);
        } else {
            $entry->lines()->delete();
            $entry->update(['status' => 'cancelled']);
        }
    }
}