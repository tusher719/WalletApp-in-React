// resources/js/components/Budget/types.ts

export interface Budget {
    id: number;
    name: string;
    amount: number;
    spent: number;
    remaining: number;
    percentage: number;
    period: string;
    start_date?: string;
    end_date?: string;
    current_period_start: string;
    current_period_end: string;
    overspent_alert: boolean;
    risk_alert: boolean;
    alert_threshold: number;
    is_over_budget: boolean;
    is_near_limit: boolean;
    status: string;
    closed_at?: string;
}

export interface Transaction {
    id: number;
    amount: number;
    transaction_date: string;
    description?: string;
    category?: { id: number; name: string; category_icon?: string; color?: string };
    subcategory?: { id: number; name: string; subcat_icon?: string; color?: string };
    account?: { id: number; name: string; icon?: string; color?: string };
}

export interface BreakdownItem {
    name: string;
    amount: number;
    percentage: number;
    color?: string;
    icon?: string;
    [key: string]: any;
}

export interface PeriodStats {
    total_days: number;
    days_elapsed: number;
    days_remaining: number;
    daily_budget: number;
    daily_average: number;
}

export interface DailySpendingItem {
    date: string;
    label: string;
    amount: number;
}

export const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];
