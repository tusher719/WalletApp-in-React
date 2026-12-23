<?php

namespace App\Services;

use App\Models\Account;
use App\Models\CategoryRule;
use App\Models\Record;
use App\Models\RecordImport;
use App\Models\Tag;
use App\Models\WalletCat;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** Turns the rows of a file into transactions. `check` only looks, `import` saves what `check` found ready. */
class RecordImportService
{
    /** What a column can hold, with the names it has in other apps and in bank statements. */
    public const FIELDS = [
        'date' => ['date', 'transaction date', 'datetime', 'date time', 'txn date', 'trans date', 'value date', 'posting date', 'day', 'তারিখ'],
        'time' => ['time', 'transaction time', 'সময়'],
        'amount' => ['amount', 'transaction amount', 'value', 'sum', 'price', 'amount bdt', 'amount tk', 'টাকা', 'পরিমাণ'],
        'expense' => ['debit', 'withdrawal', 'withdrawals', 'withdraw', 'money out', 'paid out', 'out', 'expense', 'expenses', 'debit amount', 'dr', 'খরচ'],
        'income' => ['credit', 'deposit', 'deposits', 'money in', 'paid in', 'in', 'income', 'credit amount', 'cr', 'আয়'],
        'type' => ['type', 'transaction type', 'kind', 'ধরন'],
        'account' => ['account', 'account name', 'wallet', 'from account', 'from', 'একাউন্ট'],
        'to_account' => ['to account', 'to', 'destination account', 'transfer to'],
        'category' => ['category', 'category name', 'ক্যাটাগরি'],
        'subcategory' => ['subcategory', 'sub category', 'subcategory name'],
        'note' => ['note', 'notes', 'description', 'details', 'memo', 'narration', 'particulars', 'remarks', 'comment', 'বিবরণ', 'নোট'],
        'payee' => ['payee', 'merchant', 'counterparty', 'paid to'],
        'payment_method' => ['payment method', 'payment type', 'method', 'payment'],
        'reference' => ['reference', 'reference number', 'ref', 'transaction id', 'trxid', 'trx id', 'cheque no', 'ref no'],
        'fee' => ['transfer fee', 'fee', 'charge'],
        'status' => ['status', 'state'],
        'tags' => ['tags', 'tag', 'labels', 'label'],
        // BudgetBakers writes a transfer as two rows, and marks both here.
        'transfer' => ['transfer', 'is transfer'],
    ];

    private const TYPES = [
        'income' => ['income', 'incomes', 'in', 'credit', 'cr', 'deposit', 'earning', 'আয়', '+'],
        'expense' => ['expense', 'expenses', 'out', 'debit', 'dr', 'withdrawal', 'spending', 'খরচ', '-'],
        'transfer' => ['transfer', 'transfers', 'move'],
    ];

    private const METHODS = [
        'cash' => ['cash'], 'card' => ['card', 'credit card', 'debit card'], 'bank_transfer' => ['bank transfer', 'transfer', 'bank', 'web payment'],
        'mobile_banking' => ['mobile banking', 'mobile payment', 'bkash', 'nagad', 'rocket'], 'check' => ['check', 'cheque', 'voucher'], 'other' => ['other'],
    ];

    private const DIGITS = ['০' => '0', '১' => '1', '২' => '2', '৩' => '3', '৪' => '4', '৫' => '5', '৬' => '6', '৭' => '7', '৮' => '8', '৯' => '9'];

    public function __construct(private SheetReader $reader, private RecordService $records) {}

    /** The columns of the file, a few of their values, and what they seem to hold. */
    public function columns(UploadedFile $file): array
    {
        ['names' => $names, 'rows' => $rows] = $this->table($file);

        $fields = [];
        foreach ($names as $index => $name) {
            $field = $this->fieldFor($name);
            $fields[$index] = $field && ! in_array($field, $fields, true) ? $field : null;
        }

        $columns = array_map(fn ($name, $index) => [
            'name' => $name !== '' ? Str::limit($name, 60) : 'Column '.($index + 1),
            'field' => $fields[$index],
            'samples' => collect($rows)->pluck($index)->filter(fn ($value) => $value !== '')->unique()->take(3)->map(fn ($value) => Str::limit($value, 40))->values()->all(),
        ], $names, array_keys($names));

        return ['columns' => $columns, 'count' => count($rows)];
    }

