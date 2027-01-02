/** The browser and system in words, for a message about a problem. */
export function device(): string {
    const agent = navigator.userAgent;
    const browser = agent.match(/(Edg|OPR|SamsungBrowser|Firefox)\/(\d+)/) ?? agent.match(/(Chrome)\/(\d+)/) ?? agent.match(/(Version)\/(\d+).*Safari/);
    const names: Record<string, string> = { Edg: 'Edge', OPR: 'Opera', SamsungBrowser: 'Samsung Internet', Version: 'Safari' };
    const system = ([['Android', /Android/], ['iPhone or iPad', /iPhone|iPad/], ['Windows', /Windows/], ['Mac', /Mac OS/], ['Linux', /Linux/]] as const).find(([, test]) => test.test(agent))?.[0];
    return [browser ? `${names[browser[1]] ?? browser[1]} ${browser[2]}` : 'Unknown browser', system].filter(Boolean).join(' on ');
}
