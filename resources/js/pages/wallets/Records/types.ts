export interface Named { id: number; name: string; icon?: string; color?: string }

export interface Category { id: number; name: string; type?: string; category_icon?: string; color?: string; count?: number; subcategories?: Subcategory[] }
export interface Subcategory { id: number; name: string; subcat_icon?: string; color?: string }

export interface WalletRecord {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number | string;
    transaction_date: string;
    transaction_time?: string | null;
    note?: string | null;
    status: string;
    payment_method?: string | null;
    reference_number?: string | null;
    transfer_fee?: number | string | null;
    is_recurring?: boolean;
    recurring_frequency?: string | null;
    account?: Named | null;
    to_account?: Named | null;
    category?: Category | null;
    subcategory?: Subcategory | null;
    tags: Named[];
    created_at?: string;
    /** Where the photo of the bill is. */
    receipt?: string | null;
}

export interface RecordPage {
    data: WalletRecord[];
    total: number;
    from: number | null;
    to: number | null;
    per_page: number;
    current_page: number;
    last_page: number;
    links?: { url: string | null; label: string; active: boolean }[];
}

/** How much room a row of the list takes. */
export type Density = 'roomy' | 'medium' | 'compact';

export type Sums = { income: number; expense: number };
export type Totals = Record<'completed' | 'pending' | 'cancelled', Sums>;
export type DayTotals = Record<string, Sums & { count: number }>;

export const recordTitle = (record: WalletRecord) => record.category?.name ?? (record.type === 'transfer' ? 'Transfer' : 'Uncategorised');
export const recordIcon = (record: WalletRecord) => record.category?.category_icon ?? (record.type === 'transfer' ? 'ArrowRightLeft' : 'Wallet');
export const recordAccounts = (record: WalletRecord) =>
    [record.account?.name, record.type === 'transfer' && record.to_account?.name].filter(Boolean).join(' → ');
export const recordSign = (record: WalletRecord) => (record.type === 'income' ? '+' : record.type === 'expense' ? '−' : 'none');

export const statusLabel: Record<string, string> = { completed: 'Completed', pending: 'Pending', cancelled: 'Cancelled' };

export function timeText(time?: string | null) {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    return `${Number(hours) % 12 || 12}:${minutes} ${Number(hours) >= 12 ? 'PM' : 'AM'}`;
}
