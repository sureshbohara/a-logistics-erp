<?php

namespace App\Services\Inventory;

use App\Models\Inventory\MaterialIssue;
use App\Models\Inventory\MaterialIssueItem;
use App\Models\Inventory\InventoryItem;
use App\Models\Inventory\InventoryTransaction;
use App\Models\Jobs\JobCost;
use App\Models\Inventory\Warehouse;
use App\Models\Jobs\Job;
use App\Models\Master\Currency;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class MaterialIssueService extends BaseService
{
    protected array $searchable = ['issue_number', 'purpose'];
    protected array $filterable = ['status', 'warehouse_id', 'job_id'];
    protected array $relations = [
        'warehouse',
        'job',
        'issuedByUser',
        'items.inventoryItem',
    ];

    protected function model(): string
    {
        return MaterialIssue::class;
    }


    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $data['tenant_id'] = Auth::user()->tenant_id;
            $data['issue_number'] = $data['issue_number'] ?? $this->generateIssueNumber();
            $data['issued_by'] = Auth::id();
            $data['created_by'] = Auth::id();
            $data['updated_by'] = Auth::id();

            $materialIssue = parent::create($data);

            $totalCost = 0;

            foreach ($items as $item) {
                $inventoryItem = InventoryItem::findOrFail($item['inventory_item_id']);
                $unitCost = (float) $inventoryItem->cost_price;
                $itemTotalCost = $unitCost * (float) $item['quantity'];
                $totalCost += $itemTotalCost;

                MaterialIssueItem::create([
                    'tenant_id' => Auth::user()->tenant_id,
                    'material_issue_id' => $materialIssue->id,
                    'inventory_item_id' => $item['inventory_item_id'],
                    'quantity' => $item['quantity'],
                    'unit_cost' => $unitCost,
                    'total_cost' => $itemTotalCost,
                    'remarks' => $item['remarks'] ?? null,
                    'created_by' => Auth::id(),
                    'updated_by' => Auth::id(),
                ]);
            }

 
            if ($materialIssue->status === 'issued') {
                $this->processIssued($materialIssue, $totalCost);
            }

            return $materialIssue->load(
                'items.inventoryItem',
                'warehouse',
                'job',
                'issuedByUser'
            );
        });
    }

  
    public function update($model, array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($model, $data) {
            $previousStatus = $model->status;
            $items = $data['items'] ?? null;
            unset($data['items']);

            $data['updated_by'] = Auth::id();
            $model->update($data);

   
            if ($items !== null) {
                $model->items()->delete();
                $totalCost = 0;

                foreach ($items as $item) {
                    $inventoryItem = InventoryItem::findOrFail($item['inventory_item_id']);
                    $unitCost = (float) $inventoryItem->cost_price;
                    $itemTotalCost = $unitCost * (float) $item['quantity'];
                    $totalCost += $itemTotalCost;

                    MaterialIssueItem::create([
                        'tenant_id' => Auth::user()->tenant_id,
                        'material_issue_id' => $model->id,
                        'inventory_item_id' => $item['inventory_item_id'],
                        'quantity' => $item['quantity'],
                        'unit_cost' => $unitCost,
                        'total_cost' => $itemTotalCost,
                        'remarks' => $item['remarks'] ?? null,
                        'created_by' => Auth::id(),
                        'updated_by' => Auth::id(),
                    ]);
                }
            }


            if ($previousStatus !== 'issued' && $model->status === 'issued') {
                $totalCost = $model->items()->sum('total_cost');
                $this->processIssued($model, (float) $totalCost);
            }

         
            if ($previousStatus === 'issued' && $model->status === 'cancelled') {
                $this->reverseIssued($model);
            }

            return $model->load(
                'items.inventoryItem',
                'warehouse',
                'job',
                'issuedByUser'
            );
        });
    }

  
    protected function processIssued(MaterialIssue $issue, float $totalCost): void
    {
    
        foreach ($issue->items as $item) {
            $inventoryItem = $item->inventoryItem;

            if ($inventoryItem->current_stock < $item->quantity) {
                throw new \Exception(
                    "Insufficient stock for {$inventoryItem->item_name}. " .
                    "Available: {$inventoryItem->current_stock}, " .
                    "Required: {$item->quantity}"
                );
            }

          
            $inventoryItem->decrement('current_stock', $item->quantity);


            InventoryTransaction::create([
                'tenant_id' => Auth::user()->tenant_id,
                'inventory_item_id' => $inventoryItem->id,
                'warehouse_id' => $issue->warehouse_id,
                'transaction_type' => 'out',
                'quantity' => $item->quantity,
                'reference_type' => MaterialIssue::class,
                'reference_id' => $issue->id,
                'transaction_date' => $issue->issue_date,
                'remarks' => "Material Issue #{$issue->issue_number}",
                'created_by' => Auth::id(),
            ]);
        }

        if ($issue->job_id) {
            $currencyId = $this->resolveCurrencyId();

            if (!$currencyId) {
                Log::error("Cannot create JobCost: No currency found", [
                    'material_issue_id' => $issue->id,
                    'job_id' => $issue->job_id,
                ]);
                throw new \Exception(
                    "Cannot create JobCost: No currency found. " .
                    "Please setup currency in Master Data > Currencies."
                );
            }

            JobCost::create([
                'tenant_id' => Auth::user()->tenant_id,
                'job_id' => $issue->job_id,
                'cost_category' => 'Material / Stock Issue',
                'source_module' => 'Material Issue',
                'source_record_id' => $issue->id,
                'source_record_type' => MaterialIssue::class,
                'description' => "Material Issue #{$issue->issue_number}",
                'amount' => $totalCost,
                'currency_id' => $currencyId,
                'exchange_rate' => 1,
                'base_amount' => $totalCost,
                'transaction_date' => $issue->issue_date,
                'status' => 'posted',
                'created_by' => Auth::id(),
                'updated_by' => Auth::id(),
            ]);

            Log::info("JobCost created successfully", [
                'material_issue_id' => $issue->id,
                'job_id' => $issue->job_id,
                'amount' => $totalCost,
            ]);
        } else {
            Log::info("No job_id provided. JobCost creation skipped.", [
                'material_issue_id' => $issue->id,
            ]);
        }
    }


    protected function reverseIssued(MaterialIssue $issue): void
    {
        foreach ($issue->items as $item) {
            $inventoryItem = $item->inventoryItem;

   
            $inventoryItem->increment('current_stock', $item->quantity);

     
            InventoryTransaction::create([
                'tenant_id' => Auth::user()->tenant_id,
                'inventory_item_id' => $inventoryItem->id,
                'warehouse_id' => $issue->warehouse_id,
                'transaction_type' => 'in',
                'quantity' => $item->quantity,
                'reference_type' => MaterialIssue::class,
                'reference_id' => $issue->id,
                'transaction_date' => now()->toDateString(),
                'remarks' => "Reversal of Material Issue #{$issue->issue_number}",
                'created_by' => Auth::id(),
            ]);
        }

        JobCost::where('source_record_type', MaterialIssue::class)
            ->where('source_record_id', $issue->id)
            ->update(['status' => 'cancelled']);

        Log::info("Material Issue reversed successfully", [
            'material_issue_id' => $issue->id,
        ]);
    }


    protected function generateIssueNumber(): string
    {
        $tenantId = Auth::user()->tenant_id;
        $year = date('Y');
        $prefix = "MI-{$year}-";

        $lastIssue = MaterialIssue::withTrashed()
            ->where('tenant_id', $tenantId)
            ->where('issue_number', 'like', "{$prefix}%")
            ->orderBy('issue_number', 'desc')
            ->first();

        if ($lastIssue) {
       
            $numberPart = Str::after($lastIssue->issue_number, $prefix);
            $lastNumber = (int) $numberPart;
            

            if ($lastNumber === 0) {
                $lastNumber = 1;
            }
            
            $nextNumber = $lastNumber + 1;
        } else {
            $nextNumber = 1;
        }


        $maxAttempts = 100;
        $attempts = 0;
        
        while ($attempts < $maxAttempts) {
            $newNumber = $prefix . str_pad($nextNumber, 4, '0', STR_PAD_LEFT);
            
 
            $exists = MaterialIssue::withTrashed()
                ->where('tenant_id', $tenantId)
                ->where('issue_number', $newNumber)
                ->exists();
            
            if (!$exists) {
                return $newNumber;
            }
            
            $nextNumber++;
            $attempts++;
        }
        

        return $prefix . date('mdHis');
    }

  
    protected function resolveCurrencyId(): ?string
    {
  
        $tenantCurrency = Auth::user()->tenant->base_currency_id;
        if ($tenantCurrency) {
            return $tenantCurrency;
        }

        $activeCurrency = Currency::where('is_active', true)->first();
        if ($activeCurrency) {
            return $activeCurrency->id;
        }


        return null;
    }

  
    public function getDropdownData(): array
    {
        $tenantId = Auth::user()->tenant_id;

        return [
            'warehouses' => Warehouse::where('tenant_id', $tenantId)
                ->where('is_active', true)
                ->select('id', 'name')
                ->orderBy('name')
                ->get()
                ->map(fn($w) => [
                    'value' => (string) $w->id,
                    'label' => $w->name,
                ])
                ->values(),

            'jobs' => Job::where('tenant_id', $tenantId)
                ->whereIn('status', ['open', 'in_progress'])
                ->select('id', 'job_number', 'job_title')
                ->orderBy('job_number')
                ->get()
                ->map(fn($j) => [
                    'value' => (string) $j->id,
                    'label' => "{$j->job_number} - {$j->job_title}",
                ])
                ->values(),
        ];
    }

  
    public function getInventoryItems(string $warehouseId): array
    {
        return InventoryItem::where('tenant_id', Auth::user()->tenant_id)
            ->where('warehouse_id', $warehouseId)
            ->where('is_active', true)
            ->where('current_stock', '>', 0)
            ->select(
                'id',
                'item_name',
                'item_code',
                'unit',
                'current_stock',
                'cost_price'
            )
            ->orderBy('item_name')
            ->get()
            ->map(fn($item) => [
                'value' => (string) $item->id,
                'label' => "{$item->item_name} (Stock: {$item->current_stock} {$item->unit})",
                'current_stock' => (float) $item->current_stock,
                'unit' => $item->unit,
                'cost_price' => (float) $item->cost_price,
            ])
            ->values()
            ->toArray();
    }
}