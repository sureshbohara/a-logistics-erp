<?php

namespace App\Services\HR;

use App\Models\HR\Holiday;
use App\Services\BaseService;

class HolidayService extends BaseService
{
    protected array $searchable = ['holiday_name'];
    protected array $filterable = ['holiday_type', 'is_paid'];
    protected string $defaultSort = 'holiday_date';
    protected string $defaultDirection = 'asc';

    protected function model(): string
    {
        return Holiday::class;
    }
}