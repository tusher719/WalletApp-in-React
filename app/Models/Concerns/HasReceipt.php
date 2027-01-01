<?php

namespace App\Models\Concerns;

use App\Services\ReceiptService;

/** Something with a photo of its bill in `receipt_path`. The photo goes when it is deleted for good, but not while it can still be restored. */
trait HasReceipt
{
    protected static function bootHasReceipt(): void
    {
        static::deleted(function (self $item) {
            if (! method_exists($item, 'isForceDeleting') || $item->isForceDeleting()) {
                app(ReceiptService::class)->delete([$item->receipt_path]);
            }
        });
    }
}
