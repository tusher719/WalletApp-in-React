export interface ParentCategory {
    id: number;
    name: string;
    category_icon?: string;
    color?: string;
    status: string;
}

export interface SubCategory {
    id: number;
    category_id: number;
    name: string;
    nature: string;
    subcat_icon: string;
    color: string;
    status: string;
    category: ParentCategory;
    records_count?: number;
    records_sum_amount?: string | number | null;
    created_at: string;
}

export interface SubCategoryTableProps {
    subcategories: SubCategory[];
    onView: (subcategory: SubCategory) => void;
    onEdit: (subcategory: SubCategory) => void;
    onDelete: (subcategory: SubCategory) => void;
    onCreate: (categoryId: number) => void;
}
