export interface CategoryRule { keywords: string; category_id: number; subcategory_id: number | null }

export const ruleWords = (keywords: string) => keywords.split(/[,\n]/).map((word) => word.trim().replace(/\s+/g, ' ').toLowerCase()).filter(Boolean);

/** The rule for a text, the longest word first. The same as CategoryRule::match(), so keep the two alike. */
export function matchRule<T extends CategoryRule>(rules: T[], text: string, fits: (rule: T) => boolean): T | undefined {
    let best: T | undefined;
    let length = 0;
    for (const rule of rules) {
        if (!fits(rule)) continue;
        for (const word of ruleWords(rule.keywords)) {
            const pattern = `(?<![\\p{L}\\p{N}\\p{M}])${word.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&')}`;
            if (word.length > length && new RegExp(pattern, 'iu').test(text)) [best, length] = [rule, word.length];
        }
    }
    return best;
}