    /**
     * What would happen with every row.
     *
     * @param  array  $options  columns: field => column number; account_id; expense_category_id, income_category_id, transfer_category_id;
     *                          accounts: name => id; categories: "type|name" => id or "new"; date_order; positive; duplicates
     */
    public function check(UploadedFile $file, array $options, int $userId): array
    {
        ['rows' => $rows, 'first' => $first] = $this->table($file);
        $columns = $options['columns'];
        $cell = fn (array $row, string $field) => isset($columns[$field]) ? ($row[$columns[$field]] ?? '') : '';

        $accounts = Account::where('user_id', $userId)->get();
        $categories = WalletCat::where('user_id', $userId)->with('subcategories')->get();
        $tags = Tag::where('user_id', $userId)->get()->keyBy(fn ($tag) => $this->key($tag->name));
        $rules = CategoryRule::where('user_id', $userId)->with(['category', 'subcategory'])->get();

        $dates = array_map(fn ($row) => $cell($row, 'date'), $rows);
        $order = in_array($options['date_order'] ?? null, ['dmy', 'mdy'], true) ? $options['date_order'] : $this->dateOrder($dates);
        $amounts = array_map(fn ($row) => $this->amount($cell($row, 'amount')), $rows);
        // With minus signs in the column, an amount without one is money that came in.
        $positive = in_array($options['positive'] ?? null, ['income', 'expense'], true) ? $options['positive'] : (min([0, ...array_filter($amounts, 'is_float')]) < 0 ? 'income' : 'expense');

        $items = [];
        $unknown = ['accounts' => [], 'categories' => []];
        foreach ($rows as $index => $row) {
            $item = ['line' => $first + $index, 'status' => 'ready', 'message' => null];
            $fail = function (string $message) use (&$item) {
                $item['status'] = 'problem';
                $item['message'] ??= $message;
            };

            $when = $this->date($dates[$index], $order);
            if (! $when) {
                $fail($dates[$index] === '' ? 'No date' : "\"{$dates[$index]}\" is not a date");
            } elseif ($when['date'] > today()->toDateString()) {
                $fail('The date is in the future');
            }
            $time = $cell($row, 'time') !== '' ? $this->time($cell($row, 'time')) : ($when['time'] ?? null);

            // The amount, and whether it came in or went out.
            $typeText = $this->key($cell($row, 'type'));
            $type = null;
            foreach (self::TYPES as $name => $words) {
                $type ??= in_array($typeText, $words, true) ? $name : null;
            }
            $amount = $amounts[$index];
            $out = $this->amount($cell($row, 'expense'));
            $in = $this->amount($cell($row, 'income'));
            if ($out || $in) {
                $amount = $out ? -abs($out) : abs($in);
                $type ??= $out ? 'expense' : 'income';
            }
            $type ??= $amount < 0 ? 'expense' : $positive;
            if ($cell($row, 'amount') !== '' && $amount === null) {
                $fail('"'.$cell($row, 'amount').'" is not an amount');
            } elseif (! $amount || round(abs($amount), 2) < 0.01) {
                $fail('No amount');
            } elseif (abs($amount) > 9999999999) {
                $fail('The amount is too large');
            }

            $accountId = $this->account($cell($row, 'account'), $accounts, $options, $unknown);
            if (! $accountId) {
                $fail($cell($row, 'account') === '' ? 'No account' : 'Choose an account for "'.$cell($row, 'account').'"');
            }
            $toId = null;
            if ($type === 'transfer') {
                $toId = $cell($row, 'to_account') === '' ? null : $this->account($cell($row, 'to_account'), $accounts, $options, $unknown);
                if (! $toId) {
                    $fail($cell($row, 'to_account') === '' ? 'A transfer needs the account it went to' : 'Choose an account for "'.$cell($row, 'to_account').'"');
                } elseif ($toId === $accountId) {
                    $fail('A transfer to the same account');
                }
            }

            $payee = $cell($row, 'payee');
            $note = $cell($row, 'note');
            if ($payee !== '' && ! str_contains(mb_strtolower($note), mb_strtolower($payee))) {
                $note = $note === '' ? $payee : "{$payee}, {$note}";
            }

            $item += [
                'type' => $type,
                'amount' => round(abs($amount ?? 0), 2),
                'date' => $when['date'] ?? null,
                'time' => $time ?? '00:00:00',
                'account_id' => $accountId,
                'to_account_id' => $toId,
                'note' => $note === '' ? null : Str::limit($note, 990),
                'payment_method' => $this->method($cell($row, 'payment_method')),
                'reference' => Str::limit($cell($row, 'reference'), 97) ?: null,
                'fee' => $type === 'income' ? 0 : round(abs($this->amount($cell($row, 'fee')) ?? 0), 2),
                'state' => $this->state($cell($row, 'status')),
                'tag_ids' => collect(preg_split('/[,;|]/', $cell($row, 'tags')))->map(fn ($tag) => $tags->get($this->key($tag))?->id)->filter()->unique()->values()->all(),
                'half' => in_array($this->key($cell($row, 'transfer')), ['true', '1', 'yes'], true) ? ($amount < 0 || $type === 'expense' ? 'out' : 'in') : null,
                'category_text' => $cell($row, 'category'),
                'subcategory_text' => $cell($row, 'subcategory'),
            ];
            $items[] = $item;
        }

        $this->joinTransfers($items);
        foreach ($items as &$item) {
            if ($item['status'] !== 'joined') {
                $this->category($item, $categories, $rules, $options, $unknown);
            }
        }
        unset($item);
        $items = array_values(array_filter($items, fn ($item) => $item['status'] !== 'joined'));
        $this->markDuplicates($items, $userId, ! empty($options['duplicates']));

        return [
            'items' => $items,
            'unknown' => ['accounts' => array_values($unknown['accounts']), 'categories' => array_values($unknown['categories'])],
            'date_order' => $order,
            // Only then is there something to choose.
            'date_unsure' => (bool) preg_grep('~^\D*\d{1,2}[/.\-]\d{1,2}[/.\-]\d{2,4}~', $dates),
            'positive' => $positive,
            'signed' => ! isset($columns['type']) && ! isset($columns['expense']) && ! isset($columns['income']) && isset($columns['amount']),
        ];
    }

