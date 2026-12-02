<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Auth\Tenant;

class WorkingHour extends Model
{
    use HasUuids;

    protected $fillable = [
        'tenant_id', 'day_of_week', 'start_time', 'end_time',
        'is_working_day', 'is_half_day',
    ];

    protected $casts = [
        'start_time' => 'string',
        'end_time'   => 'string',
        'is_working_day' => 'boolean',
        'is_half_day'    => 'boolean',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }


    public static function ensureForTenant(string $tenantId): void
    {
        $count = self::where('tenant_id', $tenantId)->count();
        if ($count >= 7) return;

        $existing = self::where('tenant_id', $tenantId)
            ->pluck('day_of_week')->toArray();

        $defaults = [
            'sunday'    => ['is_working_day' => false, 'start_time' => null, 'end_time' => null],
            'monday'    => ['is_working_day' => true,  'start_time' => '09:00:00', 'end_time' => '18:00:00'],
            'tuesday'   => ['is_working_day' => true,  'start_time' => '09:00:00', 'end_time' => '18:00:00'],
            'wednesday' => ['is_working_day' => true,  'start_time' => '09:00:00', 'end_time' => '18:00:00'],
            'thursday'  => ['is_working_day' => true,  'start_time' => '09:00:00', 'end_time' => '18:00:00'],
            'friday'    => ['is_working_day' => true,  'start_time' => '09:00:00', 'end_time' => '18:00:00'],
            'saturday'  => ['is_working_day' => false, 'start_time' => null, 'end_time' => null],
        ];

        foreach ($defaults as $day => $config) {
            if (!in_array($day, $existing)) {
                self::create(array_merge([
                    'tenant_id'   => $tenantId,
                    'day_of_week' => $day,
                ], $config));
            }
        }
    }


    public static function isTodayWorkingDay(string $tenantId): bool
    {
        $today = strtolower(now()->format('l'));

        return self::where('tenant_id', $tenantId)
            ->where('day_of_week', $today)
            ->value('is_working_day') ?? true;
    }


    public static function getTodayHours(string $tenantId): ?self
    {
        $today = strtolower(now()->format('l'));

        return self::where('tenant_id', $tenantId)
            ->where('day_of_week', $today)
            ->first();
    }


    public function standardHours(): float
    {
        if (!$this->start_time || !$this->end_time) return 0;

        $in  = \Carbon\Carbon::parse($this->start_time);
        $out = \Carbon\Carbon::parse($this->end_time);

        return round($in->diffInMinutes($out, true) / 60, 2);
    }
}