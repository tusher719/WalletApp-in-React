export interface Tag {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    color?: string;
    status: string;
    user?: {
        name: string;
        email?: string;
        [key: string]: any;
    };
    created_at?: string;
    [key: string]: any;
}
