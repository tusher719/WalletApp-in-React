export interface Color {
    id: number;
    color_name: string | null;
    color_code: string;
}

/** Colors saved without a name go by their code. */
export const colorName = (color: Color) => color.color_name || color.color_code;
