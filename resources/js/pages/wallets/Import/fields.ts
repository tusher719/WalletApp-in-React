/** What a column of the file can hold: the names of RecordImportService::FIELDS. */
export const FIELDS = [
    { value: '', label: 'Leave out' },
    { value: 'date', label: 'Date' }, { value: 'time', label: 'Time' }, { value: 'amount', label: 'Amount' },
    { value: 'expense', label: 'Money out' }, { value: 'income', label: 'Money in' }, { value: 'type', label: 'Type' },
    { value: 'account', label: 'Account' }, { value: 'to_account', label: 'To account' }, { value: 'category', label: 'Category' }, { value: 'subcategory', label: 'Subcategory' },
    { value: 'note', label: 'Note' }, { value: 'payee', label: 'Payee, added to the note' }, { value: 'payment_method', label: 'Payment method' }, { value: 'reference', label: 'Reference' },
    { value: 'fee', label: 'Transfer fee' }, { value: 'status', label: 'Status' }, { value: 'tags', label: 'Tags' }, { value: 'transfer', label: 'Marks a transfer' },
];

export type Status = 'ready' | 'duplicate' | 'problem';
export type Type = 'income' | 'expense' | 'transfer';

export interface Column { name: string; field: string | null; samples: string[] }

export interface ImportRow {
    line: number; message: string | null; type: Type; amount: number; date: string | null; note: string | null; state: string;
    account_id: number | null; to_account_id: number | null; category_id: number | null; new_category: string | null; by_rule: boolean;
}

export interface Check {
    counts: Record<Status, number>;
    /** The first ones of each kind. */
    rows: Record<Status, ImportRow[]>;
    income: number; expense: number; from: string | null; to: string | null; types: Type[];
    unknown: { accounts: { key: string; name: string; count: number }[]; categories: { key: string; name: string; type: Type; count: number }[] };
    date_order: 'dmy' | 'mdy'; date_unsure: boolean; positive: 'income' | 'expense'; signed: boolean;
}

export interface Choices {
    columns: string[];
    account_id: string;
    expense_category_id: string; income_category_id: string; transfer_category_id: string;
    accounts: Record<string, string>; categories: Record<string, string>;
    date_order: string; positive: string; duplicates: boolean; keep_balances: boolean;
}

export function formData(file: File, choices?: Choices) {
    const data = new FormData();
    data.append('file', file);
    if (!choices) return data;
    choices.columns.forEach((field, index) => { if (field) data.append(`columns[${field}]`, String(index)); });
    for (const key of ['account_id', 'expense_category_id', 'income_category_id', 'transfer_category_id', 'date_order', 'positive'] as const) if (choices[key]) data.append(key, choices[key]);
    for (const key of ['duplicates', 'keep_balances'] as const) if (choices[key]) data.append(key, '1');
    for (const kind of ['accounts', 'categories'] as const) {
        Object.entries(choices[kind]).filter(([, value]) => value).forEach(([key, value], index) => {
            data.append(`${kind}[${index}][key]`, key);
            data.append(`${kind}[${index}][value]`, value);
        });
    }
    return data;
}

/** Throws an Error with a message for the user. */
export async function send<T>(url: string, body: FormData, signal?: AbortSignal): Promise<T> {
    const token = decodeURIComponent(document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)?.[1] ?? '');
    const response = await fetch(url, { method: 'POST', body, signal, headers: { Accept: 'application/json', 'X-XSRF-TOKEN': token } });
    if (response.ok) return response.json();
    if (response.status === 422) throw new Error((await response.json()).message);
    if (response.status === 413) throw new Error('This file is too large. It can be up to 5 MB.');
    throw new Error(response.status === 419 || response.status === 401 ? 'You were signed out. Reload the page and try again.' : 'The file could not be read. Please try again.');
}
