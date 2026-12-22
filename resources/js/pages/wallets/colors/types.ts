export interface Color {
    id: number;
    color_name?: string;
    color_code: string;
    color_slug?: string;
    user?: { id?: number; name: string };
    [key: string]: any;
}
