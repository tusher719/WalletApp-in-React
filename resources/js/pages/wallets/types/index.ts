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
    [key: string]: any;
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
    user: User;
    subcategories?: Subcategory[];
    subcategories_count?: number;
}

export interface CategoryModalProps {
    category: Category | null;
    onClose: () => void;
}

export interface CategoryFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    category?: Category | null;
    recentColors?: string[];
}

export interface CategoryTableProps {
    categories: Category[];
    onView: (category: Category) => void;
    onEdit: (category: Category) => void;
    onDelete: (id: number) => void;
}
