import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { formatDate, preferences } from '@/lib/preferences';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { DatePickerInput } from '@mantine/dates';
import dayjs from 'dayjs';
import { Download } from 'lucide-react';
import { type FormEventHandler } from 'react';
import ActivityChart, { type Activity } from './ActivityChart';
import PreferencesCard from './PreferencesCard';
import ProfilePhoto from './ProfilePhoto';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Profile settings', href: '/settings/profile' }];
const BIO_LENGTH = 300;

interface Props {
    mustVerifyEmail: boolean;
    status?: string;
    activity: Activity;
    accounts: { id: number; name: string }[];
}

export default function Profile({ mustVerifyEmail, status, activity, accounts }: Props) {
    const { user } = usePage<SharedData>().props.auth;
    const { data, setData, patch, errors, processing, recentlySuccessful, isDirty, setDefaults } = useForm({
        name: user.name,
        email: user.email,
        phone: user.phone ?? '',
        birthday: user.birthday ?? '',
        occupation: user.occupation ?? '',
        bio: user.bio ?? '',
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        patch(route('profile.update'), { preserveScroll: true, onSuccess: () => setDefaults() });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profile settings" />
            <SettingsLayout>
                <div className="settings-columns">
                    <form onSubmit={submit} className="settings-card settings-form">
                        <header className="settings-head">
                            <h2>Personal information</h2>
                        </header>
                        <div className="settings-fields">
                            <div>
                                <label htmlFor="name">Name</label>
                                <Input id="name" value={data.name} onChange={(event) => setData('name', event.target.value)} required maxLength={255} autoComplete="name" />
                                <InputError className="mt-2" message={errors.name} />
                            </div>
                            <div>
                                <label htmlFor="email">Email address</label>
                                <Input id="email" type="email" value={data.email} onChange={(event) => setData('email', event.target.value)} required autoComplete="username" />
                                <InputError className="mt-2" message={errors.email} />
                            </div>
                            {mustVerifyEmail && user.email_verified_at === null && (
                                <p className="is-wide text-muted-foreground text-sm">
                                    Your email address is unverified.{' '}
                                    <Link href={route('verification.send')} method="post" as="button" className="text-foreground cursor-pointer underline underline-offset-4">
                                        Send the verification email again.
                                    </Link>
                                    {status === 'verification-link-sent' && ' A new link has been sent.'}
                                </p>
                            )}
                            <div>
                                <label htmlFor="phone">Phone</label>
                                <Input id="phone" type="tel" value={data.phone} onChange={(event) => setData('phone', event.target.value)} maxLength={20} autoComplete="tel" placeholder="Optional" />
                                <InputError className="mt-2" message={errors.phone} />
                            </div>
                            <div>
                                <label htmlFor="birthday">Birthday</label>
                                <DatePickerInput id="birthday" value={data.birthday || null} onChange={(date) => setData('birthday', date ?? '')} clearable placeholder="Optional"
                                    defaultLevel="decade" defaultDate={data.birthday || '2000-01-01'} minDate="1900-01-02" maxDate={dayjs().subtract(1, 'day').format('YYYY-MM-DD')}
                                    firstDayOfWeek={preferences().week_start} valueFormatter={({ date }) => (typeof date === 'string' ? formatDate(date) : '')} />
                                <InputError className="mt-2" message={errors.birthday} />
                            </div>
                            <div className="is-wide">
                                <label htmlFor="occupation">Occupation</label>
                                <Input id="occupation" value={data.occupation} onChange={(event) => setData('occupation', event.target.value)} maxLength={80} autoComplete="organization-title" placeholder="Optional" />
                                <InputError className="mt-2" message={errors.occupation} />
                            </div>
                            <div className="is-wide">
                                <label htmlFor="bio">About you <span>{data.bio.length} of {BIO_LENGTH}</span></label>
                                <textarea id="bio" rows={3} value={data.bio} onChange={(event) => setData('bio', event.target.value)} maxLength={BIO_LENGTH} placeholder="Optional" />
                                <InputError className="mt-2" message={errors.bio} />
                            </div>
                        </div>
                        <footer className="settings-foot">
                            <span role="status">{recentlySuccessful ? 'Saved' : isDirty ? 'Not saved yet' : 'You sign in with this email.'}</span>
                            <button type="submit" className="settings-button" data-primary disabled={processing || !isDirty}>
                                Save changes
                            </button>
                        </footer>
                    </form>

                    <div className="settings-stack">
                        <ProfilePhoto user={user} />
                        <section className="settings-card settings-row">
                            <div>
                                <h2>Your data</h2>
                                <p>Everything you entered, as Excel-ready files and a full backup in one ZIP.</p>
                            </div>
                            <a href={route('settings.download')} download className="settings-button">
                                <Download aria-hidden="true" />
                                Download
                            </a>
                        </section>
                    </div>
                </div>
                <ActivityChart activity={activity} />
                <PreferencesCard preferences={user.preferences} accounts={accounts} />
                <DeleteUser />
            </SettingsLayout>
        </AppLayout>
    );
}
