import AppLayout from '@/layouts/app-layout';
import { releases, type Kind } from '@/lib/changelog';
import { markVersionSeen, version } from '@/lib/version';
import { type BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, Link } from '@inertiajs/react';
import dayjs from 'dayjs';
import { Copy, ExternalLink, Search, Wallet } from 'lucide-react';
import { Fragment, useEffect, useState, useSyncExternalStore, version as react } from 'react';
import '../../css/about.css';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'About', href: '/about' }];
const CODE = 'https://github.com/tusher719/WalletApp-in-React';
const SHOWN = 6;
const NAMES: Record<Kind, string> = { new: 'New', improved: 'Improved', fixed: 'Fixed', removed: 'Removed' };
const PARTS = [
    { name: 'Records', href: '/wallet/records', text: 'what you earn and spend, with a photo of the bill' },
    { name: 'Budgets', href: '/wallet/budgets', text: 'a limit, and a warning before you reach it' },
    { name: 'Goals', href: '/wallet/goals', text: 'what you save for, and how far you are' },
    { name: 'Split', href: '/wallet/split', text: 'costs with friends, and who gives whom how much' },
    { name: 'Loans', href: '/transactions', text: 'what you lent and borrowed' },
    { name: 'Analytics', href: '/wallet/analytics', text: 'where your money goes' },
];

const day = (date: string) => dayjs(date).format('D MMM YYYY');

/** One change, with the **bold** and `code` of the list. */
function Text({ children }: { children: string }) {
    const area = children.match(/^([A-Z][\w ,&]{2,24}): /);
    const rest = area ? children.slice(area[0].length) : children;
    return <p>{area && <b>{area[1]} </b>}{(area ? rest[0].toUpperCase() + rest.slice(1) : rest).split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, index) => index % 2 === 0 ? <Fragment key={index}>{part}</Fragment> : part[0] === '`' ? <code key={index}>{part.slice(1, -1)}</code> : <b key={index}>{part.slice(2, -2)}</b>)}</p>;
}

/** The browser and system in words, for a message about a problem. */
function device() {
    const agent = navigator.userAgent;
    const browser = agent.match(/(Edg|OPR|SamsungBrowser|Firefox|Chrome)\/(\d+)/) ?? agent.match(/(Version)\/(\d+).*Safari/);
    const names: Record<string, string> = { Edg: 'Edge', OPR: 'Opera', SamsungBrowser: 'Samsung Internet', Version: 'Safari' };
    const system = ([['Android', /Android/], ['iPhone or iPad', /iPhone|iPad/], ['Windows', /Windows/], ['Mac', /Mac OS/], ['Linux', /Linux/]] as const).find(([, test]) => test.test(agent))?.[0];
    return [browser ? `${names[browser[1]] ?? browser[1]} ${browser[2]}` : 'Unknown browser', system].filter(Boolean).join(' on ');
}

const windowSize = () => `${window.innerWidth} × ${window.innerHeight}`;
const onResize = (changed: () => void) => {
    window.addEventListener('resize', changed);
    return () => window.removeEventListener('resize', changed);
};

function WhatsNew() {
    const [kind, setKind] = useState<Kind | 'all'>('all');
    const [search, setSearch] = useState('');
    const [count, setCount] = useState(SHOWN);
    const query = search.trim().toLowerCase();
    const found = releases.map((release) => ({ ...release, changes: release.changes.filter((change) => (kind === 'all' || change.kind === kind) && (!query || release.version.startsWith(query) || change.text.toLowerCase().includes(query))) })).filter(({ changes }) => changes.length);
    const pick = (next: Kind | 'all') => { setKind(next); setCount(SHOWN); };

    return <section className="about-card about-news">
        <header>
            <h2>What’s new</h2>
            <label><Search aria-hidden="true" /><input type="search" aria-label="Search what is new" placeholder="Search" value={search} onChange={(event) => { setSearch(event.target.value); setCount(SHOWN); }} /></label>
        </header>
        <div className="about-kinds" role="group" aria-label="Kind of change">{(['all', 'new', 'improved', 'fixed'] as const).map((key) => <button key={key} type="button" aria-pressed={key === kind} onClick={() => pick(key)}>{key === 'all' ? 'All' : NAMES[key]}</button>)}</div>
        {found.length === 0 && <p className="about-none">Nothing matches.</p>}
        <ol>{found.slice(0, count).map((release) => <li key={release.version}>
            <h3>{release.version}{release.version === version && <span>You have this one</span>}<time dateTime={release.to}>{release.from === release.to ? day(release.to) : `${day(release.from)} to ${day(release.to)}`}</time></h3>
            <ul>{release.changes.map(({ kind: own, text }, index) => <li key={index} data-kind={own}><small>{own && own !== release.changes[index - 1]?.kind && NAMES[own]}</small><Text>{text}</Text></li>)}</ul>
        </li>)}</ol>
        {found.length > count && <button type="button" className="about-more" onClick={() => setCount(count + 10)}>Show older versions<span>{found.length - count} more</span></button>}
    </section>;
}

