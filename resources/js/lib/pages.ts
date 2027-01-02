import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';

/**
 * The files that Inertia::render() names. The parts of a page that are beside it do not belong here:
 * each file in this list becomes a file of its own on the site. Add a pattern for a page with another name.
 */
const pages = import.meta.glob([
    '../pages/*.tsx',
    '../pages/auth/*.tsx',
    '../pages/settings/{appearance,password,profile}.tsx',
    '../pages/**/{Index,Show,Details,Deleted,Guest}.tsx',
    '../pages/wallets/{SubCategory,Wallets}.tsx',
    '../pages/wallets/Budget/Form.tsx',
    '../pages/wallets/Split/{Friend,Friends}.tsx',
]);

export const resolvePage = (name: string) => resolvePageComponent(`../pages/${name}.tsx`, pages);
