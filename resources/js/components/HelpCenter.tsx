import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { device } from '@/lib/device';
import { HELP, type Answer } from '@/lib/help';
import { version } from '@/lib/version';
import type { SharedData } from '@/types';
import { notify } from '@/utils/toast';
import { Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, ChevronDown, Search } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import '../../css/help.css';

const ABOUT = [
    { key: 'Problem', hint: 'What did you do, and what happened then?' },
    { key: 'Idea', hint: 'What would you like the app to do?' },
    { key: 'Question', hint: 'What would you like to know?' },
] as const;
/** What the server takes, less the room for the first line and the app info. */
const LONGEST = 1700;

const send = (name: string) => window.dispatchEvent(new CustomEvent(name));

/** Help window, opened from the navigation with a `wallet-open-help` event. */
export default function HelpCenter() {
    const { url, props } = usePage<SharedData>();
    const { email } = props.auth.user;
    const [open, setOpen] = useState(false);
    const [writing, setWriting] = useState(false);
    const [search, setSearch] = useState('');
    const [about, setAbout] = useState<(typeof ABOUT)[number]['key']>('Problem');
    const [withInfo, setWithInfo] = useState(true);
    const { data, setData, post, processing, errors, reset, clearErrors, transform } = useForm({ message: '' });
    const field = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        const show = () => { setWriting(false); setSearch(''); setOpen(true); };
        window.addEventListener('wallet-open-help', show);
        return () => window.removeEventListener('wallet-open-help', show);
    }, []);

    // On a phone the keyboard would cover the window at once.
    useEffect(() => { if (writing && matchMedia('(hover: hover)').matches) field.current?.focus(); }, [writing]);

    const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = (subject: string, { question, answer, words: other }: Answer) => { const text = `${subject} ${question} ${answer} ${other ?? ''}`.toLowerCase(); return words.every((word) => text.includes(word)); };
    const found = HELP.map(({ subject, answers }) => ({ subject, answers: answers.filter((item) => matches(subject, item)) })).filter(({ answers }) => answers.length);
    const info = `Version ${version}, ${device()}, page ${url.split('?')[0]}`;
    const close = () => setOpen(false);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        transform(({ message }) => ({ message: [about, message.trim(), withInfo && info].filter(Boolean).join('\n\n') }));
        post('/messages', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                reset();
                close();
                notify.success('Message sent', `If it needs an answer, you get it at ${email}.`);
            },
            onError: (messages) => { if (!messages.message) notify.error('The message was not sent'); },
        });
    };

    return <Dialog open={open} onOpenChange={(next) => { setOpen(next); clearErrors(); }}>
        <DialogContent className="help" tabIndex={-1} onOpenAutoFocus={(event) => { event.preventDefault(); (event.currentTarget as HTMLElement).focus(); }}>
            <header>
                {writing && <button type="button" className="help-back" aria-label="Back to the questions" onClick={() => { setWriting(false); clearErrors(); }}><ArrowLeft aria-hidden="true" /></button>}
                <div>
                    <DialogTitle>{writing ? 'Write to us' : 'Help'}</DialogTitle>
                    <DialogDescription>{writing ? `The answer goes to ${email}` : 'Find an answer, or write to us.'}</DialogDescription>
                </div>
            </header>

            {writing ? <form onSubmit={submit}>
                <div className="help-body">
                    <fieldset>
                        <legend>What is it about?</legend>
                        <div className="help-about">{ABOUT.map(({ key }) => <label key={key}><input type="radio" name="help-about" checked={key === about} onChange={() => setAbout(key)} />{key}</label>)}</div>
                    </fieldset>
                    <label htmlFor="help-message">Message</label>
                    <textarea ref={field} id="help-message" rows={6} required maxLength={LONGEST} placeholder={ABOUT.find(({ key }) => key === about)?.hint} value={data.message}
                        aria-invalid={!!errors.message} aria-describedby="help-note" onChange={(event) => { clearErrors(); setData('message', event.target.value); }} />
                    <p id="help-note" className="help-note" role={errors.message ? 'alert' : undefined}>{errors.message ?? (data.message.length > LONGEST - 200 ? `${LONGEST - data.message.length} characters left` : '')}</p>
                    <label className="help-info"><input type="checkbox" checked={withInfo} onChange={(event) => setWithInfo(event.target.checked)} /><span>Send app info along<small>{info}</small></span></label>
                </div>
                <footer><button type="submit" className="help-main" disabled={processing || !data.message.trim()}>{processing ? 'Sending…' : 'Send message'}</button></footer>
            </form> : <>
                <label className="help-search"><Search aria-hidden="true" /><input type="search" aria-label="Search the questions" placeholder="Search, e.g. import or budget" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
                <div className="help-body">
                    {found.map(({ subject, answers }) => <section key={subject}>
                        <h3>{subject}</h3>
                        {answers.map(({ question, answer, link }) => <details key={question} name="help-faq">
                            <summary>{question}<ChevronDown aria-hidden="true" /></summary>
                            <p>{answer}</p>
                            {link && ('href' in link ? <Link href={link.href} onClick={close}>{link.label}<ArrowRight aria-hidden="true" /></Link> : <button type="button" onClick={() => { close(); send(link.event); }}>{link.label}<ArrowRight aria-hidden="true" /></button>)}
                        </details>)}
                    </section>)}
                    {found.length === 0 && <p className="help-none">No answer for “{search.trim()}” yet. Write to us and we will help.</p>}
                </div>
                <footer>
                    <Link href="/about" onClick={close}>Version {version}</Link>
                    <p>{found.length > 0 && 'Not in the list?'}</p>
                    <button type="button" className="help-main" onClick={() => setWriting(true)}>Write to us</button>
                </footer>
            </>}
        </DialogContent>
    </Dialog>;
}
