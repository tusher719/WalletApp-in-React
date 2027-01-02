<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ReceiptService;
use App\Services\SplitFriendService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use ZipArchive;

/** Everything a user has entered, as one ZIP: a CSV for each kind to read, and backup.json with every column. */
class DataDownloadController extends Controller
{
    public function __invoke(Request $request): BinaryFileResponse
    {
        $user = $request->user();
        $file = tempnam(sys_get_temp_dir(), 'wallet');
        $zip = new ZipArchive;
        abort_unless($zip->open($file, ZipArchive::OVERWRITE) === true, 500, 'The download could not be made.');

        foreach ($this->sheets($user->id) as $name => $rows) {
            $zip->addFromString("{$name}.csv", $this->csv($rows));
        }
        $zip->addFromString('backup.json', json_encode($this->backup($user), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE));
        foreach (['photo', 'cover'] as $kind) {
            $path = $user->{"{$kind}_path"};
            if ($path && Storage::disk('local')->exists($path)) {
                $zip->addFromString($kind.'.'.pathinfo($path, PATHINFO_EXTENSION), Storage::disk('local')->get($path));
            }
        }
        // Under the same names as `receipt_path` and `photo_path` in the backup.
        foreach ([app(ReceiptService::class), app(SplitFriendService::class)] as $service) {
            foreach (Storage::disk('local')->files($service->folder($user->id)) as $path) {
                $zip->addFile(Storage::disk('local')->path($path), $path);
            }
        }
        $zip->close();

        return response()
            ->download($file, 'wallet-app-'.now()->toDateString().'.zip', ['Content-Type' => 'application/zip'])
            ->deleteFileAfterSend();
    }

    private function sheets(int $id): array
    {
        $names = fn (string $pivot, string $key, string $table, string $owner, string $ownerKey) => "(select group_concat(n.name separator ', ') from {$pivot} p join {$table} n on n.id = p.{$key} where p.{$ownerKey} = {$owner}.id)";

        return [
            'accounts' => DB::table('accounts')->where('user_id', $id)->orderBy('name')
                ->get(['name', 'account_type as type', 'amount as balance', 'currency', 'status', 'created_at']),
            'records' => DB::table('records as r')->where('r.user_id', $id)->whereNull('r.deleted_at')
                ->leftJoin('accounts as a', 'a.id', '=', 'r.account_id')
                ->leftJoin('accounts as t', 't.id', '=', 'r.to_account_id')
                ->leftJoin('wallet_cats as c', 'c.id', '=', 'r.category_id')
                ->leftJoin('wallet_sub_cats as s', 's.id', '=', 'r.subcategory_id')
                ->orderBy('r.transaction_date')->orderBy('r.id')
                ->select(['r.transaction_date as date', 'r.transaction_time as time', 'r.type', 'r.amount', 'r.transfer_fee', 'a.name as account', 't.name as to_account', 'c.name as category', 's.name as subcategory'])
                ->selectRaw($names('record_tag', 'tag_id', 'tags', 'r', 'record_id').' as tags')
                ->addSelect(['r.payment_method', 'r.reference_number', 'r.status', 'r.note'])
                ->get(),
            'budgets' => DB::table('budgets as b')->where('b.user_id', $id)->orderBy('b.name')
                ->select(['b.name', 'b.amount', 'b.period', 'b.start_date', 'b.end_date', 'b.status'])
                ->selectRaw($names('budget_categories', 'category_id', 'wallet_cats', 'b', 'budget_id').' as categories')
                ->selectRaw($names('budget_accounts', 'account_id', 'accounts', 'b', 'budget_id').' as accounts')
                ->selectRaw($names('budget_tags', 'tag_id', 'tags', 'b', 'budget_id').' as tags')
                ->get(),
            'goals' => DB::table('goal_entries as e')->join('goals as g', 'g.id', '=', 'e.goal_id')->leftJoin('accounts as a', 'a.id', '=', 'e.account_id')->where('g.user_id', $id)
                ->orderBy('g.name')->orderBy('e.entry_date')->orderBy('e.id')
                ->get(['g.name as goal', 'g.target', 'g.target_date', 'g.status', 'e.entry_date as date', 'e.amount', 'a.name as account', 'e.note']),
            'loans' => DB::table('transaction_histories as h')->join('transactions as p', 'p.id', '=', 'h.transaction_id')->where('p.user_id', $id)
                ->orderBy('p.name')->orderBy('h.date')
                ->get(['p.name as person', 'h.date', 'h.time', 'h.type', 'h.amount', 'h.charge', 'h.payment_method', 'h.transaction_ref as reference', 'h.status', 'h.note']),
            'friends' => DB::table('split_friends')->where('user_id', $id)->orderBy('name')->get(['name', 'phone', 'email', 'note']),
            'split' => DB::table('split_expenses as x')->join('split_events as e', 'e.id', '=', 'x.split_event_id')->join('split_members as p', 'p.id', '=', 'x.paid_by')
                ->join('split_shares as s', 's.split_expense_id', '=', 'x.id')->join('split_members as m', 'm.id', '=', 's.split_member_id')->where('e.user_id', $id)
                ->orderBy('e.event_date')->orderBy('e.id')->orderBy('x.spent_on')->orderBy('x.id')->orderBy('m.id')
                ->get(['e.name as event', 'x.spent_on as date', 'x.title as expense', 'x.amount', 'p.name as paid_by', 'm.name as person', 's.amount as share']),
            'split_items' => DB::table('split_items as i')->join('split_expenses as x', 'x.id', '=', 'i.split_expense_id')->join('split_events as e', 'e.id', '=', 'x.split_event_id')->where('e.user_id', $id)
                ->orderBy('e.event_date')->orderBy('e.id')->orderBy('x.spent_on')->orderBy('x.id')->orderBy('i.id')
                ->get(['e.name as event', 'x.spent_on as date', 'x.title as expense', 'i.name as item', 'i.qty', 'i.unit', 'i.rate', 'i.amount']),
            'split_payments' => DB::table('split_payments as y')->join('split_events as e', 'e.id', '=', 'y.split_event_id')->join('split_members as f', 'f.id', '=', 'y.from_id')
                ->join('split_members as t', 't.id', '=', 'y.to_id')->where('e.user_id', $id)->orderBy('e.event_date')->orderBy('y.paid_on')->orderBy('y.id')
                ->select(['e.name as event', 'y.paid_on as date', 'f.name as from', 't.name as to', 'y.amount', 'y.waived as forgiven'])->selectRaw('case when y.loan_entry_id is null then 0 else 1 end as moved_to_loans')->get(),
            'tasks' => DB::table('tasks as t')->join('task_lists as l', 'l.id', '=', 't.task_list_id')->where('l.user_id', $id)
                ->orderBy('l.title')->orderBy('t.due_date')
                ->get(['l.title as list', 't.title', 't.description', 't.due_date', 't.priority', 't.is_completed as done', 't.is_starred as starred']),
            'categories' => DB::table('wallet_cats as c')->leftJoin('wallet_sub_cats as s', 's.category_id', '=', 'c.id')->where('c.user_id', $id)
                ->orderBy('c.name')->orderBy('s.name')
                ->get(['c.name as category', 'c.type', 'c.status', 's.name as subcategory']),
        ];
    }