    /** Saves the ready rows. Returns null when there are none. */
    public function import(UploadedFile $file, array $options, int $userId): ?RecordImport
    {
        $items = array_values(array_filter($this->check($file, $options, $userId)['items'], fn ($item) => $item['status'] === 'ready'));
        if (! $items) {
            return null;
        }

        return DB::transaction(function () use ($file, $options, $items, $userId) {
            $before = Account::where('user_id', $userId)->lockForUpdate()->pluck('amount', 'id');
            $import = RecordImport::create(['user_id' => $userId, 'file_name' => Str::limit($file->getClientOriginalName(), 200), 'record_count' => count($items)]);

            $new = [];
            foreach ($items as $item) {
                $categoryId = $item['category_id'];
                if ($item['new_category']) {
                    $categoryId = $new["{$item['type']}|".$this->key($item['new_category'])] ??= $this->makeCategory($item['new_category'], $item['type'], $userId, count($new))->id;
                }
                $record = $this->records->createRecord([
                    'user_id' => $userId, 'type' => $item['type'], 'amount' => $item['amount'], 'account_id' => $item['account_id'], 'to_account_id' => $item['to_account_id'],
                    'category_id' => $categoryId, 'subcategory_id' => $item['subcategory_id'], 'transaction_date' => $item['date'], 'transaction_time' => $item['time'],
                    'note' => $item['note'], 'payment_method' => $item['payment_method'], 'reference_number' => $item['reference'], 'transfer_fee' => $item['fee'],
                    'status' => $item['state'], 'tags' => $item['tag_ids'],
                ]);
                $record->forceFill(['import_id' => $import->id])->saveQuietly();
            }

            if (! empty($options['keep_balances'])) {
                $shift = [];
                foreach (Account::where('user_id', $userId)->get() as $account) {
                    $difference = round((float) $before[$account->id] - (float) $account->amount, 2);
                    if ($difference != 0) {
                        $shift[$account->id] = $difference;
                        $account->update(['amount' => $before[$account->id]]);
                    }
                }
                $import->update(['balance_shift' => $shift]);
            }

            return $import;
        });
    }

    /** Takes back a whole import: its transactions, and what they did to the accounts. */
    public function undo(RecordImport $import): int
    {
        return DB::transaction(function () use ($import) {
            $records = $import->records()->get();
            foreach ($records as $record) {
                $this->records->deleteRecord($record);
                // The file can be imported again, so these don't fill the list of deleted transactions.
                $record->forceDelete();
            }
            foreach ($import->balance_shift ?? [] as $id => $difference) {
                $account = Account::where('user_id', $import->user_id)->whereKey($id)->lockForUpdate()->first();
                $account?->update(['amount' => round((float) $account->amount - $difference, 2)]);
            }
            $import->delete();

            return $records->count();
        });
    }

