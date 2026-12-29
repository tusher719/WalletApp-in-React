<?php

namespace App\Services;

use App\Models\Budget;
use App\Models\BudgetAlert;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Cache;

/** Tells which budgets are close to their limit or over it. The amounts are only counted again after something was saved, or on a new day. */
class BudgetAlerts
{
    public function __construct(private BudgetService $budgets) {}

    /** Call this after anything that can change what was spent. */
    public static function outdated(int $userId): void
    {
        Cache::forget("budget-alerts:{$userId}");
    }

    public function for(User $user): array
    {
        if (! Cache::has("budget-alerts:{$user->id}")) {
            $this->refresh($user);
            Cache::put("budget-alerts:{$user->id}", true, now()->endOfDay());
        }

        return $this->ofUser($user)->with('budget:id,name')->latest('updated_at')->latest('id')->get()->map(fn (BudgetAlert $alert) => [
            'id' => $alert->id,
            'budget_id' => $alert->budget_id,
            'name' => $alert->budget->name,
            'state' => $alert->state,
            'amount' => (float) $alert->amount,
            'spent' => (float) $alert->spent,
            'unread' => $alert->read_at === null,
        ])->all();
    }

    public function markRead(User $user): void
    {
        $this->ofUser($user)->whereNull('read_at')->toBase()->update(['read_at' => now()]);
    }

    private function ofUser(User $user): Builder
    {
        return BudgetAlert::whereIn('budget_id', Budget::where('user_id', $user->id)->select('id'));
    }

    private function refresh(User $user): void
    {
        $current = [];
        foreach (Budget::with(['categories', 'subcategories', 'tags', 'accounts'])->where('user_id', $user->id)->where('status', 'active')->get() as $budget) {
            $data = $this->budgets->formatBudgetData($budget, now());
            if ($data['state'] !== 'near' && ! ($data['state'] === 'over' && $budget->overspent_alert)) {
                continue;
            }

            $alert = BudgetAlert::firstOrNew(['budget_id' => $budget->id]);
            $samePeriod = $alert->exists && substr($alert->period_start, 0, 10) === $data['current_period_start'];
            // Going from close to over is news. Going back from over to close is not.
            if (! $samePeriod || ($data['state'] === 'over' && $alert->state !== 'over')) {
                $alert->read_at = null;
            }
            $alert->fill(['period_start' => $data['current_period_start'], 'state' => $data['state'], 'amount' => $data['amount'], 'spent' => $data['spent']])->save();
            $current[] = $budget->id;
        }

        $this->ofUser($user)->whereNotIn('budget_id', $current)->delete();
    }
}