    private function backup(User $user): array
    {
        $own = fn (string $table) => DB::table($table)->where('user_id', $user->id)->get();
        $of = fn (string $table, string $key, string $parent) => DB::table($table)->whereIn($key, DB::table($parent)->where('user_id', $user->id)->select('id'))->get();

        return [
            'made_at' => now()->toIso8601String(),
            'profile' => $user->only(['name', 'email', 'phone', 'birthday', 'occupation', 'bio', 'preferences', 'created_at']),
            'accounts' => $own('accounts'),
            'categories' => $own('wallet_cats'),
            'subcategories' => $of('wallet_sub_cats', 'category_id', 'wallet_cats'),
            'tags' => $own('tags'),
            'records' => DB::table('records')->where('user_id', $user->id)->whereNull('deleted_at')->get(),
            'record_tags' => DB::table('record_tag')->whereIn('record_id', DB::table('records')->where('user_id', $user->id)->whereNull('deleted_at')->select('id'))->get(),
            'templates' => $own('record_templates'),
            'template_tags' => $of('record_template_tags', 'template_id', 'record_templates'),
            'budgets' => $own('budgets'),
            'budget_categories' => $of('budget_categories', 'budget_id', 'budgets'),
            'budget_subcategories' => $of('budget_subcategories', 'budget_id', 'budgets'),
            'budget_accounts' => $of('budget_accounts', 'budget_id', 'budgets'),
            'budget_tags' => $of('budget_tags', 'budget_id', 'budgets'),
            'recurring_transactions' => $own('recurring_transactions'),
            'category_rules' => $own('category_rules'),
            'goals' => $own('goals'),
            'goal_entries' => $of('goal_entries', 'goal_id', 'goals'),
            'people' => $own('transactions'),
            'loan_entries' => $of('transaction_histories', 'transaction_id', 'transactions'),
            'split_friends' => $own('split_friends'),
            'split_events' => $own('split_events'),
            'split_members' => $of('split_members', 'split_event_id', 'split_events'),
            'split_expenses' => $of('split_expenses', 'split_event_id', 'split_events'),
            'split_shares' => DB::table('split_shares')->whereIn('split_expense_id', DB::table('split_expenses')->whereIn('split_event_id', DB::table('split_events')->where('user_id', $user->id)->select('id'))->select('id'))->get(),
            'split_items' => DB::table('split_items')->whereIn('split_expense_id', DB::table('split_expenses')->whereIn('split_event_id', DB::table('split_events')->where('user_id', $user->id)->select('id'))->select('id'))->get(),
            'split_suggestions' => $of('split_suggestions', 'split_event_id', 'split_events'),
            'split_payments' => $of('split_payments', 'split_event_id', 'split_events'),
            'task_lists' => $own('task_lists'),
            'tasks' => $of('tasks', 'task_list_id', 'task_lists'),
            'colors' => $own('colors'),
        ];
    }

    private function csv(iterable $rows): string
    {
        $out = fopen('php://temp', 'r+');
        fwrite($out, "\xEF\xBB\xBF"); // Excel needs this to read Bangla text
        $first = true;
        foreach ($rows as $row) {
            $row = (array) $row;
            if ($first) {
                fputcsv($out, array_keys($row), escape: '');
                $first = false;
            }
            // Text that starts like a formula would be run by Excel.
            fputcsv($out, array_map(fn ($value) => is_string($value) && ! is_numeric($value) && preg_match('/^[=+\-@\t\r]/', $value) ? "'".$value : $value, $row), escape: '');
        }
        rewind($out);

        return stream_get_contents($out);
    }
}
