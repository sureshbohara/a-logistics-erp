<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\HasTenantAndAudit;

/**
 * Class PayrollItemComponent
 *
 * Individual salary component breakdown within a payroll item.
 *
 * @package App\Models\HR
 */
class PayrollItemComponent extends Model
{
    use HasUuids;
    use HasTenantAndAudit;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'tenant_id',
        'payroll_item_id',
        'salary_component_id',
        'component_name',
        'component_type',
        'amount',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'amount'         => 'decimal:2',
        'component_type' => 'string',
    ];

    /**
     * Get the payroll item.
     *
     * @return BelongsTo
     */
    public function payrollItem(): BelongsTo
    {
        return $this->belongsTo(PayrollItem::class);
    }

    /**
     * Get the salary component.
     *
     * @return BelongsTo
     */
    public function salaryComponent(): BelongsTo
    {
        return $this->belongsTo(SalaryComponent::class);
    }
}