<?php

namespace App\Services\Customs;

use App\Models\Customs\GoodsRelease;
use App\Services\BaseService;

class GoodsReleaseService extends BaseService
{
    protected array $filterable = ['customs_case_id'];
    protected array $relations  = ['customsCase', 'releasedBy'];

    protected function model(): string
    {
        return GoodsRelease::class;
    }
}