<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Record;
use App\Models\RecordTemplate;
use App\Models\RecurringTransaction;
use App\Services\GoalService;
use App\Services\ReceiptService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AccountController extends Controller
{
    /** Up to this many days the chart has one point per day, above it one per month. */
    private const DAILY_LIMIT = 92;

    private ?Collection $held = null;

    /**
     * All accounts, archived ones included; the page filters them.
     */
    public function Index(Request $request)
    {
        $accounts = $this->withUsage(Account::where('user_id', auth()->id()))->latest('id')->get();

        return Inertia::render('wallets/Account/Index', [
            'accounts' => $accounts->map(fn ($account) => $this->present($account)),
            'showArchived' => $request->boolean('show_archived'),
        ]);
    }

    public function Store(Request $request)
    {
        $data = $this->validated($request);
        $data['user_id'] = auth()->id();
        $data['slug'] = Str::slug($data['name']) . '-' . auth()->id() . '-' . uniqid();

        Account::create($data);

        return redirect()->route('account.index')->with('success', 'Account created successfully');
    }

    /**
     * One account with its balance over time and its transactions.
     */
    public function Show($slug, Request $request)
    {
        $request->validate([
            'start_date' => 'nullable|date|after_or_equal:2000-01-01',
            'end_date' => 'nullable|date|before_or_equal:2100-01-01|after_or_equal:start_date',
        ]);

        $account = $this->withUsage(Account::where('user_id', auth()->id())->where('slug', $slug))->firstOrFail();
        $end = Carbon::parse($request->input('end_date') ?: now())->toDateString();
        $start = Carbon::parse($request->input('start_date') ?: Carbon::parse($end)->subMonthsNoOverflow(6))->toDateString();
        $start = min($start, $end);

        $days = (int) Carbon::parse($start)->diffInDays(Carbon::parse($end)) + 1;
        $before = $this->movements($account->id, Carbon::parse($start)->subDays($days)->toDateString(), Carbon::parse($start)->subDay()->toDateString());
        $points = $this->history($account, $start, $end);

        $records = $this->recordsOf($account->id)
            ->with(['account:id,name', 'toAccount:id,name', 'category:id,name,category_icon,color', 'subcategory:id,name'])
            ->whereBetween('transaction_date', [$start, $end])
            ->orderByDesc('transaction_date')->orderByDesc('transaction_time')->orderByDesc('id')
            ->paginate(20)->withQueryString()
            ->through(function ($record) use ($account) {
                [$in, $out] = $this->movement($record, $account->id);

                return [
                    'id' => $record->id,
                    'type' => $record->type,
                    'date' => Carbon::parse($record->transaction_date)->toDateString(),
                    'change' => round($in - $out, 2),
                    'note' => $record->note,
                    'category' => $record->category?->name,
                    'subcategory' => $record->subcategory?->name,
                    'icon' => $record->category?->category_icon,
                    'color' => $record->category?->color,
                    'from' => $record->account?->name,
                    'to' => $record->toAccount?->name,
                    'incoming' => $record->type === 'transfer' && $record->account_id !== $account->id,
                ];
            });

        return Inertia::render('wallets/Account/Details', [
            'account' => $this->present($account),
            'records' => $records,
            'points' => $points,
            'totals' => ['in' => round(array_sum(array_column($points, 'in')), 2), 'out' => round(array_sum(array_column($points, 'out')), 2)],
            'before' => [
                'in' => round($before->sum(fn ($record) => $this->movement($record, $account->id)[0]), 2),
                'out' => round($before->sum(fn ($record) => $this->movement($record, $account->id)[1]), 2),
            ],
            'range' => ['start' => $start, 'end' => $end],
        ]);
    }

    /**
     * The slug stays the same after a rename, so that open pages and saved links keep working.
     */
    public function Update(Request $request, $slug)
    {
        $account = $this->find($slug);
        $account->update($this->validated($request, $account));

        return redirect()->back()->with('success', 'Account updated successfully');
    }

    /**
     * Archives an account. An account that is already archived is deleted for good,
     * and the database deletes its transactions, templates and recurring transactions with it.
     */
    public function Destroy($slug)
    {
        $account = $this->find($slug);

        if ($account->isArchived()) {
            // The database deletes the transactions without telling us, so their photos go here.
            $photos = Record::withTrashed()->where('account_id', $account->id)->whereNotNull('receipt_path')->pluck('receipt_path');
            $account->delete();
            app(ReceiptService::class)->delete($photos);

            return redirect()->route('account.index', ['show_archived' => 1])->with('success', 'Account permanently deleted');
        }

        $account->update(['status' => 'archive']);

        return redirect()->route('account.index')->with('success', 'Account archived successfully');
    }

    private function find(string $slug): Account
    {
        return Account::where('user_id', auth()->id())->where('slug', $slug)->firstOrFail();
    }

    private function validated(Request $request, ?Account $account = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('accounts')->where('user_id', auth()->id())->ignore($account?->id)],
            'color' => ['nullable', 'string', 'regex:/^#[0-9a-fA-F]{6}$/D'],
            'account_type' => 'required|in:cash,bank,card,mobile,investment,other',
            // A card or an overdrawn account can be below zero.
            'amount' => 'required|numeric|between:-9999999999999,9999999999999',
            'currency' => 'required|string|max:10',
            'icon' => 'nullable|string|max:50',
            'status' => ['required', Rule::in($account ? ['active', 'inactive', 'archive'] : ['active', 'inactive'])],
        ], [
            'name.unique' => 'You already have an account with this name. It may be archived.',
        ]);
    }

    private function withUsage($query)
    {
        return $query->withCount(['records', 'transfersIn'])
            ->withMax('records', 'transaction_date')
            ->withMax('transfersIn', 'transaction_date')
            ->addSelect([
                'templates_count' => RecordTemplate::selectRaw('COUNT(*)')->whereColumn('account_id', 'accounts.id'),
                'recurring_count' => RecurringTransaction::selectRaw('COUNT(*)')->whereColumn('account_id', 'accounts.id'),
            ]);
    }

    private function held(): Collection
    {
        return $this->held ??= GoalService::held(auth()->id());
    }

    private function present(Account $account): array
    {
        $lastUsed = max($account->records_max_transaction_date, $account->transfers_in_max_transaction_date);

        return [
            ...$account->only(['id', 'name', 'slug', 'account_type', 'currency', 'color', 'icon', 'status']),
            'amount' => (float) $account->amount,
            // The part of it that lies in goals.
            'saved' => (float) $this->held()->get($account->id, 0),
            'transactions' => $account->records_count + $account->transfers_in_count,
            'last_used' => $lastUsed ? substr($lastUsed, 0, 10) : null,
            // What the database deletes together with the account.
            'owned' => [
                'transactions' => $account->records_count,
                'templates' => (int) $account->templates_count,
                'recurring' => (int) $account->recurring_count,
            ],
        ];
    }

    /** Completed records that changed the balance of this account. */
    private function recordsOf(int $accountId)
    {
        return Record::where('user_id', auth()->id())
            ->where('status', 'completed')
            ->where(fn ($query) => $query->where('account_id', $accountId)->orWhere('to_account_id', $accountId));
    }

    private function movements(int $accountId, string $start, ?string $end = null)
    {
        return $this->recordsOf($accountId)
            ->where('transaction_date', '>=', $start)
            ->when($end, fn ($query) => $query->where('transaction_date', '<=', $end))
            ->toBase()
            ->get(['type', 'amount', 'transfer_fee', 'account_id', 'to_account_id', 'transaction_date']);
    }

    /**
     * Money in and out of one account, by the same rules as RecordService::updateAccountBalances().
     *
     * @return array{0: float, 1: float}
     */
    private function movement(object $record, int $accountId): array
    {
        $amount = (float) $record->amount;
        $in = $out = 0.0;

        if ((int) $record->account_id === $accountId) {
            if ($record->type === 'income') {
                $in += $amount;
            } else {
                $out += $amount + (float) $record->transfer_fee;
            }
        }
        if ($record->type === 'transfer' && (int) $record->to_account_id === $accountId) {
            $in += $amount;
        }

        return [$in, $out];
    }

    /**
     * Money in, money out and closing balance for each day or month.
     *
     * Balances are not stored per day, so they are worked out backwards from the current one.
     * Records dated in the future have already changed it, so they count as today.
     */
    private function history(Account $account, string $start, string $end): array
    {
        $today = now()->toDateString();
        $daily = Carbon::parse($start)->diffInDays(Carbon::parse($end)) < self::DAILY_LIMIT;

        $points = [];
        for ($date = Carbon::parse($start); $date->toDateString() <= $end; $daily ? $date->addDay() : $date->startOfMonth()->addMonth()) {
            $points[$date->format($daily ? 'Y-m-d' : 'Y-m')] = ['in' => 0.0, 'out' => 0.0];
        }

        $changes = [];
        foreach ($this->movements($account->id, min($start, $today)) as $record) {
            [$in, $out] = $this->movement($record, $account->id);
            $date = substr($record->transaction_date, 0, 10);
            if ($date >= $start && $date <= $end) {
                $key = $daily ? $date : substr($date, 0, 7);
                $points[$key]['in'] += $in;
                $points[$key]['out'] += $out;
            }
            $counted = min($date, $today);
            $changes[$counted] = ($changes[$counted] ?? 0) + $in - $out;
        }
        krsort($changes);

        // From the newest point to the oldest, undoing every change made after it.
        $balance = (float) $account->amount;
        $result = [];
        foreach (array_reverse($points, true) as $key => $point) {
            $closing = $daily ? $key : min(Carbon::parse($key . '-01')->endOfMonth()->toDateString(), $end);
            while ($changes && array_key_first($changes) > $closing) {
                $balance -= array_shift($changes);
            }
            $future = ($daily ? $key : $key . '-01') > $today;
            $result[] = [
                'date' => $key,
                'in' => round($point['in'], 2),
                'out' => round($point['out'], 2),
                'balance' => $future ? null : round($balance, 2),
            ];
        }

        return array_reverse($result);
    }
}
