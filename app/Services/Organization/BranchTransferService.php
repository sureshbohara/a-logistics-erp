<?php

namespace App\Services\Organization;

use App\Models\Organization\{BranchTransfer, Branch};
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BranchTransferService extends BaseService
{
    protected array $searchable = ['transfer_number'];
    protected array $filterable = ['status', 'transfer_type', 'from_branch_id', 'to_branch_id'];
    protected array $relations  = ['fromBranch', 'toBranch', 'requestedBy'];

    protected function model(): string
    {
        return BranchTransfer::class;
    }

    public function create(array $data): \Illuminate\Database\Eloquent\Model
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'] ?? [];
            unset($data['items']);

            $data['transfer_number'] = $data['transfer_number'] ?? 'TRF-' . strtoupper(Str::random(8));
            $data['requested_by']    = Auth::id();
            $data['status']          = 'draft'; 

            $transfer = parent::create($data);

            if (!empty($items)) {
                $transfer->items()->createMany($items);
            }
            return $transfer->load('items');
        });
    }


    public function approve(BranchTransfer $transfer): BranchTransfer
    {
        $transfer->update([
            'status'      => 'approved',
            'approved_by' => Auth::id(),
            'approved_at' => now(),
        ]);
        return $transfer->refresh();
    }


    public function receive(BranchTransfer $transfer): BranchTransfer
    {
        $transfer->update([
            'status'        => 'received',
            'received_by'   => Auth::id(),
            'received_date' => now()->toDateString(),
        ]);
        return $transfer->refresh();
    }

    public function getDropdownData(): array
    {
        return [
            'branches' => Branch::active()->select('id', 'branch_name')->get(),
        ];
    }
}