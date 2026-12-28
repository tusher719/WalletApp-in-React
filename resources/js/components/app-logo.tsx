import { Wallet } from 'lucide-react';
import { version } from '../../../package.json';

export default function AppLogo() {
    return (
        <>
            <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-9 shrink-0 items-center justify-center rounded-lg">
                <Wallet className="size-5" />
            </div>
            <div className="grid min-w-0 flex-1 gap-1 text-left">
                <span className="truncate text-sm leading-none font-semibold">Wallet App</span>
                <span className="text-sidebar-foreground/60 truncate text-[11px] leading-none">Version {version}</span>
            </div>
        </>
    );
}
