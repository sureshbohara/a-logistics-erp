<?php
namespace App\Services\Finance;

use App\Models\Finance\{Invoice, JournalEntry, JournalEntryLine};
use App\Models\Master\ChargeCode;
use App\Models\Inventory\InventoryItem;
use Illuminate\Support\Facades\{Auth, DB, Log};

class InvoiceJournalService
{
    public function createForInvoice(Invoice $invoice, array $items, array $totals): void
    {
        if ($invoice->status === 'draft') return;

        DB::transaction(function () use ($invoice, $items, $totals) {
            $tenantId = $invoice->tenant_id;
            $cleanInvNum = strtoupper(preg_replace('/[^A-Z0-9]/', '', $invoice->invoice_number));
            $entryNumber = 'JE-' . substr($cleanInvNum, 0, 35) . '-' . now()->format('YmdHis');

            $journal = JournalEntry::create([
                'tenant_id' => $tenantId,
                'branch_id' => $invoice->branch_id,
                'entry_number' => $entryNumber,
                'entry_date' => $invoice->invoice_date,
                'reference_type' => 'Invoice',
                'reference_id' => $invoice->id,
                'description' => "Invoice {$invoice->invoice_number} - {$invoice->customer->company_name}",
                'currency_id' => $invoice->currency_id,
                'exchange_rate' => $invoice->exchange_rate ?? 1,
                'total_debit' => $totals['total_amount'],
                'total_credit' => $totals['total_amount'],
                'status' => 'posted',
                'posted_by' => Auth::id(),
                'posted_at' => now(),
                'created_by' => Auth::id(),
            ]);

            // Debit: AR
            $arAccountId = $invoice->customer->receivable_account_id ?? 
                \App\Models\Finance\ChartOfAccount::where('tenant_id', $tenantId)->where('account_type', 'asset')->where('account_name', 'like', '%Receivable%')->value('id');

            if ($arAccountId) {
                JournalEntryLine::create([
                    'tenant_id' => $tenantId, 'journal_entry_id' => $journal->id, 'account_id' => $arAccountId,
                    'debit' => $totals['total_amount'], 'credit' => 0,
                    'base_debit' => $totals['total_amount'] * ($invoice->exchange_rate ?? 1),
                    'description' => "AR - {$invoice->customer->company_name}",
                ]);
            } else {
                Log::warning("Invoice {$invoice->invoice_number}: No AR Account found.");
            }

            // Credit: Revenue/Asset
            foreach ($items as $item) {
                $lineTotal = (max(0, $item['quantity'] * $item['unit_price']) - max(0, $item['discount'])) * (1 + ($item['tax_rate'] / 100));
                $accountId = null;

                if ($item['item_type'] === 'inventory' && !empty($item['inventory_item_id'])) {
                    $accountId = InventoryItem::find($item['inventory_item_id'])?->asset_account_id;
                } else {
                    $accountId = ChargeCode::find($item['charge_code_id'])?->revenue_account_id;
                }

                $accountId = $accountId ?: \App\Models\Finance\ChartOfAccount::where('tenant_id', $tenantId)->where('account_type', 'revenue')->where('is_active', true)->value('id');

                if ($accountId) {
                    JournalEntryLine::create([
                        'tenant_id' => $tenantId, 'journal_entry_id' => $journal->id, 'account_id' => $accountId,
                        'debit' => 0, 'credit' => $lineTotal,
                        'base_credit' => $lineTotal * ($invoice->exchange_rate ?? 1),
                        'description' => $item['item_name'],
                    ]);
                } else {
                    Log::warning("Invoice {$invoice->invoice_number}: No Revenue Account found for {$item['item_name']}.");
                }
            }

            $invoice->update(['journal_entry_id' => $journal->id]);
        });
    }
}