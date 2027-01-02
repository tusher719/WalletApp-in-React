import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { SharedData } from '@/types';
import { notify } from '@/utils/toast';
import { Link, useForm, usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { version } from '@/lib/version';
import '../../css/help.css';

const FAQS = [
    {
        question: 'Can I take my records out of the app?',
        answer: 'Yes. Records can be downloaded as CSV, Excel or PDF from the Records page, and Settings has a download of all your data.',
    },
    {
        question: 'When does a budget warn me?',
        answer: 'The bell at the top tells you when a budget is close to its limit and when it goes over. You choose what counts as close in the budget itself, under "Mark as near limit".',
    },
    {
        question: 'Can I change how the app looks?',
        answer: 'Use the sliders button at the top for the theme, colour, text size, spacing, and a sidebar or a top bar.',
    },
];

/** Help window, opened from the navigation with a `wallet-open-help` event. */
export default function HelpCenter() {
    const { email } = usePage<SharedData>().props.auth.user;
    const [open, setOpen] = useState(false);
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({ message: '' });

    useEffect(() => {
        const show = () => setOpen(true);
        window.addEventListener('wallet-open-help', show);
        return () => window.removeEventListener('wallet-open-help', show);
    }, []);

    const send = (event: FormEvent) => {
        event.preventDefault();
        post('/messages', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                reset();
                setOpen(false);
                notify.success('Message sent', `If it needs an answer, you get it at ${email}.`);
            },
        });
    };

    return <Dialog open={open} onOpenChange={(next) => { setOpen(next); clearErrors(); }}>
        <DialogContent className="help" tabIndex={-1} onOpenAutoFocus={(event) => { event.preventDefault(); (event.currentTarget as HTMLElement).focus(); }}>
            <header>
                <DialogTitle>Help</DialogTitle>
                <DialogDescription>Common questions, or write to us. <Link href="/about" onClick={() => setOpen(false)}>Version {version}, what’s new</Link></DialogDescription>
            </header>
            <section>
                <h3>Common questions</h3>
                {FAQS.map(({ question, answer }) => <details key={question} name="help-faq">
                    <summary>{question}<ChevronDown aria-hidden="true" /></summary>
                    <p>{answer}</p>
                </details>)}
            </section>
            <form onSubmit={send}>
                <label htmlFor="help-message">Send a message</label>
                <textarea id="help-message" rows={4} required maxLength={2000} placeholder="What went wrong, or what is missing?" value={data.message}
                    aria-invalid={!!errors.message} onChange={(event) => setData('message', event.target.value)} />
                <footer>
                    <p role={errors.message ? 'alert' : undefined}>{errors.message ?? `Answers go to ${email}`}</p>
                    <button type="submit" disabled={processing}>{processing ? 'Sending...' : 'Send message'}</button>
                </footer>
            </form>
        </DialogContent>
    </Dialog>;
}
