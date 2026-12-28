<?php

namespace App\Services;

use Illuminate\Support\Collection;

/**
 * Splits a budget's transactions by category, subcategory, tag or account, largest first.
 */
class BudgetBreakdownService
{
    public function all(Collection $transactions): array
    {
        return [
            'categories' => $this->split($transactions, fn ($record) => [$record->category], 'category_icon', 'No category'),
            'subcategories' => $this->split($transactions, fn ($record) => [$record->subcategory], 'subcat_icon', 'No subcategory'),
            // One transaction can have several tags, and counts for each of them.
            'tags' => $this->split($transactions, fn ($record) => $record->tags, 'icon', 'No tag'),
            'accounts' => $this->split($transactions, fn ($record) => [$record->account], 'icon', 'No account'),
        ];
    }

    private function split(Collection $transactions, callable $itemsOf, string $icon, string $none): array
    {
        $total = (float) $transactions->sum('amount');
        $slices = [];
        $rest = ['id' => 0, 'name' => $none, 'color' => null, 'icon' => null, 'amount' => 0.0, 'records' => []];

        foreach ($transactions as $record) {
            $items = collect($itemsOf($record))->filter();

            if ($items->isEmpty()) {
                $rest['amount'] += (float) $record->amount;
                $rest['records'][] = $record->id;
            }

            foreach ($items as $item) {
                $slices[$item->id] ??= ['id' => $item->id, 'name' => $item->name, 'color' => $item->color, 'icon' => $item->{$icon}, 'amount' => 0.0, 'records' => []];
                $slices[$item->id]['amount'] += (float) $record->amount;
                $slices[$item->id]['records'][] = $record->id;
            }
        }

        if (! $slices) {
            return [];
        }

        // What has none comes last, so that the parts add up to everything spent.
        return collect($slices)
            ->sortByDesc('amount')
            ->when($rest['records'], fn ($all) => $all->push($rest))
            ->map(fn ($slice) => [...$slice, 'amount' => round($slice['amount'], 2), 'percentage' => $total > 0 ? round($slice['amount'] / $total * 100, 1) : 0])
            ->values()
            ->all();
    }
}
