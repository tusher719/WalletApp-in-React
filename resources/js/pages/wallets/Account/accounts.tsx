import { Money, amountText } from '../Dashboard/format';

export interface Account {
    id: number;
    name: string;
    slug: string;
    account_type: string;
    amount: number;
    /** The part of it that lies in goals. */
    saved: number;
    currency: string;
    color: string | null;
    icon: string | null;
    status: 'active' | 'inactive' | 'archive';
    transactions: number;
    last_used: string | null;
    /** Deleted together with the account. */
    owned: { transactions: number; templates: number; recurring: number };
}

export const TYPES: Record<string, { label: string; icon: string; example: string }> = {
    cash: { label: 'Cash', icon: 'Wallet', example: 'e.g. Pocket money' },
    bank: { label: 'Bank', icon: 'Landmark', example: 'e.g. Islami Bank' },
    card: { label: 'Card', icon: 'CreditCard', example: 'e.g. Visa card' },
    mobile: { label: 'Mobile banking', icon: 'Smartphone', example: 'e.g. bKash' },
    investment: { label: 'Investment', icon: 'TrendingUp', example: 'e.g. DPS' },
    other: { label: 'Other', icon: 'PiggyBank', example: 'e.g. Savings' },
};

export const typeLabel = (type: string) => TYPES[type]?.label ?? 'Other';
export const typeOptions = Object.entries(TYPES).map(([value, { label }]) => ({ value, label }));
export const accountUrl = (account: Account) => `/account/activity/${account.slug}`;

/** Taka has its sign; other currencies show their code. */
export function AccountMoney({ value, currency }: { value: number; currency: string }) {
    if (currency === 'BDT') return <Money value={value} exact />;
    return <span className="dash-money">{value < 0 && '−'}{currency} {amountText(value, true)}</span>;
}
