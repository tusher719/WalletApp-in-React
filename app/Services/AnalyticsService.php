<?php

namespace App\Services;

use App\Models\Account;
use App\Models\Record;
use App\Models\User;
use App\Models\WalletCat;
use App\Models\WalletSubCat;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/** The figures of the Analytics page. Only completed income and expenses count; transfers move money and are neither. */
class AnalyticsService
{
    /** The chosen period and up to three of the same length before it. */
    private const PERIODS = 4;

    private const NATURES = ['must', 'need', 'want', 'none'];

    public function __construct(private RecordService $records) {}

    /** @param  array  $filters  the filters of the Records page; start_date and end_date must be set */
    public function report(array $filters, int $userId): array
    {
        $start = Carbon::parse($filters['start_date'])->startOfDay();
        $end = Carbon::parse($filters['end_date'])->startOfDay();
        $periods = $this->periods($start, $end, $userId);
        $rows = $this->rows($filters, $periods, $userId);
        $sum = fn (int $period, string $type) => round($rows->where('period', $period)->where('type', $type)->sum('total'), 2);

        return [
            'periods' => $periods,
            'summary' => array_map(fn ($period) => ['income' => $sum($period, 'income'), 'expense' => $sum($period, 'expense')], array_keys($periods)),
            'records' => (int) $rows->where('period', 0)->sum('records'),
            'flow' => $this->flow($rows->where('period', 0), $start, $end),
            'nature' => $this->nature($rows->where('type', 'expense')),
            'days' => (object) $rows->where('period', 0)->where('type', 'expense')->groupBy('date')->map(fn ($day) => round($day->sum('total'), 2))->all(),
            'balance' => $this->balance($filters, $start, $end, $userId),
            'categories' => [
                'income' => $this->categories($rows->where('type', 'income'), count($periods)),
                'expense' => $this->categories($rows->where('type', 'expense'), count($periods)),
            ],
        ];
    }

    /** Newest first. Periods from before the first record are left out: they would only be empty columns. */
    private function periods(Carbon $start, Carbon $end, int $userId): array
    {
        $first = Record::where('user_id', $userId)->where('status', 'completed')->whereIn('type', ['income', 'expense'])->min('transaction_date');
        // Months differ in length, so whole months move by months and not by days. The date picker does the same.
        $months = $start->day === 1 && $end->isLastOfMonth() ? ($end->year - $start->year) * 12 + $end->month - $start->month + 1 : 0;
        $days = (int) $start->diffInDays($end) + 1;

        $periods = [];
        for ($back = 0; $back < self::PERIODS; $back++) {
            $from = $months ? $start->copy()->subMonthsNoOverflow($months * $back) : $start->copy()->subDays($days * $back);
            $to = $months ? $from->copy()->addMonthsNoOverflow($months - 1)->endOfMonth()->startOfDay() : $end->copy()->subDays($days * $back);
            if ($back > 0 && (! $first || $to->toDateString() < substr($first, 0, 10))) {
                break;
            }
            $periods[] = ['from' => $from->toDateString(), 'to' => $to->toDateString()];
        }

        return $periods;
    }

    /** One row for each day, type, category and subcategory, with the number of the period it is in. */
    private function rows(array $filters, array $periods, int $userId): Collection
    {
        $filters = [...$filters, 'type' => '', 'status' => 'completed', 'start_date' => end($periods)['from'], 'end_date' => $periods[0]['to']];

        $rows = $this->records->filteredQuery($filters, $userId)
            ->whereIn('type', ['income', 'expense'])
            ->selectRaw('transaction_date as date, type, category_id, subcategory_id, SUM(amount) as total, COUNT(*) as records')
            ->groupBy('transaction_date', 'type', 'category_id', 'subcategory_id')
            ->toBase()->get();

        $subcategories = WalletSubCat::whereIn('id', $rows->pluck('subcategory_id')->filter()->unique())->get()->keyBy('id');
        $categories = WalletCat::whereIn('id', $rows->pluck('category_id')->unique())->get()->keyBy('id');

        return $rows->map(function ($row) use ($periods, $categories, $subcategories) {
            $row->date = substr($row->date, 0, 10);
            $row->total = (float) $row->total;
            $row->records = (int) $row->records;
            $row->period = array_find_key($periods, fn ($period) => $row->date >= $period['from']);
            $row->category = $categories->get($row->category_id);
            $row->subcategory = $subcategories->get($row->subcategory_id);
            // A subcategory's own nature comes first, then the one of its category.
            $nature = $row->subcategory?->nature ?? 'none';
            $row->nature = $nature !== 'none' ? $nature : ($row->category?->category_nature ?? 'none');

            return $row;
        });
    }

