import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { formatDate } from '@/lib/preferences';
import { notify } from '@/utils/toast';
import { Copy, MessageCircle, Share2, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Money } from '../Dashboard/format';
import { ItemIcon, plural } from '../WalletCollection';
import GuestLink from './GuestLink';
import { FALLBACK, eventSections, eventText, type Expense, type Guests, type Payment, type SplitEvent } from './split';

/** A link to the guest page, or the account as text. What is shown and what is copied come from the same lines. */
export default function ShareDialog({ event, guests, expenses, payments, onClose }: { event: SplitEvent; guests: Guests; expenses: Expense[]; payments: Payment[]; onClose: () => void }) {
    const field = useRef<HTMLTextAreaElement>(null);
    const [what, setWhat] = useState<'link' | 'all' | 'owes'>('link');
    const link = what === 'link';
    const sections = eventSections(event, expenses, payments, what === 'all');
    const text = link ? `${event.name}\n${guests.url ?? ''}` : eventText(event, sections);
    const copied = link ? guests.url ?? '' : text;

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(copied);
        } catch {
            // Without https the browser only copies what is selected.
            field.current?.select();
            if (!document.execCommand('copy')) {
                notify.error('It could not be copied', 'Your browser does not allow it on this page.');
                return;
            }
        }
        notify.success('Copied', 'Paste it in the chat with your friends.');
        onClose();
    };
    // Mostly phones have this: it opens the list of apps, Messenger too. Closing that list is not an error.
    const share = () => navigator.share({ title: event.name, text }).then(onClose, () => undefined);

    return <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent showCloseButton={false} className="split-share">
            <header>
                <div><DialogTitle>Share with friends</DialogTitle><DialogDescription>{link ? 'A page that is always up to date.' : 'The account as it is now, as a text message.'}</DialogDescription></div>
                <button type="button" aria-label="Close" onClick={onClose}><X aria-hidden="true" /></button>
            </header>
            <div className="split-share-how" role="group" aria-label="What to send">
                {([{ value: 'link', label: 'Link' }, { value: 'all', label: 'Everything' }, { value: 'owes', label: 'Who owes what' }] as const).map(({ value, label }) =>
                    <button key={label} type="button" aria-pressed={what === value} onClick={() => setWhat(value)}>{label}</button>)}
            </div>
            {link ? <GuestLink event={event} guests={guests} /> : <div className="split-share-body" tabIndex={0} role="region" aria-label="What is sent">
                <div className="split-share-head">
                    <ItemIcon icon={event.icon ?? FALLBACK.icon} color={event.color ?? FALLBACK.color} />
                    <p>{event.name}<small>{formatDate(event.date)}, {plural(event.members.length, 'person', 'people')}</small></p>
                    <p>Total<strong><Money value={event.total} exact /></strong></p>
                </div>
                {sections.map(({ title, rows }) => <section key={title}>
                    <h3>{title}</h3>
                    {rows.length > 0 && <ul>{rows.map(({ label, note, amount, items }, index) => <li key={index}>
                        <p><span>{label}{note && <small>{note}</small>}</span><Money value={amount} exact /></p>
                        {items?.map((item, at) => <p key={at} data-item><span>{item.label}</span><Money value={item.amount} exact /></p>)}
                    </li>)}</ul>}
                </section>)}
            </div>}
            <textarea ref={field} className="sr-only" readOnly tabIndex={-1} aria-hidden="true" value={copied} />
            {(!link || guests.url) && <footer>
                {'share' in navigator && <button type="button" onClick={share}><Share2 aria-hidden="true" />More apps</button>}
                <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" />WhatsApp</a>
                <button type="button" data-primary onClick={copy}><Copy aria-hidden="true" />{link ? 'Copy link' : 'Copy text'}</button>
            </footer>}
        </DialogContent>
    </Dialog>;
}
