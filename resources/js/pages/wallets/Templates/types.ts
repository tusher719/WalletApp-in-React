import type { Named } from '../Records/types';

export interface Template {
    id: number;
    name: string;
    icon: string;
    color: string;
    type: 'income' | 'expense' | 'transfer';
    default_amount: number | string | null;
    account: Named;
    to_account?: Named | null;
    category: Named;
    subcategory?: Named | null;
    default_note?: string | null;
    payment_method?: string | null;
    is_favorite: boolean;
    usage_count: number;
    last_used_at?: string | null;
    tags: Named[];
}

export const TYPE_LABEL = { expense: 'Expense', income: 'Income', transfer: 'Transfer' };
