import { DollarSign, HandCoins, PiggyBank, Smartphone, TrendingUp, Wallet } from 'lucide-react';

export const accountIcons = {
    General: Wallet,
    Cash: DollarSign,
    Savings: PiggyBank,
    Loan: HandCoins,
    bKash: Smartphone,
    Nagad: Smartphone,
    Rocket: Smartphone,
    Investment: TrendingUp,
};

export type AccountType = keyof typeof accountIcons;

export interface Account {
    id: number;
    account_type: AccountType;
    name: string;
    color?: string;
    currency?: string;
    amount: number;
    slug: string;
    updated_at?: string;
}
