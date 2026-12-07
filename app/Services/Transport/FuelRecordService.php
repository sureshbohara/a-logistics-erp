<?php

namespace App\Services\Transport;

use App\Models\Transport\{FuelRecord, Vehicle, Driver, Trip};
use App\Models\Organization\Currency;
use App\Services\BaseService;
use App\Services\Transport\Concerns\CreatesTransportJournalEntry;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class FuelRecordService extends BaseService
{
    use CreatesTransportJournalEntry;

    protected array $filterable = ['vehicle_id', 'trip_id', 'driver_id', 'fuel_type'];
    protected array $relations  = ['vehicle', 'trip', 'driver', 'currency'];
    protected string $defaultSort = 'fuel_date';

    protected function model(): string
    {
        return FuelRecord::class;
    }

    public function create(array $data): Model
    {
        return DB::transaction(function () use ($data) {
            $fuel = parent::create($data);
            $amount = (float) $fuel->total_amount;
            if ($amount > 0) {
                $this->createTransportJournalEntry(
                    reference: $fuel,
                    entryType: 'fuel_purchase',
                    linesConfig: [
                        [
                            'account_key' => 'fuel_expense',
                            'debit'       => $amount,
                            'credit'      => 0,
                            'description' => "Fuel — {$fuel->fuel_type} ({$fuel->quantity_liters}L)",
                        ],
                        [
                            'account_key' => 'cash',
                            'debit'       => 0,
                            'credit'      => $amount,
                            'description' => "Fuel paid — {$fuel->supplier_name}",
                        ],
                    ],
                    meta: [
                        'entry_date'    => $fuel->fuel_date,
                        'currency_id'   => $fuel->currency_id,
                        'exchange_rate' => 1,
                        'description'   => "Fuel purchase: {$fuel->vehicle?->vehicle_number}",
                    ]
                );
            }

            return $fuel->load($this->relations);
        });
    }


    public function update(Model $model, array $data): Model
    {
        return DB::transaction(function () use ($model, $data) {
            $this->reverseTransportJournalEntry($model, 'fuel_purchase');
            $model = parent::update($model, $data);
            $amount = (float) $model->total_amount;
            if ($amount > 0) {
                $this->createTransportJournalEntry(
                    reference: $model,
                    entryType: 'fuel_purchase',
                    linesConfig: [
                        ['account_key' => 'fuel_expense', 'debit' => $amount, 'credit' => 0],
                        ['account_key' => 'cash', 'debit' => 0, 'credit' => $amount],
                    ],
                    meta: [
                        'entry_date'  => $model->fuel_date,
                        'currency_id' => $model->currency_id,
                        'description' => "Fuel purchase (updated): {$model->vehicle?->vehicle_number}",
                    ]
                );
            }

            return $model->load($this->relations);
        });
    }


    public function delete(Model $model): bool
    {
        return DB::transaction(function () use ($model) {
            $this->reverseTransportJournalEntry($model, 'fuel_purchase');
            return parent::delete($model);
        });
    }

    public function getDropdownData(): array
    {
        return [
            'vehicles'   => Vehicle::active()->select('id', 'vehicle_number')->get()
                ->map(fn($v) => ['value' => (string)$v->id, 'label' => $v->vehicle_number])->values(),
            'drivers'    => Driver::active()->select('id', 'driver_name')->get()
                ->map(fn($d) => ['value' => (string)$d->id, 'label' => $d->driver_name])->values(),
            'trips'      => Trip::select('id', 'trip_number')->get()
                ->map(fn($t) => ['value' => (string)$t->id, 'label' => $t->trip_number])->values(),
            'currencies' => Currency::active()->select('id', 'code', 'name')->get()
                ->map(fn($c) => ['value' => (string)$c->id, 'label' => "{$c->code} - {$c->name}"])->values(),
        ];
    }
}