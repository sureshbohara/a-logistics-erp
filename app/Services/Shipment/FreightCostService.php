<?php

namespace App\Services\Shipment;

use App\Models\Shipment\FreightCost;
use App\Models\CRM\Supplier;
use App\Models\Organization\Currency;
use App\Models\Jobs\Job;
use App\Services\BaseService;
use App\Services\Shipment\Concerns\CreatesShipmentJournalEntry;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\{Auth, DB};

class FreightCostService extends BaseService
{
    use CreatesShipmentJournalEntry;

    protected array $filterable = ['shipment_id', 'job_id', 'status', 'cost_type', 'supplier_id'];
    protected array $relations  = ['shipment', 'job', 'supplier', 'currency', 'approvedBy'];

    protected function model(): string
    {
        return FreightCost::class;
    }

 
    public function approve(FreightCost $cost): FreightCost
    {
        return DB::transaction(function () use ($cost) {
            $cost->update([
                'status'      => 'approved',
                'approved_by' => Auth::id(),
                'approved_at' => now(),
            ]);

            $cost->refresh();
            $this->createCostJournal($cost);

            return $cost->refresh();
        });
    }

   
    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $previousStatus = $model->status;


            if ($previousStatus === 'approved') {
                $this->reverseShipmentJournalEntry($model, 'freight_cost_approval');
            }

            $model = parent::update($model, $data);

            if ($model->status === 'approved') {
                $this->createCostJournal($model);
            }

            return $model->load($this->relations);
        });
    }

 
    public function delete(Model $model): bool
    {
        return DB::transaction(function () use ($model) {
            $this->reverseShipmentJournalEntry($model, 'freight_cost_approval');
            return parent::delete($model);
        });
    }

  
    protected function createCostJournal(FreightCost $cost): void
    {
        $amount = (float) $cost->base_amount;

        if ($amount <= 0) {
            return;
        }

        $this->createShipmentJournalEntry(
            reference: $cost,
            entryType: 'freight_cost_approval',
            linesConfig: [
                [
                    'account_key' => $this->mapCostAccountKey($cost->cost_type),
                    'debit'       => $amount,
                    'credit'      => 0,
                    'description' => "Freight cost — {$cost->cost_type}",
                ],
                [
                    'account_key' => 'payable',
                    'debit'       => 0,
                    'credit'      => $amount,
                    'description' => 'Payable — ' . ($cost->supplier?->company_name ?? 'Carrier'),
                ],
            ],
            meta: [
                'entry_date'    => $cost->cost_date,
                'currency_id'   => $cost->currency_id,
                'exchange_rate' => $cost->exchange_rate ?? 1,
                'description'   => "Freight cost approved: {$cost->cost_type} — Shipment #{$cost->shipment?->shipment_number}",
            ]
        );
    }

    protected function mapCostAccountKey(string $costType): string
    {
        return match (strtolower($costType)) {
            'customs_duty', 'customs'    => 'customs_duty_expense',
            'port_charges', 'port'       => 'port_charges_expense',
            'detention', 'demurrage'     => 'detention_expense',
            default                      => 'freight_expense',
        };
    }


    public function getDropdownData(): array
    {
        return [
            'suppliers' => Supplier::active()
                ->select('id', 'supplier_code', 'company_name')
                ->get()
                ->map(fn($s) => [
                    'id'            => (string) $s->id,
                    'company_name'  => $s->company_name,
                    'supplier_code' => $s->supplier_code,
                    'value'         => (string) $s->id,
                    'label'         => $s->company_name,
                ])->values(),

            'currencies' => Currency::active()
                ->select('id', 'code', 'name')
                ->get()
                ->map(fn($c) => [
                    'id'    => (string) $c->id,
                    'value' => (string) $c->id,
                    'code'  => $c->code,
                    'name'  => $c->name,
                    'label' => "{$c->code} - {$c->name}",
                ])->values(),

            'jobs' => Job::active()
                ->select('id', 'job_number', 'job_title')
                ->get()
                ->map(fn($j) => [
                    'value' => (string) $j->id,
                    'label' => "{$j->job_number} - {$j->job_title}",
                ])->values(),
        ];
    }
}