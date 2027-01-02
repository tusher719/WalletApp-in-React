import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import type { Notices } from '@/components/NoticeBell';
import { type User } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { HelpCircle, Info, LogOut, MessageSquare, Settings } from 'lucide-react';

interface UserMenuContentProps {
    user: User;
    /** Adds a Help item. Left out where Help already has its own button. */
    onHelp?: () => void;
}

export function UserMenuContent({ user, onHelp }: UserMenuContentProps) {
    const cleanup = useMobileNavigation();
    const { notices } = usePage<{ notices?: Notices | null }>().props;
    const isOwner = typeof notices?.messages === 'number';

    return (
        <>
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <UserInfo user={user} showEmail={true} />
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
                <DropdownMenuItem asChild>
                    <Link className="block w-full" href={route('profile.edit')} as="button" prefetch onClick={cleanup}>
                        <Settings className="mr-2" />
                        Settings
                    </Link>
                </DropdownMenuItem>
                {isOwner && (
                    <DropdownMenuItem asChild>
                        <Link className="block w-full" href="/messages" as="button" onClick={cleanup}>
                            <MessageSquare className="mr-2" />
                            Messages
                        </Link>
                    </DropdownMenuItem>
                )}
                {onHelp && (
                    <DropdownMenuItem onSelect={onHelp}>
                        <HelpCircle className="mr-2" />
                        Help
                    </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                    <Link className="block w-full" href="/about" as="button" onClick={cleanup}>
                        <Info className="mr-2" />
                        About
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link className="block w-full" method="post" href={route('logout')} as="button" onClick={cleanup}>
                    <LogOut className="mr-2" />
                    Log out
                </Link>
            </DropdownMenuItem>
        </>
    );
}
