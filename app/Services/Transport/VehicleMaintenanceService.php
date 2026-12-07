<?php

namespace App\Services\Transport;

use App\Models\Transport\{VehicleMaintenance, Vehicle};
use App\Models\Organization\Currency;
use App\Services\BaseService;
use App\Services\Transport\Concerns\CreatesTransportJournalEntry;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class VehicleMaintenanceService extends BaseService
{
    use CreatesTransportJournalEntry;

    protected array $filterable = ['vehicle_id', 'status', 'maintenance_type'];
    protected array $relations  = ['vehicle', 'currency'];
    protected string $defaultSort = 'maintenance_date';

    protected function model(): string
    {
        return VehicleMaintenance::class;
    }

    public function create(array $data): Model
    {
        return DB::transaction(function () use ($data) {
            $maintenance = parent::create($data);

            if ($this->shouldPost($maintenance)) {
                $this->postMaintenanceJournal($maintenance);
            }

            return $maintenance->load($this->relations);
        });
    }

    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $previousStatus = $model->status;
            $model = parent::update($model, $data);

            $wasCompleted = $previousStatus === 'completed';
            $isCompleted  = $model->status === 'completed';

            if ($wasCompleted) {
                $this->reverseTransportJournalEntry($model, 'maintenance_expense');
            }

            if ($isCompleted && $this->shouldPost($model)) {
                $this->postMaintenanceJournal($model);
            }

            return $model->load($this->relations);
        });
    }

    public function delete(Model $model): bool
    {
        return DB::transaction(function () use ($model) {
            $this->reverseTransportJournalEntry($model, 'maintenance_expense');
            return parent::delete($model);
        });
    }

    protected function shouldPost(VehicleMaintenance $maintenance): bool
    {
        return $maintenance->status === 'completed'
            && (float) $maintenance->total_cost > 0;
    }

    
    protected function postMaintenanceJournal(VehicleMaintenance $maintenance): void
    {
        $amount = (float) $maintenance->total_cost;

        $this->createTransportJournalEntry(
            reference: $maintenance,
            entryType: 'maintenance_expense',
            linesConfig: [
                [
                    'account_key' => 'maintenance_expense',
                    'debit'       => $amount,
                    'credit'      => 0,
                    'description' => "Maintenance — {$maintenance->maintenance_type}",
                ],
                [
                    'account_key' => 'payable',
                    'debit'       => 0,
                    'credit'      => $amount,
                    'description' => "Payable — {$maintenance->service_provider}",
                ],
            ],
            meta: [
                'entry_date'    => $maintenance->maintenance_date,
                'currency_id'   => $maintenance->currency_id,
                'exchange_rate' => 1,
                'description'   => "Vehicle maintenance: {$maintenance->vehicle?->vehicle_number}",
            ]
        );
    }

    public function getDropdownData(): array
    {
        return [
            'vehicles'   => Vehicle::active()->select('id', 'vehicle_number')->get(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get(),
        ];
    }
}