<?php

namespace App\Models\Master;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Auth\Tenant;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class NumberSequence extends Model
{
    use HasUuids;

    protected $fillable = [
        'tenant_id', 'sequence_type', 'prefix', 'suffix', 
        'next_number', 'padding', 'reset_period', 'last_reset_date'
    ];

    protected $casts = [
        'next_number' => 'integer',
        'padding' => 'integer',
        'last_reset_date' => 'date',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

  
    public static function generate(string $tenantId, string $type): string
    {
        return DB::transaction(function () use ($tenantId, $type) {
            $sequence = self::where('tenant_id', $tenantId)
                ->where('sequence_type', $type)
                ->lockForUpdate() 
                ->first();

            if (!$sequence) {
                throw new \Exception("Number sequence not found for type: {$type}");
            }


            $now = Carbon::now();
            $shouldReset = false;

            if ($sequence->reset_period === 'yearly' && (!$sequence->last_reset_date || $sequence->last_reset_date->year !== $now->year)) {
                $shouldReset = true;
            } elseif ($sequence->reset_period === 'monthly' && (!$sequence->last_reset_date || $sequence->last_reset_date->format('Y-m') !== $now->format('Y-m'))) {
                $shouldReset = true;
            } elseif ($sequence->reset_period === 'daily' && (!$sequence->last_reset_date || !$sequence->last_reset_date->isToday())) {
                $shouldReset = true;
            }

            if ($shouldReset) {
                $sequence->next_number = 1;
                $sequence->last_reset_date = $now;
            }

  
            $paddedNumber = str_pad($sequence->next_number, $sequence->padding, '0', STR_PAD_LEFT);
            $documentNumber = ($sequence->prefix ?? '') . $paddedNumber . ($sequence->suffix ?? '');

   
            $sequence->increment('next_number');

            return $documentNumber;
        });
    }
}