import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAppearance } from '@/hooks/use-appearance';
import { Monitor, Moon, Sun } from 'lucide-react';
import { HTMLAttributes } from 'react';

export default function AppearanceToggleDropdown({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const getCurrentIcon = () => {
        switch (appearance) {
            case 'dark':
                return <Moon className="h-5 w-5" />;
            case 'light':
                return <Sun className="h-5 w-5" />;
            default:
                return <Monitor className="h-5 w-5" />;
        }
    };

    return (
        <div className={className} {...props}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md">
                        {getCurrentIcon()}
                        <span className="sr-only">Toggle theme</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-36">
                    <DropdownMenuItem
                        onClick={() => updateAppearance('light')}
                        className={`flex items-center justify-between cursor-pointer ${appearance === 'light' ? 'bg-emerald-500/10 text-emerald-600 font-semibold dark:bg-emerald-500/20 dark:text-emerald-400' : ''}`}
                    >
                        <span className="flex items-center gap-2">
                            <Sun className="h-4 w-4" />
                            Light
                        </span>
                        {appearance === 'light' && <span className="text-xs">✓</span>}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() => updateAppearance('dark')}
                        className={`flex items-center justify-between cursor-pointer ${appearance === 'dark' ? 'bg-emerald-500/10 text-emerald-600 font-semibold dark:bg-emerald-500/20 dark:text-emerald-400' : ''}`}
                    >
                        <span className="flex items-center gap-2">
                            <Moon className="h-4 w-4" />
                            Dark
                        </span>
                        {appearance === 'dark' && <span className="text-xs">✓</span>}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() => updateAppearance('system')}
                        className={`flex items-center justify-between cursor-pointer ${appearance === 'system' ? 'bg-emerald-500/10 text-emerald-600 font-semibold dark:bg-emerald-500/20 dark:text-emerald-400' : ''}`}
                    >
                        <span className="flex items-center gap-2">
                            <Monitor className="h-4 w-4" />
                            System
                        </span>
                        {appearance === 'system' && <span className="text-xs">✓</span>}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
