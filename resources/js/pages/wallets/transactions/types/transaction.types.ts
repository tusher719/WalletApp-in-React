
// resources/js/pages/wallets/transactions/types/transaction.types.ts
export interface TransactionHistory {
id: number;
transaction_id: number;
type: 'income' | 'expense' | 'gift';
amount: string;
payment_method: 'cash' | 'bkash' | 'nagad' | 'rocket' | 'bank' | 'other';
charge: string | null;
status: 'pending' | 'completed' | 'failed';
transaction_ref: string | null;
date: string | null;
time: string | null;
attachment: string | null;
note: string | null;
created_at: string;
}
export interface Transaction {
id: number;
name: string;
icon: string | null;
color_id: string | null;
status: 'active' | 'inactive';
target_amount: string | null;
saved_amount: string | null;
target_date: string | null;
current_date: string | null;
note: string | null;
user_id: number;
color: {
id: number;
color_name: string;
color_code: string;
} | null;
histories: TransactionHistory[];
}
export interface TransactionFilters {
search: string;
filter: 'all' | 'active' | 'inactive';
dateFilter: 'today' | 'yesterday' | 'tomorrow' | 'this_week' | 'last_week' | 'this_month' | 'last_month' | 'this_year' | 'last_year' | 'all';
}
export interface PaginatedTransactions {
data: Transaction[];
current_page: number;
last_page: number;
per_page: number;
total: number;
from: number;
to: number;
}