    /** The rows below the line with the names. A bank puts its address and the like above that line. */
    private function table(UploadedFile $file): array
    {
        $rows = $this->reader->read($file);
        $header = null;
        foreach (array_slice($rows, 0, 20) as $index => $row) {
            if (count(array_filter($row, fn ($cell) => $this->fieldFor($cell) !== null)) >= 2) {
                $header = $index;
                break;
            }
        }
        if ($header === null) {
            // Names unknown to us, or none at all.
            $values = array_filter($rows[0], fn ($cell) => $cell !== '' && ($this->date($cell, 'dmy') || $this->amount($cell) !== null));
            $header = $values ? -1 : 0;
        }

        return ['names' => $header < 0 ? array_fill(0, count($rows[0]), '') : $rows[$header], 'rows' => array_slice($rows, $header + 1), 'first' => $header + 2];
    }

    private function fieldFor(string $name): ?string
    {
        $name = $this->key(preg_replace('/[_\-.:]+|\([^)]*\)/u', ' ', $name));
        foreach (self::FIELDS as $field => $names) {
            if (in_array($name, $names, true)) {
                return $field;
            }
        }

        return null;
    }

    private function key(string $text): string
    {
        return mb_strtolower(trim(preg_replace('/\s+/u', ' ', $text)));
    }

    /** "1,234.50", "৳ 500", "(500)", "500 Dr", "1.234,50" and "৫০০" are amounts too. */
    public function amount(string $text): ?float
    {
        $text = trim(strtr($text, self::DIGITS + ['−' => '-', '–' => '-']));
        if ($text === '' || ! preg_match('/^([(\-+]?)\s*(?:৳|\$|€|£|₹|tk\.?|bdt|usd|eur)?\s*([\-+]?)\s*(\d[\d.,\' ]*)\s*(?:৳|\$|€|£|₹|tk\.?|bdt|usd|eur)?\s*(\)?)\s*(dr|cr|-)?\.?$/iu', $text, $parts)) {
            return null;
        }
        $number = str_replace([' ', "'"], '', rtrim($parts[3], '., '));
        // The last separator is the decimal one, unless exactly three digits follow a comma.
        $dot = strrpos($number, '.');
        $comma = strrpos($number, ',');
        if ($comma !== false && $comma > (int) $dot && ! preg_match('/,\d{3}$/', $number)) {
            $number = str_replace(',', '.', str_replace('.', '', $number));
        } elseif ($comma !== false && $dot !== false && $comma > $dot) {
            return null;
        } elseif (substr_count($number, '.') > 1) {
            $number = str_replace('.', '', $number);
        }
        $number = str_replace(',', '', $number);
        if (! is_numeric($number)) {
            return null;
        }
        $minus = $parts[1] === '(' || $parts[1] === '-' || $parts[2] === '-' || in_array(strtolower($parts[5] ?? ''), ['dr', '-'], true);

        return $minus ? -(float) $number : (float) $number;
    }

    /** Whether the day or the month comes first in "03/04/2026". The day, unless some date says otherwise. */
    private function dateOrder(array $dates): string
    {
        foreach ($dates as $date) {
            if (preg_match('~^(\d{1,2})[/.\-](\d{1,2})[/.\-]\d{2,4}~', strtr($date, self::DIGITS), $parts)) {
                if ((int) $parts[1] > 12) {
                    return 'dmy';
                }
                if ((int) $parts[2] > 12) {
                    return 'mdy';
                }
            }
        }

        return 'dmy';
    }

