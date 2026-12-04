<?php

namespace App\Services\Approval;

use App\Models\Approval\ApprovalWorkflow;
use App\Services\BaseService;

class ApprovalWorkflowService extends BaseService
{
   
    protected array $searchable = [
        'workflow_name',
        'document_type',
    ];


    protected array $filterable = [
        'is_active',
        'document_type',
    ];

 
    protected array $relations = [
        'steps',
    ];


    protected function model(): string
    {
        return ApprovalWorkflow::class;
    }
}