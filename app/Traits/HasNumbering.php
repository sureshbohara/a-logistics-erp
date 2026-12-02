<?php

namespace App\Traits;

use App\Models\Master\NumberSequence;

trait HasNumbering
{
    protected function sequenceDocumentType(): string
    {
        return method_exists($this, 'getSequenceDocumentType')
            ? $this->getSequenceDocumentType()
            : strtolower(class_basename($this));
    }

    public function generateNumber(string $field, ?string $prefix = null): string
    {
        $tenantId = $this->tenant_id ?? auth()->user()?->tenant_id;
        $sequence = NumberSequence::where('tenant_id', $tenantId)
            ->where('document_type', $this->sequenceDocumentType())
            ->where('is_active', true)
            ->first();

        return $sequence?->generateNext()
            ?? $this->fallbackNumber($field, $prefix);
    }

    protected function fallbackNumber(string $field, ?string $prefix): string
    {
        $prefix = $prefix ?? strtoupper(substr($this->sequenceDocumentType(), 0, 2));
        $count = static::withoutGlobalScope('tenant_isolation')
            ->where('tenant_id', $this->tenant_id)
            ->count() + 1;
        return sprintf('%s-%s-%05d', $prefix, now()->format('Y'), $count);
    }
}