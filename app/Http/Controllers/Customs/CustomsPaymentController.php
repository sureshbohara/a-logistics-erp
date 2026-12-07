<?php

namespace App\Http\Controllers\Customs;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customs\CustomsPaymentRequest;
use App\Models\Customs\{CustomsCase, CustomsPayment};
use App\Services\Customs\CustomsPaymentService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CustomsPaymentController extends Controller
{
    public function __construct(protected CustomsPaymentService $service) {}

    public function store(CustomsPaymentRequest $request, CustomsCase $case){
        $data = $request->validated();
        $data['customs_case_id'] = $case->id;
        $data['tenant_id'] = Auth::user()->tenant_id;
        $data['created_by'] = Auth::id();
        $data['updated_by'] = Auth::id();
        $data['base_amount'] = ($data['amount'] ?? 0) * ($data['exchange_rate'] ?? 1);

        if ($request->hasFile('receipt_file')) {
            $file = $request->file('receipt_file');
            $tenantId = Auth::user()->tenant_id;

            $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs(
                "tenants/{$tenantId}/customs/{$case->id}/receipts",
                $fileName,
                'public'
            );
            $data['receipt_file_key'] = $path;
        }

        $this->service->create($data);
        return back()->with('success', 'Payment recorded successfully.');
    }

    public function update(CustomsPaymentRequest $request, CustomsCase $case, CustomsPayment $payment){
        abort_if($payment->customs_case_id !== $case->id, 403, 'Unauthorized action.');
        $data = $request->validated();
        $data['updated_by'] = Auth::id();
        $data['base_amount'] = ($data['amount'] ?? 0) * ($data['exchange_rate'] ?? 1);
        if ($request->boolean('remove_receipt')) {
            if ($payment->receipt_file_key) {
                Storage::disk('public')->delete($payment->receipt_file_key);
            }
            $data['receipt_file_key'] = null;
        }
        if ($request->hasFile('receipt_file')) {
            if ($payment->receipt_file_key) {
                Storage::disk('public')->delete($payment->receipt_file_key);
            }
            $file = $request->file('receipt_file');
            $tenantId = Auth::user()->tenant_id;
            $fileName = Str::uuid() . '.' . $file->getClientOriginalExtension();
            $data['receipt_file_key'] = $file->storeAs(
                "tenants/{$tenantId}/customs/{$case->id}/receipts",
                $fileName,
                'public'
            );
        }

        $this->service->update($payment, $data);
        return back()->with('success', 'Payment updated successfully.');
    }

    public function destroy(CustomsCase $case, CustomsPayment $payment)
    {
        abort_if($payment->customs_case_id !== $case->id, 403, 'Unauthorized action.');
        if ($payment->receipt_file_key) {
            Storage::disk('public')->delete($payment->receipt_file_key);
        }
        $this->service->delete($payment);
        return back()->with('success', 'Payment deleted successfully.');
    }
}