    /** @return array{date: string, time: ?string}|null */
    public function date(string $text, string $order): ?array
    {
        $text = trim(strtr($text, self::DIGITS));
        // A moment with a time zone, as "2026-12-23T18:30:00.000Z".
        if (preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(Z|[+\-]\d{2}:?\d{2})$/i', $text)) {
            $moment = rescue(fn () => Carbon::parse($text)->setTimezone(config('app.timezone')), report: false);

            return $moment ? ['date' => $moment->toDateString(), 'time' => $moment->format('H:i:s')] : null;
        }

        $months = 'jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec';
        if (preg_match('~^(\d{4})[/.\-](\d{1,2})[/.\-](\d{1,2})(.*)$~s', $text, $parts)) {
            [, $year, $month, $day, $rest] = $parts;
        } elseif (preg_match('~^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4}|\d{2})(?!\d)(.*)$~s', $text, $parts)) {
            [, $day, $month, $year, $rest] = $parts;
            if ($order === 'mdy') {
                [$day, $month] = [$month, $day];
            }
        } elseif (preg_match("~^(?:[a-z]{3,9},?\\s+)?(\\d{1,2})(?:st|nd|rd|th)?[\\s\\-]+({$months})[a-z]*\\.?,?[\\s\\-]+(\\d{4}|\\d{2})(?!\\d)(.*)$~is", $text, $parts)) {
            [, $day, $month, $year, $rest] = $parts;
        } elseif (preg_match("~^(?:[a-z]{6,9},?\\s+)?({$months})[a-z]*\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})(.*)$~is", $text, $parts)) {
            [, $month, $day, $year, $rest] = $parts;
        } elseif (preg_match('/^\d{5}(\.\d+)?$/', $text) && $text > 20000 && $text < 80000) {
            // A date of Excel in a column that is not formatted as one.
            return ['date' => gmdate('Y-m-d', (int) round(((int) $text - 25569) * 86400)), 'time' => null];
        } else {
            return null;
        }

        $month = is_numeric($month) ? (int) $month : array_search(strtolower(substr($month, 0, 3)), explode('|', $months), true) + 1;
        $year = strlen($year) === 2 ? 2000 + (int) $year : (int) $year;
        if (! checkdate($month, (int) $day, $year) || $year < 1970) {
            return null;
        }

        return ['date' => sprintf('%04d-%02d-%02d', $year, $month, $day), 'time' => $this->time(ltrim($rest, " ,T"))];
    }

    private function time(string $text): ?string
    {
        if (! preg_match('/^(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?\s*([ap]\.?m\.?)?/i', trim(strtr($text, self::DIGITS)), $parts)) {
            return null;
        }
        $hour = (int) $parts[1];
        if (! empty($parts[4])) {
            $hour = $hour % 12 + (strtolower($parts[4][0]) === 'p' ? 12 : 0);
        }

        return $hour < 24 && $parts[2] < 60 ? sprintf('%02d:%02d:%02d', $hour, $parts[2], min(59, (int) ($parts[3] ?? 0))) : null;
    }

    private function method(string $text): ?string
    {
        $text = $this->key(str_replace('_', ' ', $text));
        foreach (self::METHODS as $method => $words) {
            if (in_array($text, $words, true)) {
                return $method;
            }
        }

        return null;
    }

    private function state(string $text): string
    {
        $text = $this->key($text);

        return match (true) {
            in_array($text, ['pending', 'uncleared', 'planned'], true) => 'pending',
            in_array($text, ['cancelled', 'canceled', 'void', 'failed'], true) => 'cancelled',
            default => 'completed',
        };
    }

    private function account(string $name, Collection $accounts, array $options, array &$unknown): ?int
    {
        if ($name === '') {
            return $options['account_id'] ?? null;
        }
        $key = $this->key($name);
        $found = $accounts->first(fn ($account) => $this->key($account->name) === $key);
        if ($found) {
            return $found->id;
        }
        $unknown['accounts'][$key] ??= ['key' => $key, 'name' => $name, 'count' => 0];
        $unknown['accounts'][$key]['count']++;
        $chosen = (int) ($options['accounts'][$key] ?? 0);

        return $accounts->contains('id', $chosen) ? $chosen : null;
    }

    private function category(array &$item, Collection $categories, Collection $rules, array $options, array &$unknown): void
    {
        $type = $item['type'];
        $item += ['category_id' => null, 'subcategory_id' => null, 'new_category' => null, 'by_rule' => false];
        $name = $item['half'] ? '' : $item['category_text'];

        if ($name !== '') {
            $key = $this->key($name);
            $fits = fn ($category) => $type === 'transfer' || $category->type === $type;
            $category = $categories->first(fn ($category) => $fits($category) && $this->key($category->name) === $key);
            if ($category) {
                $item['category_id'] = $category->id;
                $sub = $this->key($item['subcategory_text']);
                $item['subcategory_id'] = $sub === '' ? null : $category->subcategories->first(fn ($one) => $this->key($one->name) === $sub)?->id;

                return;
            }
            // Other apps have one level less: their category may be a subcategory here.
            foreach ($categories->filter($fits) as $category) {
                if ($sub = $category->subcategories->first(fn ($one) => $this->key($one->name) === $key)) {
                    [$item['category_id'], $item['subcategory_id']] = [$category->id, $sub->id];

                    return;
                }
            }

            $unknown['categories']["{$type}|{$key}"] ??= ['key' => "{$type}|{$key}", 'name' => $name, 'type' => $type, 'count' => 0];
            $unknown['categories']["{$type}|{$key}"]['count']++;
            $chosen = $options['categories']["{$type}|{$key}"] ?? 'new';
            if ($chosen === 'new') {
                $item['new_category'] = Str::limit($name, 250);

                return;
            }
            if ($categories->contains(fn ($category) => $category->id === (int) $chosen && $fits($category))) {
                $item['category_id'] = (int) $chosen;

                return;
            }
        }

        if ($rule = CategoryRule::match($rules, $type, $item['note'])) {
            [$item['category_id'], $item['subcategory_id'], $item['by_rule']] = [$rule->category_id, $rule->subcategory_id, true];

            return;
        }

        $default = (int) ($options["{$type}_category_id"] ?? 0);
        if ($categories->contains(fn ($category) => $category->id === $default && ($type === 'transfer' || $category->type === $type))) {
            $item['category_id'] = $default;
        } elseif ($item['status'] === 'ready') {
            [$item['status'], $item['message']] = ['problem', "Choose a category for {$type} without one"];
        }
    }

