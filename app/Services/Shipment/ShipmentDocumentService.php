<?php

namespace App\Services\Shipment;

use App\Models\Shipment\ShipmentDocument;
use App\Services\BaseService;

class ShipmentDocumentService extends BaseService
{
    protected array $filterable = ['shipment_id', 'document_type'];
    protected array $relations  = ['shipment'];

    protected function model(): string
    {
        return ShipmentDocument::class;
    }
}