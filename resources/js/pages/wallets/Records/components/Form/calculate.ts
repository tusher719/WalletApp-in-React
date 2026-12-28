/** The result of a sum like "120+45×2", with × and ÷ before + and −. Null when it cannot be worked out (yet). */
export function calculate(sum: string): number | null {
    // While typing "120+" the result so far is that of "120".
    const parts = sum.replace(/[+−×÷.]+$/, '').match(/\d*\.?\d+|\d+\.?|[+−×÷]/g);
    if (!parts) return null;

    let total = 0;
    let term: number | null = null;
    let sign = 1;
    let operator = '';
    for (const part of parts) {
        if (/[+−×÷]/.test(part)) {
            operator = part;
            continue;
        }
        const value = Number(part);
        if (operator === '×') term = (term ?? 0) * value;
        else if (operator === '÷') term = (term ?? 0) / value;
        else {
            total += sign * (term ?? 0);
            sign = operator === '−' ? -1 : 1;
            term = value;
        }
    }
    total += sign * (term ?? 0);
    return Number.isFinite(total) ? Math.round((total + Number.EPSILON) * 100) / 100 : null;
}

/** Adds what was typed or pressed, and leaves out what would make no sum. */
export function addKey(sum: string, key: string): string {
    const operator = { '+': '+', '-': '−', '−': '−', '*': '×', x: '×', '×': '×', '/': '÷', '÷': '÷' }[key];
    if (operator) return sum ? sum.replace(/[+−×÷.]+$/, '') + operator : sum;
    const number = sum.split(/[+−×÷]/).pop() ?? '';
    if (key === '.' || key === ',') return number.includes('.') ? sum : `${sum}${number ? '' : '0'}.`;
    if (!/^\d$/.test(key) || /\.\d\d$/.test(number) || number.length >= 12) return sum;
    return number === '0' ? sum.slice(0, -1) + key : sum + key;
}
