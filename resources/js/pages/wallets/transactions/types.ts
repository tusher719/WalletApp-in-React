export interface TransactionHistory {
    id: number;
    transaction_id?: number;
    type: 'income' | 'expense' | 'gift';
    amount: string;
    payment_method: string;
    charge?: string | null;
    status: 'pending' | 'completed' | 'failed';
    transaction_ref?: string | null;
    date?: string | null;
    time?: string | null;
    note?: string | null;
    created_at?: string;
    [key: string]: any;
}

export interface Transaction {
    id: number;
    name: string;
    icon?: string | null;
    color_id?: string | null;
    status?: 'active' | 'inactive';
    target_amount?: string | null;
    saved_amount?: string | null;
    target_date?: string | null;
    current_date?: string | null;
    note?: string | null;
    histories?: TransactionHistory[];
    [key: string]: any;
}

export interface Color {
    id: number;
    color_name: string;
    color_code: string;
    [key: string]: any;
}
