// resources/js/pages/wallets/types/index.ts

export interface User {
    id: number;
    name: string;
    email: string;
}

export interface Category {
    id: number;
    name: string;
    category_slug: string;
    category_nature: 'none' | 'want' | 'must' | 'need';
    category_icon?: string;
    color?: string;
    status: string;
    user_id: number;
    user: User;
    created_at: string;
    updated_at: string;
}

export interface CategoryFormData {
    name: string;
    category_nature: 'none' | 'want' | 'must' | 'need';
    category_icon: string;
    color: string;
}

export interface CategoryTableProps {
    categories: Category[];
    onView: (category: Category) => void;
    onEdit: (category: Category) => void;
    onDelete: (id: number) => void;
}

export interface CategoryModalProps {
    category: Category | null;
    onClose: () => void;
}
