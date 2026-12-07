<?php

namespace App\Services\Finance;

use App\Models\Finance\{Payment, PaymentAllocation, Invoice, Bill};
use Illuminate\Support\Facades\Auth;

class PaymentAllocationService
{
    public function processAllocations(Payment $payment, array $allocations): void
    {
        $documentTypeMap = ['invoice' => Invoice::class, 'bill' => Bill::class];
        $totalAllocated = 0;

        foreach ($allocations as $allocation) {
            $amount = (float) ($allocation['amount'] ?? 0);
            if ($amount <= 0) continue;

            $docType = $allocation['document_type'];
            $fullClassName = $documentTypeMap[$docType] ?? $docType;
            
            $payment->allocations()->create([
                'tenant_id' => Auth::user()->tenant_id,
                'document_type' => $fullClassName, 
                'document_id' => $allocation['document_id'],
                'amount' => $amount,
                'created_by' => Auth::id(),
            ]);

            $totalAllocated += $amount;
            $this->updateDocumentBalance($docType, $allocation['document_id'], $amount);
        }
        
        $payment->update([
            'allocated_amount' => $totalAllocated,
            'unallocated_amount' => max(0, $payment->amount - $totalAllocated),
        ]);
    }

    private function updateDocumentBalance(string $documentType, string $documentId, float $amount): void
    {
        if ($documentType === 'invoice') {
            $invoice = Invoice::find($documentId);
            if ($invoice) {
                $invoice->paid_amount = ($invoice->paid_amount ?? 0) + $amount;
                $invoice->balance_amount = max(0, $invoice->total_amount - $invoice->paid_amount);
                $invoice->status = $invoice->balance_amount <= 0 ? 'paid' : 'partial';
                $invoice->save();
            }
        } elseif ($documentType === 'bill') {
            $bill = Bill::find($documentId);
            if ($bill) {
                $bill->paid_amount = ($bill->paid_amount ?? 0) + $amount;
                $bill->balance_amount = max(0, $bill->total_amount - $bill->paid_amount);
                $bill->status = $bill->balance_amount <= 0 ? 'paid' : 'partial';
                $bill->save();
            }
        }
    }
}