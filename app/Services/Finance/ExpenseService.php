<?php
namespace App\Services\Finance;
use App\Models\Finance\Expense;
use App\Models\Organization\{Branch, Currency, Department};
use App\Models\Jobs\Job;
use App\Services\BaseService;
use Illuminate\Support\Facades\{Auth, DB};

class ExpenseService extends BaseService {
    protected array $searchable = ['expense_number', 'description'];
    protected array $filterable = ['status', 'employee_id', 'category_id', 'job_id'];
    protected array $relations  = ['employee', 'category', 'branch', 'currency', 'job', 'department', 'items'];
    protected function model(): string { return Expense::class; }

    public function create(array $data): \Illuminate\Database\Eloquent\Model {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);
            $data['expense_number'] = $data['expense_number'] ?? (new Expense())->generateNumber('expense_number');
            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['created_by'] = Auth::id();
            $totalAmount = 0;
            if (!empty($items)) {
                foreach ($items as $i => $item) {
                    $itemTotal = (float)($item['quantity'] ?? 1) * (float)($item['unit_price'] ?? 0);
                    $items[$i]['total'] = $itemTotal;
                    $totalAmount += $itemTotal;
                }
            }
            $data['amount'] = $totalAmount;
            $data['base_amount'] = $totalAmount * ($data['exchange_rate'] ?? 1);
            $expense = parent::create($data);
            if (!empty($items)) {
                foreach ($items as $item) {
                    $item['tenant_id'] = Auth::user()->tenant_id;
                    $item['created_by'] = Auth::id();
                    $expense->items()->create($item);
                }
            }
            return $expense->load('items', 'employee', 'category', 'currency');
        });
    }

    public function update($model, array $data): \Illuminate\Database\Eloquent\Model {
        return DB::transaction(function () use ($model, $data) {
            $items = $data['items'] ?? [];
            unset($data['items']);
            $data['updated_by'] = Auth::id();
            $totalAmount = 0;
            if (!empty($items)) {
                foreach ($items as $i => $item) {
                    $itemTotal = (float)($item['quantity'] ?? 1) * (float)($item['unit_price'] ?? 0);
                    $items[$i]['total'] = $itemTotal;
                    $totalAmount += $itemTotal;
                }
            }
            $data['amount'] = $totalAmount;
            $data['base_amount'] = $totalAmount * ($data['exchange_rate'] ?? 1);
            $model->update($data);
            $model->items()->delete();
            if (!empty($items)) {
                foreach ($items as $item) {
                    $item['tenant_id'] = Auth::user()->tenant_id;
                    $item['updated_by'] = Auth::id();
                    $model->items()->create($item);
                }
            }
            return $model->load('items', 'employee', 'category', 'currency');
        });
    }

    public function approve(Expense $expense): Expense {
        $expense->update(['status' => 'approved', 'approved_by' => Auth::id(), 'approved_at' => now()]);
        return $expense->refresh();
    }

    public function getDropdownData(): array {
        return [
            'employees' => \App\Models\Organization\Employee::active()->select('id', 'first_name', 'last_name')->get()->map(fn($e) => ['value' => (string)$e->id, 'label' => "{$e->first_name} {$e->last_name}"])->values(),
            'categories' => \App\Models\Finance\ExpenseCategory::active()->select('id', 'category_name')->get()->map(fn($c) => ['value' => (string)$c->id, 'label' => $c->category_name])->values(),
            'branches' => \App\Models\Organization\Branch::active()->select('id', 'branch_name')->get()->map(fn($b) => ['value' => (string)$b->id, 'label' => $b->branch_name])->values(),
            'departments' => \App\Models\Organization\Department::active()->select('id', 'department_name')->get()->map(fn($d) => ['value' => (string)$d->id, 'label' => $d->department_name])->values(),
            'currencies' => \App\Models\Organization\Currency::active()->select('id', 'code', 'name')->get()->map(fn($c) => ['value' => (string)$c->id, 'label' => "{$c->code} - {$c->name}"])->values(),
            'jobs' => \App\Models\Jobs\Job::active()->select('id', 'job_number')->get()->map(fn($j) => ['value' => (string)$j->id, 'label' => $j->job_number])->values(),
        ];
    }
}