    /** Income and expenses by day, week or month, whichever gives a readable number of bars. */
    private function flow(Collection $rows, Carbon $start, Carbon $end): array
    {
        $days = (int) $start->diffInDays($end) + 1;
        $unit = $days <= 62 ? 'day' : ($days <= 186 ? 'week' : 'month');
        $byDay = $rows->groupBy('date');

        $points = [];
        for ($from = $start->copy(); $from->lte($end); $from = $to->copy()->addDay()) {
            $to = match ($unit) {
                'day' => $from->copy(),
                'week' => $from->copy()->startOfWeek(User::weekStart())->addDays(6),
                'month' => $from->copy()->endOfMonth()->startOfDay(),
            };
            $to = $to->min($end);
            $point = ['from' => $from->toDateString(), 'to' => $to->toDateString(), 'income' => 0.0, 'expense' => 0.0];
            for ($day = $from->copy(); $day->lte($to); $day->addDay()) {
                foreach ($byDay->get($day->toDateString(), []) as $row) {
                    $point[$row->type] += $row->total;
                }
            }
            $points[] = $point;
        }

        return ['unit' => $unit, 'points' => $points];
    }

    /** What had to be paid and what was a choice, with the categories that cost the most in each. */
    private function nature(Collection $expenses): array
    {
        return array_map(function ($nature) use ($expenses) {
            $rows = $expenses->where('nature', $nature);
            $now = $rows->where('period', 0);

            return [
                'nature' => $nature,
                'total' => round($now->sum('total'), 2),
                'previous' => round($rows->where('period', 1)->sum('total'), 2),
                'categories' => $now->groupBy('category_id')
                    ->map(fn ($group) => ['name' => $group[0]->category?->name ?? 'No category', 'total' => round($group->sum('total'), 2)])
                    ->sortByDesc('total')->values()->all(),
            ];
        }, self::NATURES);
    }

    /** The categories of one type with a total for each period, the largest of the chosen period first. */
    private function categories(Collection $rows, int $periods): array
    {
        $totals = fn (Collection $group) => array_map(fn ($period) => round($group->where('period', $period)->sum('total'), 2), range(0, $periods - 1));
        $order = fn (Collection $items) => $items->sortByDesc(fn ($item) => [$item['totals'][0], array_sum($item['totals'])])->values()->all();

        return $order($rows->groupBy('category_id')->map(function ($group, $id) use ($totals, $order) {
            $category = $group[0]->category;
            $parts = $group->groupBy(fn ($row) => $row->subcategory ? $row->subcategory_id : 0)->map(fn ($part, $sub) => [
                'id' => (int) $sub,
                'name' => $part[0]->subcategory?->name ?? 'No subcategory',
                'totals' => $totals($part),
            ]);

            return [
                'id' => (int) $id,
                'name' => $category?->name ?? 'No category',
                'icon' => $category?->category_icon,
                'color' => $category?->color,
                'totals' => $totals($group),
                'subcategories' => $parts->keys()->all() === [0] ? [] : $order($parts),
            ];
        }));
    }

    /** The balance of the chosen accounts, or of all active ones. No other filter applies: a balance has no category. */
    private function balance(array $filters, Carbon $start, Carbon $end, int $userId): ?array
    {
        $chosen = $filters['account_id'] ?? [];
        $chosen = array_filter(is_array($chosen) ? $chosen : explode(',', $chosen));
        $accounts = Account::where('user_id', $userId)
            ->when($chosen, fn ($query) => $query->whereIn('id', $chosen), fn ($query) => $query->where('status', 'active'))
            ->get(['id', 'amount']);
        $last = $end->copy()->min(today());
        if ($accounts->isEmpty() || $last->lt($start)) {
            return null;
        }

        // Every day, or every month in a very long period.
        $daily = $start->diffInDays($last) <= 400;
        $dates = [];
        for ($day = $start->copy(); $day->lt($last); $daily ? $day->addDay() : $day->addMonthNoOverflow()) {
            $dates[] = $daily ? $day->toDateString() : $day->copy()->endOfMonth()->startOfDay()->min($last)->toDateString();
        }
        $dates = array_values(array_unique([...$dates, $last->toDateString()]));
        $before = $start->copy()->subDay()->toDateString();
        $closing = BalanceHistory::closing($userId, $accounts->pluck('id')->all(), (float) $accounts->sum('amount'), [$before, ...$dates]);

        return [
            'opening' => $closing[$before],
            'points' => array_map(fn ($date) => ['date' => $date, 'balance' => $closing[$date]], $dates),
        ];
    }
}
