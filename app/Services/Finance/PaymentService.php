<?php
namespace App\Services\Finance;
use App\Models\Finance\Payment;
use App\Models\CRM\{Customer, Supplier};
use App\Models\Organization\{Branch, Currency};
use App\Services\BaseService;

class PaymentService extends BaseService {
    protected array $searchable = ['payment_number', 'reference_number', 'cheque_number'];
    protected array $filterable = ['status', 'payment_direction', 'customer_id', 'supplier_id', 'branch_id'];
    protected array $relations  = ['customer', 'supplier', 'branch', 'currency', 'allocations'];
    protected string $defaultSort = 'payment_date';
    protected function model(): string { return Payment::class; }

    public function create(array $data): \Illuminate\Database\Eloquent\Model {
        $data['payment_number'] = $data['payment_number'] ?? (new Payment())->generateNumber('payment_number');
        return parent::create($data);
    }

    public function confirm(Payment $payment): Payment {
        $payment->update(['status' => 'confirmed']);
        return $payment->refresh();
    }

    public function reconcile(Payment $payment): Payment {
        $payment->update(['status' => 'reconciled']);
        return $payment->refresh();
    }

    public function getDropdownData(): array {
        return [
            'customers' => Customer::active()->select('id', 'customer_code', 'company_name')->get(),
            'suppliers' => Supplier::active()->select('id', 'supplier_code', 'company_name')->get(),
            'branches' => Branch::active()->select('id', 'branch_name')->get(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}