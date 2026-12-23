import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, useForm } from '@inertiajs/react';
import { Check, Circle, Eye, EyeOff } from 'lucide-react';
import DevicesCard, { type Device } from './DevicesCard';
import { useRef, useState, type ComponentProps, type FormEventHandler } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Security settings', href: '/settings/password' }];

/** Only the first one is required by the server. */
const checks: [label: string, passes: (password: string) => boolean][] = [
    ['At least 8 characters', (password) => password.length >= 8],
    ['12 characters or more', (password) => password.length >= 12],
    ['Small and capital letters', (password) => /\p{Ll}/u.test(password) && /\p{Lu}/u.test(password)],
    ['A number', (password) => /\d/.test(password)],
    ['A symbol, like ! or #', (password) => /[^\p{L}\p{N}\s]/u.test(password)],
];

function strength(password: string) {
    const passed = checks.filter(([, passes]) => passes(password)).length;
    if (!password) return { level: 0, label: 'Not entered yet' };
    if (password.length < 8) return { level: 1, label: 'Too short' };
    if (passed <= 2) return { level: 2, label: 'Weak' };
    return passed < 5 ? { level: 3, label: 'Good' } : { level: 4, label: 'Strong' };
}

function PasswordField({ label, error, hint, ...props }: ComponentProps<'input'> & { label: string; error?: string; hint?: string }) {
    const [shown, setShown] = useState(false);
    return (
        <div>
            <label htmlFor={props.id}>{label}</label>
            <div className="password-field">
                <Input {...props} type={shown ? 'text' : 'password'} required />
                <button type="button" onClick={() => setShown(!shown)} aria-label={`${shown ? 'Hide' : 'Show'} ${label.toLowerCase()}`}>
                    {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </button>
            </div>
            {hint && !error && <small>{hint}</small>}
            <InputError className="mt-2" message={error} />
        </div>
    );
}

export default function Password({ devices }: { devices: Device[] }) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);
    const { data, setData, errors, put, reset, processing } = useForm({ current_password: '', password: '', password_confirmation: '' });
    const { level, label } = strength(data.password);
    const differs = data.password_confirmation !== '' && data.password_confirmation !== data.password;

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                notify.success('Password changed');
            },
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }
                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Security settings" />
            <SettingsLayout>
                <div className="settings-columns">
                    <form onSubmit={submit} className="settings-card settings-form">
                        <header className="settings-head">
                            <h2>Change password</h2>
                        </header>
                        <div className="settings-fields">
                            <div className="is-wide">
                                <PasswordField label="Current password" id="current_password" ref={currentPasswordInput} autoComplete="current-password"
                                    value={data.current_password} onChange={(event) => setData('current_password', event.target.value)} error={errors.current_password} />
                            </div>
                            <PasswordField label="New password" id="password" ref={passwordInput} autoComplete="new-password"
                                value={data.password} onChange={(event) => setData('password', event.target.value)} error={errors.password} />
                            <PasswordField label="New password again" id="password_confirmation" autoComplete="new-password"
                                value={data.password_confirmation} onChange={(event) => setData('password_confirmation', event.target.value)}
                                error={errors.password_confirmation} hint={differs ? 'Not the same yet' : data.password_confirmation ? 'Both are the same' : undefined} />
                        </div>
                        <footer className="settings-foot">
                            <span>Other devices stay signed in. You can sign them out below.</span>
                            <button type="submit" className="settings-button" data-primary
                                disabled={processing || !data.current_password || data.password.length < 8 || data.password !== data.password_confirmation}>
                                Change password
                            </button>
                        </footer>
                    </form>

                    <section className="settings-card strength" data-level={level}>
                        <header className="settings-head">
                            <h2>Strength</h2>
                            <strong role="status">{label}</strong>
                        </header>
                        <div>
                            <div className="strength-bar" aria-hidden="true"><i /><i /><i /><i /></div>
                            <ul>
                                {checks.map(([text, passes]) => {
                                    const passed = passes(data.password);
                                    const Icon = passed ? Check : Circle;
                                    return (
                                        <li key={text} data-passed={passed || undefined}>
                                            <Icon aria-hidden="true" />
                                            {text}
                                            {passed && <span className="sr-only">, done</span>}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </section>
                </div>
                <DevicesCard devices={devices} />
            </SettingsLayout>
        </AppLayout>
    );
}
