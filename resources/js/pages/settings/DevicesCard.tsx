import { formatDate } from '@/lib/preferences';
import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import dayjs from 'dayjs';
import { LogOut, Monitor, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { plural } from '../wallets/WalletCollection';

export interface Device {
    key: string;
    current: boolean;
    browser: string;
    system: string;
    phone: boolean;
    ip: string | null;
    last_active: string;
}

function lastActive(time: string) {
    const minutes = dayjs().diff(time, 'minute');
    if (minutes < 2) return 'Active now';
    if (minutes < 60) return `Active ${minutes} minutes ago`;
    if (minutes < 24 * 60) return `Active ${plural(Math.floor(minutes / 60), 'hour')} ago`;
    return `Active on ${formatDate(time)}`;
}

export default function DevicesCard({ devices }: { devices: Device[] }) {
    const [busy, setBusy] = useState(false);
    const others = devices.filter((device) => !device.current).length;

    const signOut = (url: string, message: string) => {
        setBusy(true);
        router.delete(url, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => notify.success(message),
            onError: () => notify.error('The device could not be signed out. Please try again.'),
            onFinish: () => setBusy(false),
        });
    };

    if (devices.length === 0) return null;
    return (
        <section className="settings-card">
            <header className="settings-head">
                <h2>Signed-in devices</h2>
                {others > 0 && (
                    <button type="button" className="settings-button" data-danger disabled={busy} onClick={() => signOut(route('devices.destroy-others'), 'All other devices are signed out')}>
                        <LogOut aria-hidden="true" />
                        Sign out all others
                    </button>
                )}
            </header>
            <ul className="devices">
                {devices.map((device) => {
                    const Icon = device.phone ? Smartphone : Monitor;
                    const name = `${device.browser} on ${device.system}`;
                    return (
                        <li key={device.key} data-current={device.current || undefined}>
                            <Icon aria-hidden="true" />
                            <div>
                                <strong>{name}</strong>
                                <p>{[device.current ? null : lastActive(device.last_active), device.ip && `IP ${device.ip}`].filter(Boolean).join(' · ')}</p>
                            </div>
                            {device.current ? <span>This device</span> : (
                                <button type="button" className="settings-button" disabled={busy} aria-label={`Sign out ${name}`}
                                    onClick={() => signOut(route('devices.destroy', device.key), `${name} is signed out`)}>
                                    Sign out
                                </button>
                            )}
                        </li>
                    );
                })}
            </ul>
            {others === 0 && <p className="devices-note">No other device is signed in to your account.</p>}
        </section>
    );
}
