export interface Account {
    id: number;
    name: string;
    icon?: string;
    color?: string;
    [key: string]: any;
}

export interface Subcategory {
    id: number;
    name: string;
    icon?: string;
    color?: string;
    [key: string]: any;
}

export interface Category {
    id: number;
    name: string;
    type?: string;
    icon?: string;
    color?: string;
    subcategories?: Subcategory[];
    [key: string]: any;
}

export interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
    [key: string]: any;
}

export interface Template {
    id: number;
    name: string;
    icon: string;
    color: string;
    type: 'income' | 'expense' | 'transfer';
    default_amount: number;
    account: Account;
    category: Category;
    subcategory?: any;
    to_account?: Account;
    default_note?: string;
    payment_method?: string;
    is_favorite: boolean;
    usage_count: number;
    tags: Tag[];
    created_at?: string;
    [key: string]: any;
}