    /** Two rows that are one transfer: the same moment and amount, out of one account and into another. */
    private function joinTransfers(array &$items): void
    {
        $waiting = [];
        foreach ($items as $index => &$item) {
            if (! $item['half']) {
                continue;
            }
            $key = "{$item['date']}|{$item['amount']}";
            $other = collect($waiting[$key] ?? [])->sortBy(fn ($one) => $items[$one]['time'] === $item['time'] ? 0 : 1)
                ->first(fn ($one) => $items[$one]['half'] !== $item['half'] && $items[$one]['account_id'] !== $item['account_id']);
            if ($other === null) {
                $waiting[$key][] = $index;

                continue;
            }
            $waiting[$key] = array_diff($waiting[$key], [$other]);
            [$out, $in] = $item['half'] === 'out' ? [$index, $other] : [$other, $index];
            $toId = $items[$in]['account_id'];
            $both = $items[$out]['status'] === 'ready' && $items[$in]['status'] === 'ready';
            $message = $items[$out]['message'] ?? $items[$in]['message'];
            $items[$out] = [...$items[$out], 'type' => 'transfer', 'to_account_id' => $toId, 'status' => $both ? 'ready' : 'problem', 'message' => $message];
            $items[$in]['status'] = 'joined';
        }
        unset($item);
        foreach ($waiting as $left) {
            foreach ($left as $index) {
                if ($items[$index]['status'] === 'ready') {
                    [$items[$index]['status'], $items[$index]['message']] = ['problem', 'The other half of this transfer is not in the file'];
                }
            }
        }
    }

    /** The same date, type, amount and accounts as a transaction that is already here. Two equal bus tickets on one day stay two. */
    private function markDuplicates(array &$items, int $userId, bool $anyway): void
    {
        $dates = array_filter(array_column($items, 'date'));
        if (! $dates || $anyway) {
            return;
        }
        $key = fn ($date, $type, $amount, $from, $to) => implode('|', [$date, $type, number_format((float) $amount, 2, '.', ''), $from, $to]);
        $known = [];
        foreach (Record::where('user_id', $userId)->whereBetween('transaction_date', [min($dates), max($dates)])->get(['transaction_date', 'type', 'amount', 'account_id', 'to_account_id']) as $record) {
            $one = $key($record->transaction_date, $record->type, $record->amount, $record->account_id, $record->to_account_id);
            $known[$one] = ($known[$one] ?? 0) + 1;
        }
        foreach ($items as &$item) {
            $one = $key($item['date'], $item['type'], $item['amount'], $item['account_id'], $item['to_account_id']);
            if ($item['status'] === 'ready' && ($known[$one] ?? 0) > 0) {
                $known[$one]--;
                [$item['status'], $item['message']] = ['duplicate', 'Already in your transactions'];
            }
        }
    }

    private function makeCategory(string $name, string $type, int $userId, int $number): WalletCat
    {
        $colors = ['#0097a7', '#6a1b9a', '#c99700', '#d32f2f', '#2e7d32', '#1565c0', '#ad1457', '#6d4c41'];

        return WalletCat::create([
            'user_id' => $userId, 'name' => $name, 'category_slug' => Str::slug($name).'-'.uniqid(), 'type' => $type, 'category_nature' => 'none',
            'category_icon' => 'Tag', 'color' => $colors[$number % count($colors)], 'status' => 'active',
        ]);
    }
}
