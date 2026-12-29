import ConfirmDialog from '@/components/ui/confirm-dialog';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/preferences';
import type { BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, Link, router } from '@inertiajs/react';
import dayjs from 'dayjs';
import { Mail, Trash2 } from 'lucide-react';
import { useState } from 'react';
import '../../../css/help.css';

interface Message { id: number; name: string; email: string; message: string; unread: boolean; sent_at: string }

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Messages', href: '/messages' }];

/** What people wrote in the Help window. Only the owner can open this page. */
export default function Index({ messages }: { messages: { data: Message[]; total: number; prev_page_url: string | null; next_page_url: string | null } }) {
    const [deleting, setDeleting] = useState<Message | null>(null);
    const [processing, setProcessing] = useState(false);

    const remove = () => deleting && router.delete(`/messages/${deleting.id}`, {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { setDeleting(null); notify.success('Message deleted'); },
    });

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Messages" />
        <div className="messages">
            <header>
                <h1>Messages</h1>
                <p>Sent from the Help window. Only you can see them.</p>
            </header>
            {messages.data.length === 0 ? <p className="messages-empty">No messages yet.</p> : <ul>
                {messages.data.map((message) => <li key={message.id}>
                    <div>
                        <h2>{message.name}{message.unread && <small>New</small>}</h2>
                        <p>{message.email} · <time dateTime={message.sent_at}>{formatDate(message.sent_at)}, {dayjs(message.sent_at).format('h:mm A')}</time></p>
                    </div>
                    <div>
                        <a href={`mailto:${message.email}`}><Mail aria-hidden="true" />Reply</a>
                        <button type="button" onClick={() => setDeleting(message)} aria-label={`Delete the message from ${message.name}`}><Trash2 aria-hidden="true" /></button>
                    </div>
                    <blockquote>{message.message}</blockquote>
                </li>)}
            </ul>}
            {(messages.prev_page_url || messages.next_page_url) && <nav aria-label="Pages of messages">
                {messages.prev_page_url && <Link href={messages.prev_page_url}>Newer</Link>}
                {messages.next_page_url && <Link href={messages.next_page_url}>Older</Link>}
            </nav>}
        </div>
        {deleting && <ConfirmDialog title="Delete this message?" confirmLabel="Delete" processing={processing} onConfirm={remove} onClose={() => setDeleting(null)}>
            The message from {deleting.name} cannot be brought back.
        </ConfirmDialog>}
    </AppLayout>;
}
