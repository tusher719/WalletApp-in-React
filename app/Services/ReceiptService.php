<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Photos of bills. They are on the private disk, in a folder for each user, so every one of them is asked for through a controller. */
class ReceiptService
{
    /** The browser makes them smaller first, see shrinkImage(). */
    public const RULES = [
        'receipt' => ['nullable', 'image', 'mimes:jpg,png,webp', 'max:4096', 'dimensions:max_width=6000,max_height=6000'],
        'remove_receipt' => ['boolean'],
    ];

    /** Keeps the photo that was sent, or takes the old one away when that is asked. Call it last in the transaction, when nothing else can fail. */
    public function change(Model $item, Request $request, int $userId): void
    {
        $photo = $request->file('receipt');
        if (! $photo && ! $request->boolean('remove_receipt')) {
            return;
        }

        $path = $photo?->store($this->folder($userId), 'local');
        if ($path === false) {
            throw ValidationException::withMessages(['receipt' => 'The photo could not be saved. Please try again.']);
        }
        $old = $item->receipt_path;
        $item->forceFill(['receipt_path' => $path])->save();
        $this->delete([$old]);
    }

    /** Waits for the end of a transaction, because a file can't be brought back. */
    public function delete(iterable $paths): void
    {
        $paths = collect($paths)->filter()->values()->all();
        if ($paths) {
            DB::afterCommit(fn () => Storage::disk('local')->delete($paths));
        }
    }

    public function folder(int $userId): string
    {
        return "receipts/{$userId}";
    }

    /** The address changes with every new photo, so that the browser may keep this one. Null without a photo. */
    public function url(string $route, array $parameters, ?string $path): ?string
    {
        return $path ? route($route, [...$parameters, 'v' => substr(md5($path), 0, 8)], false) : null;
    }

    public function response(?string $path): StreamedResponse
    {
        abort_unless($path && Storage::disk('local')->exists($path), 404);

        return Storage::disk('local')->response($path, null, [
            'Cache-Control' => 'private, max-age=604800',
            'X-Content-Type-Options' => 'nosniff',
            'X-Robots-Tag' => 'noindex',
        ]);
    }
}
