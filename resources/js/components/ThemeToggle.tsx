// resources/js/components/ThemeToggle.tsx
// VERSION: 1.0 - Theme Toggle Button with Dropdown

import React from 'react';
import { useTheme } from './ThemeProvider';
import { Sun, Moon, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ThemeToggleProps {
    variant?: 'button' | 'dropdown';
    className?: string;
}

export function ThemeToggle({ variant = 'dropdown', className = '' }: ThemeToggleProps) {
    const { theme, actualTheme, setTheme, toggleTheme } = useTheme();

    if (variant === 'button') {
        return (
            <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className={`h-9 w-9 rounded-full transition-all duration-300 hover:bg-gray-100 dark:hover:bg-gray-800 ${className}`}
                title={`Switch to ${actualTheme === 'dark' ? 'light' : 'dark'} mode`}
            >
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-amber-500" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-blue-400" />
                <span className="sr-only">Toggle theme</span>
            </Button>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className={`h-9 w-9 rounded-full transition-all duration-300 hover:bg-gray-100 dark:hover:bg-gray-800 ${className}`}
                >
                    <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-amber-500" />
                    <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-blue-400" />
                    <span className="sr-only">Toggle theme</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[140px]">
                <DropdownMenuItem
                    onClick={() => setTheme('light')}
                    className={`flex items-center gap-2 cursor-pointer ${theme === 'light' ? 'bg-accent' : ''}`}
                >
                    <Sun className="h-4 w-4 text-amber-500" />
                    <span>Light</span>
                    {theme === 'light' && <span className="ml-auto text-xs">✓</span>}
                </DropdownMenuItem>
                <DropdownMenuItem
                    onClick={() => setTheme('dark')}
                    className={`flex items-center gap-2 cursor-pointer ${theme === 'dark' ? 'bg-accent' : ''}`}
                >
                    <Moon className="h-4 w-4 text-blue-400" />
                    <span>Dark</span>
                    {theme === 'dark' && <span className="ml-auto text-xs">✓</span>}
                </DropdownMenuItem>
                <DropdownMenuItem
                    onClick={() => setTheme('system')}
                    className={`flex items-center gap-2 cursor-pointer ${theme === 'system' ? 'bg-accent' : ''}`}
                >
                    <Monitor className="h-4 w-4 text-gray-500" />
                    <span>System</span>
                    {theme === 'system' && <span className="ml-auto text-xs">✓</span>}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
