// resources/js/pages/wallets/types/index.ts
// VERSION: 3.0 - Added Subcategory support

export interface User {
    id: number;
    name: string;
    email: string;
}

export interface Subcategory {
    id: number;
    name: string;
    sub_category_slug?: string;
    color?: string;
    status?: string;
    category_id?: number;
    [key: string]: unknown;
}

export interface Category {
    id: number;
    name: string;
    type: string; // 'income' | 'expense' | 'transfer'
    category_slug: string;
    category_nature: string; // 'none' | 'want' | 'must' | 'need'
    category_icon: string;
    color: string;
    status: string; // 'active' | 'inactive' | 'archive'
    created_at: string;
    updated_at: string;
    subcategories?: Subcategory[];
    subcategories_count?: number;
    templates_count?: number;
    records_count?: number;
    records_sum_amount?: string | number | null;
}
