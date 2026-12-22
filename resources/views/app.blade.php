<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to detect dark mode preference and apply it immediately --}}
        <script>
            (function() {
                try {
                    const appearance = localStorage.getItem('appearance') || '{{ $appearance ?? "system" }}';
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                    const isDark = appearance === 'dark' || (appearance === 'system' && prefersDark);

                    if (isDark) {
                        document.documentElement.classList.add('dark');
                        document.documentElement.setAttribute('data-mantine-color-scheme', 'dark');
                        document.documentElement.style.colorScheme = 'dark';
                    } else {
                        document.documentElement.classList.remove('dark');
                        document.documentElement.setAttribute('data-mantine-color-scheme', 'light');
                        document.documentElement.style.colorScheme = 'light';
                    }

                    const layout = localStorage.getItem('wallet-layout-mode') || 'vertical';
                    document.documentElement.setAttribute('data-layout-mode', layout);

                    const radius = localStorage.getItem('wallet-radius-mode') || 'modern';
                    document.documentElement.setAttribute('data-radius', radius);

                    const anim = localStorage.getItem('wallet-animations') || 'smooth';
                    if (anim === 'reduced') document.documentElement.classList.add('reduce-motion');
                    else if (anim === 'fast') document.documentElement.classList.add('anim-fast');
                    else document.documentElement.classList.add('anim-smooth');

                    const customHex = localStorage.getItem('wallet-custom-hex');
                    const accent = localStorage.getItem('wallet-accent-color') || 'emerald';
                    if (accent === 'custom' && customHex) {
                        document.documentElement.style.setProperty('--primary', customHex);
                    }
                } catch (e) {}
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600&display=swap" rel="stylesheet" />

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
        <script defer src="https://cdn.jsdelivr.net/npm/flowbite@3.1.2/dist/flowbite.min.js"></script>
    </body>
</html>
