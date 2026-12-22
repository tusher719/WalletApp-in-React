export interface Tag {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    color?: string;
    status: string;
    records_count?: number;
    records_sum_amount?: string | number | null;
    created_at?: string;
}
