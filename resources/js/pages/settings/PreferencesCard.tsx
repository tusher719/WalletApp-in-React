import { savePreferences } from '@/hooks/use-save-preferences';
import { DATE_FORMATS, type Preferences } from '@/lib/preferences';
import dayjs from 'dayjs';

export default function PreferencesCard({ preferences, accounts }: { preferences: Preferences; accounts: { id: number; name: string }[] }) {
    const account = accounts.some(({ id }) => id === preferences.default_account_id) ? preferences.default_account_id : null;

    return (
        <section className="settings-card">
            <header className="settings-head">
                <h2>Preferences</h2>
                <p>Saved as you choose</p>
            </header>
            <div className="settings-fields" data-columns="3">
                <div>
                    <label htmlFor="default_account">Account for new transactions</label>
                    <select id="default_account" value={account ?? ''} onChange={(event) => savePreferences({ default_account_id: Number(event.target.value) || null })}>
                        <option value="">The one used last</option>
                        {accounts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="week_start">Week starts on</label>
                    <select id="week_start" value={preferences.week_start} onChange={(event) => savePreferences({ week_start: Number(event.target.value) as Preferences['week_start'] })}>
                        <option value={6}>Saturday</option>
                        <option value={0}>Sunday</option>
                        <option value={1}>Monday</option>
                    </select>
                    <small>Weekly budgets use it too.</small>
                </div>
                <div>
                    <label htmlFor="date_format">Dates look like</label>
                    <select id="date_format" value={preferences.date_format} onChange={(event) => savePreferences({ date_format: event.target.value as Preferences['date_format'] })}>
                        {Object.keys(DATE_FORMATS).map((format) => <option key={format} value={format}>{dayjs().format(format)}</option>)}
                    </select>
                </div>
            </div>
        </section>
    );
}
