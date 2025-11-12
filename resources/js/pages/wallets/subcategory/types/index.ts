// resources/js/pages/wallets/subcategory/types/index.ts - CORRECTED

export interface User {
    id: number;
    name: string;
    email: string;
}

export interface ParentCategory {
    id: number;
    name: string;
    category_icon?: string;
    color?: string;
}

export interface SubCategory {
    id: number;
    category_id: number;
    name: string;
    subcat_slug: string;
    nature: 'none' | 'want' | 'must' | 'need';
    subcat_icon?: string;
    color?: string;
    status: string;
    user_id: number;
    user: User;
    category: ParentCategory;
    created_at: string;
    updated_at: string;
}

export interface SubCategoryFormData {
    category_id: number;
    name: string;
    nature: 'none' | 'want' | 'must' | 'need';
    subcat_icon: string;
    color: string;
    status: string;
}

export interface SubCategoryTableProps {
    subcategories: SubCategory[];
    onView: (subcategory: SubCategory) => void;
    onEdit: (subcategory: SubCategory) => void;
    onDelete: (id: number) => void;
}

// ✅ FIXED: Proper modal props
export interface SubCategoryModalProps {
    isOpen: boolean; // ✅ Added
    subcategory: SubCategory | null;
    onClose: () => void;
}

export interface SubCategoryCreateModalProps {
    isOpen: boolean;
    onClose: () => void;
    categories: ParentCategory[];
    selectedCategoryId?: number | null;
}

export interface SubCategoryEditModalProps {
    isOpen: boolean; // ✅ Added
    subcategory: SubCategory | null;
    onClose: () => void;
    categories: ParentCategory[];
}
