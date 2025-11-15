// resources/js/pages/wallets/types.ts
// VERSION: 2.0 - Added Type field
// LAST UPDATED: 2025-01-13

export interface User {
    id: number;
    name: string;
    email: string;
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
