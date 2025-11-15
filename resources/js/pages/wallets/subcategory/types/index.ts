// resources/js/pages/wallets/subcategory/types/index.ts
// VERSION: 2.0 - Added archive status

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
    user_id: number;
    name: string;
    subcat_slug: string;
    nature: 'none' | 'want' | 'must' | 'need';
    subcat_icon: string;
    color: string;
    status: 'active' | 'inactive' | 'archive';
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
    status: 'active' | 'inactive' | 'archive';
}

export interface SubCategoryTableProps {
    subcategories: SubCategory[];
    onView: (subcategory: SubCategory) => void;
    onEdit: (subcategory: SubCategory) => void;
    onDelete: (id: number) => void;
    onCreate: (categoryId: number) => void;
}

export interface SubCategoryModalProps {
    isOpen: boolean;
    subcategory: SubCategory | null;
    onClose: () => void;
}

export interface SubCategoryCreateModalProps {
    isOpen: boolean;
    onClose: () => void;
    categories: ParentCategory[];
    selectedCategoryId?: number | null;
    recentColors?: string[];
}

export interface SubCategoryEditModalProps {
    isOpen: boolean;
    subcategory: SubCategory | null;
    onClose: () => void;
    categories: ParentCategory[];
    recentColors?: string[];
}
