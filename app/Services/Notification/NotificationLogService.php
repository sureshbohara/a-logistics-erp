<?php

namespace App\Services\Notification;

use App\Models\Notification\NotificationLog;
use App\Services\BaseService;

class NotificationLogService extends BaseService
{
    protected array $searchable = ['recipient', 'subject'];
    protected array $filterable = ['status', 'channel'];
    protected array $relations  = ['user'];
    protected string $defaultSort = 'created_at';

    protected function model(): string
    {
        return NotificationLog::class;
    }
}