/** What is new, what the app is for, and the facts that help with a problem. */
export default function About({ laravel }: { laravel: string }) {
    const [build, setBuild] = useState<string>();
    useEffect(markVersionSeen, []);
    useEffect(() => {
        // Written when the site is put online, so it is not there while developing.
        if (!import.meta.env.PROD) return;
        fetch('/build/release.txt').then((answer) => (answer.ok ? answer.text() : '')).then((text) => { if (/^[0-9a-f]{40}$/.test(text.trim())) setBuild(text.trim()); }).catch(() => {});
    }, []);

    const current = releases.find((release) => release.version === version) ?? releases[0];
    const browser = device();
    const screen = useSyncExternalStore(onResize, windowSize, () => '');
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const copy = async () => {
        try {
            await navigator.clipboard.writeText([`Wallet App ${version}${build ? ` (${build.slice(0, 8)})` : ''}`, browser, `Window ${screen}`, zone].join('\n'));
            notify.success('App info copied');
        } catch {
            notify.error('It could not be copied', 'Your browser does not allow it.');
        }
    };

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="About" />
        <div className="about">
            <header className="about-card about-top">
                <i aria-hidden="true"><Wallet /></i>
                <div><h1>Wallet App</h1><p>Version {version}, {day(current.to)}</p></div>
                <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('wallet-open-help'))}>Get help</button>
            </header>
            <WhatsNew />
            <div className="about-side">
                <section className="about-card">
                    <h2>About this app</h2>
                    <p>Wallet App shows where your money is and where it goes. You write it down or import it from a file. It is not connected to your bank and cannot move money.</p>
                    <ul className="about-parts">{PARTS.map(({ name, href, text }) => <li key={name}><Link href={href}>{name}</Link> {text}</li>)}</ul>
                </section>
                <section className="about-card">
                    <h2>App info<button type="button" onClick={copy}><Copy aria-hidden="true" />Copy</button></h2>
                    <dl>
                        <div><dt>Version</dt><dd>{version}</dd></div>
                        <div><dt>Updated</dt><dd>{day(current.to)}</dd></div>
                        {build && <div><dt>Build</dt><dd><a href={`${CODE}/commit/${build}`} target="_blank" rel="noreferrer">{build.slice(0, 8)}</a></dd></div>}
                        <div><dt>Started</dt><dd>{day(releases[releases.length - 1].from)}</dd></div>
                        <div><dt>Browser</dt><dd>{browser}</dd></div>
                        <div><dt>Window</dt><dd>{screen}</dd></div>
                        <div><dt>Time zone</dt><dd>{zone}</dd></div>
                    </dl>
                    <p>Copy this into your message when something goes wrong.</p>
                </section>
                <section className="about-card">
                    <h2>Your data</h2>
                    <p>Other users cannot see your records. Only an event in Split can be seen by others, when you make a link for it.</p>
                    <p><Link href="/settings/profile">Download or delete your data</Link></p>
                </section>
                <section className="about-card">
                    <h2>Made with</h2>
                    <dl>
                        <div><dt>Server</dt><dd>Laravel {laravel}</dd></div>
                        <div><dt>Pages</dt><dd>React {react}</dd></div>
                        <div><dt>Code</dt><dd><a href={CODE} target="_blank" rel="noreferrer">GitHub<ExternalLink aria-hidden="true" /></a></dd></div>
                    </dl>
                </section>
            </div>
        </div>
    </AppLayout>;
}
