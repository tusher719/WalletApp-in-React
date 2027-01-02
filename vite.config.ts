import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import flowbiteReact from "flowbite-react/plugin/vite";
import path from 'path';

/**
 * Which file a module goes in. Without this the build makes hundreds of tiny files, and a page waits for about 90 of them.
 * Libraries change seldom, so the browser keeps their files when only the app changes.
 */
function chunk(id: string): string | undefined {
    const path = id.replace(/\\/g, '/');
    // Small helpers of the build itself. Every page needs them.
    if (path.includes('vite/preload-helper') || path.includes('commonjsHelpers')) return 'vendor';
    if (!path.includes('/node_modules/') || path.endsWith('.css')) return undefined;
    // All icons in one file stay apart, they load only when needed. See lib/icons.tsx.
    if (path.includes('/lucide-react/dist/cjs/')) return undefined;
    if (path.includes('/lucide-react/')) return 'icons';
    const library = path.slice(path.lastIndexOf('/node_modules/') + 14);
    // What every page needs, also the login page.
    if (/^(react|react-dom|scheduler|use-sync-external-store|clsx|tailwind-merge|class-variance-authority|@inertiajs|es-toolkit|axios|qs|dayjs|@mantine\/(core|hooks|notifications|store)|@floating-ui|react-remove-scroll|react-remove-scroll-bar|react-style-singleton|use-callback-ref|use-sidecar|tslib|get-nonce|react-number-format|tabbable)\//.test(library)) return 'vendor';
    // Menus, windows and fields of the app.
    if (/^(@radix-ui|aria-hidden)\//.test(library)) return 'ui';
    if (/^(recharts|victory-vendor|d3-[a-z]+|internmap|@reduxjs|react-redux|redux|redux-thunk|reselect|immer|decimal\.js-light|eventemitter3)\//.test(library)) return 'charts';
    if (path.includes('/@mantine/dates/')) return 'dates';
    return undefined;
}

/** Built files have a new name when they change, so the browser may keep them for a year. Apache and LiteSpeed read this file. */
const cacheForever: Plugin = {
    name: 'cache-forever',
    apply: 'build',
    generateBundle() {
        this.emitFile({
            type: 'asset',
            fileName: 'assets/.htaccess',
            source: `<IfModule mod_expires.c>
    ExpiresActive Off
</IfModule>
<IfModule mod_headers.c>
    Header unset Expires
    Header set Cache-Control "public, max-age=31536000, immutable"
</IfModule>
`,
        });
    },
};

export default defineConfig(({ command }) => ({
    server: {
        host: '127.0.0.1',
        origin: 'http://127.0.0.1:5173',
        cors: {
            origin: ['http://127.0.0.1:8000', 'http://localhost:8000', 'http://localhost', 'http://127.0.0.1'],
        },
        port: 5173,
        strictPort: true,
    },
    plugins: [laravel({
        detectTls: false,
        input: ['resources/css/app.css', 'resources/js/app.tsx'],
        ssr: 'resources/js/ssr.tsx',
        refresh: true,
    }), react(), tailwindcss(), flowbiteReact(), cacheForever],
    build: {
        rollupOptions: {
            output: { manualChunks: chunk },
        },
    },
    esbuild: {
        jsx: 'automatic',
    },
    resolve: {
        alias: {
            'ziggy-js': resolve(__dirname, 'vendor/tightenco/ziggy'),
            // One file with all icons, apart from the icons that the pages use. While developing, the normal one is fine.
            'all-lucide-icons': command === 'build' ? resolve(__dirname, 'node_modules/lucide-react/dist/cjs/lucide-react.js') : 'lucide-react',
            '@': path.resolve(__dirname, 'resources/js'),
        },
    },
}));
