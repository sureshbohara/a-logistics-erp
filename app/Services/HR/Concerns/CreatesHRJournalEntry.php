<?php

namespace App\Services\HR\Concerns;

use App\Models\Finance\ChartOfAccount;
use App\Models\Finance\JournalEntry;
use App\Services\Finance\JournalEntryService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

trait CreatesHRJournalEntry
{
    protected function createHRJournalEntry(
        Model $reference,
        string $entryType,
        array $linesConfig,
        array $meta = []
    ): ?JournalEntry {

        $exists = JournalEntry::where('tenant_id', $reference->tenant_id)
            ->where('reference_type', $reference::class)
            ->where('reference_id', $reference->id)
            ->where('entry_type', $entryType)
            ->whereIn('status', ['draft', 'posted'])
            ->exists();

        if ($exists) {
            Log::info('HR Journal Entry already exists.', [
                'reference_type' => $reference::class,
                'reference_id' => $reference->id,
                'entry_type' => $entryType,
            ]);

            return null;
        }

        $lines = $this->buildHRJournalLines($linesConfig);

        if (empty($lines)) {
            throw ValidationException::withMessages([
                'lines' => 'HR Journal entry lines are empty.',
            ]);
        }

        $currencyId = $meta['currency_id']
            ?? $reference->currency_id
            ?? null;

        if (!$currencyId) {
            throw ValidationException::withMessages([
                'currency_id' => 'Currency is required for Journal Entry.',
            ]);
        }

        $payload = [
            'tenant_id' => $reference->tenant_id,
            'branch_id' => $meta['branch_id']
                ?? $reference->branch_id
                ?? Auth::user()?->branch_id,

            'accounting_period_id' => $meta['accounting_period_id']
                ?? $this->resolveHROpenPeriodId(),

            'entry_date' => $meta['entry_date']
                ?? now()->toDateString(),

            'currency_id' => $currencyId,
            'exchange_rate' => $meta['exchange_rate'] ?? 1,

            'description' => $meta['description']
                ?? ($entryType . ' — ' . class_basename($reference)
                    . ' #' . $reference->id),

            'reference_type' => $reference::class,
            'reference_id' => $reference->id,
            'entry_type' => $entryType,
            'status' => 'draft',
            'lines' => $lines,
        ];

        return app(JournalEntryService::class)->create($payload);
    }

    protected function buildHRJournalLines(array $linesConfig): array
    {
        $lines = [];

        foreach ($linesConfig as $row) {
            $accountKey = $row['account_key'] ?? null;
            $debit = (float) ($row['debit'] ?? 0);
            $credit = (float) ($row['credit'] ?? 0);

            if (!$accountKey || ($debit <= 0 && $credit <= 0)) {
                continue;
            }

            $accountCode = config("accounting.hr.{$accountKey}");

            if (!$accountCode) {
                throw ValidationException::withMessages([
                    'account' => "HR account mapping missing for '{$accountKey}'.",
                ]);
            }

            $account = ChartOfAccount::where('tenant_id', Auth::user()->tenant_id)
                ->where('account_code', $accountCode)
                ->where('is_group', false)
                ->where('is_active', true)
                ->first();

            if (!$account) {
                throw ValidationException::withMessages([
                    'account' => "ChartOfAccount '{$accountCode}' not found or inactive.",
                ]);
            }

            $lines[] = [
                'account_id' => $account->id,
                'description' => $row['description'] ?? null,
                'debit' => $debit,
                'credit' => $credit,
            ];
        }

        return $lines;
    }

    protected function resolveHROpenPeriodId(): ?string
    {
        return \App\Models\Finance\AccountingPeriod::where('tenant_id', Auth::user()->tenant_id)
            ->where('status', 'open')
            ->orderByDesc('start_date')
            ->value('id');
    }

    protected function reverseHRJournalEntry(
        Model $reference,
        string $entryType
    ): void {

        $entry = JournalEntry::where('tenant_id', $reference->tenant_id)
            ->where('reference_type', $reference::class)
            ->where('reference_id', $reference->id)
            ->where('entry_type', $entryType)
            ->whereIn('status', ['draft', 'posted'])
            ->first();

        if (!$entry) {
            return;
        }

        $service = app(JournalEntryService::class);

        if ($entry->status === 'posted') {
            $service->reverse($entry);
        } else {
            $entry->lines()->delete();
            $entry->update(['status' => 'cancelled']);
        }
    }
}
