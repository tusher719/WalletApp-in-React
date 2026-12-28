<?php

namespace App\Services;

use App\Models\RecurringTransaction;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class RecurringService
{
    /** Someone back after years should not wait for thousands of records at once. The rest follows on the next page. */
    private const MOST_AT_ONCE = 100;

    public function __construct(private RecordService $records)
    {
    }

    /** Adds what is due and allowed to be added by itself, each with its own date. Returns how many. */
    public function addDue(?int $userId = null): int
    {
        $ids = RecurringTransaction::where('status', 'active')
            ->where('auto_create', true)
            ->where('next_occurrence', '<=', now()->endOfDay())
            ->when($userId, fn ($query) => $query->where('user_id', $userId))
            // Money can't go in or out of an account that is no longer used. It waits on the page instead.
            ->whereHas('account', fn ($query) => $query->where('status', 'active'))
            ->pluck('id');

        $added = 0;
        foreach ($ids as $id) {
            $added += DB::transaction(function () use ($id) {
                $item = RecurringTransaction::lockForUpdate()->find($id);
                $count = 0;
                while ($item && $this->isDue($item) && $count < self::MOST_AT_ONCE) {
                    $this->record($item, $item->next_occurrence);
                    $this->moveOn($item);
                    $count++;
                }

                return $count;
            });
        }

        return $added;
    }

    /**
     * Adds or skips the one that is next. `$due` is the day the user saw:
     * after a second click, or in an old tab, it no longer matches and nothing happens.
     */
    public function settle(RecurringTransaction $recurring, string $due, bool $add): bool
    {
        return DB::transaction(function () use ($recurring, $due, $add) {
            $item = RecurringTransaction::lockForUpdate()->findOrFail($recurring->id);
            if ($item->status !== 'active' || $item->next_occurrence->toDateString() !== $due) {
                return false;
            }
            if ($add) {
                $this->record($item, $item->next_occurrence->min(today()));
            }
            $this->moveOn($item, $add);

            return true;
        });
    }

    /** What waits for the user, and what comes in the next 30 days. Null for someone who has none. */
    public function upcoming(int $userId): ?array
    {
        $items = RecurringTransaction::where('user_id', $userId)->where('status', 'active')
            ->with(['category:id,name,category_icon,color', 'account:id,name'])
            ->orderBy('next_occurrence')->orderBy('id')->get();
        if ($items->isEmpty()) {
            return null;
        }
        $soon = $items->filter(fn ($item) => $item->next_occurrence->lte(today()->addDays(30)));

        return [
            'due' => $items->filter(fn ($item) => $this->isDue($item))->count(),
            'count' => $soon->count(),
            'items' => $soon->take(6)->map(fn ($item) => [
                'id' => $item->id,
                'name' => $item->name,
                'type' => $item->type,
                'amount' => (float) $item->amount,
                'date' => $item->next_occurrence->toDateString(),
                'icon' => $item->category?->category_icon,
                'color' => $item->category?->color,
                'account' => $item->account?->name,
            ])->values(),
        ];
    }

    /** The expenses that still have to be paid up to and including a day, late ones too. */
    public function billsUntil(int $userId, Carbon $day): float
    {
        $total = 0;
        foreach (RecurringTransaction::where('user_id', $userId)->where('status', 'active')->where('type', 'expense')->where('next_occurrence', '<=', $day->copy()->endOfDay())->get() as $item) {
            $date = $item->next_occurrence;
            while ($date->lte($day) && ! ($item->end_date && $date->gt($item->end_date))) {
                $total += (float) $item->amount;
                $date = $item->occurrenceAfter($date);
            }
        }

        return $total;
    }

    public function isDue(RecurringTransaction $item): bool
    {
        return $item->status === 'active' && $item->next_occurrence->lte(today());
    }

    private function record(RecurringTransaction $item, Carbon $date): void
    {
        $this->records->createRecord([
            'user_id' => $item->user_id,
            'type' => $item->type,
            'amount' => $item->amount,
            'account_id' => $item->account_id,
            'category_id' => $item->category_id,
            'subcategory_id' => $item->subcategory_id,
            'transaction_date' => $date->toDateString(),
            'transaction_time' => $date->isToday() ? now()->format('H:i:s') : '09:00:00',
            'note' => $item->note ?: $item->name,
            'status' => 'completed',
            'is_recurring' => true,
            'recurring_frequency' => $item->frequency,
        ]);
    }

    private function moveOn(RecurringTransaction $item, bool $added = true): void
    {
        $next = $item->occurrenceAfter($item->next_occurrence);
        $item->update([
            'last_occurrence' => $added ? $item->next_occurrence : $item->last_occurrence,
            'next_occurrence' => $next,
            'status' => $item->end_date && $next->gt($item->end_date) ? 'completed' : 'active',
        ]);
    }
}
