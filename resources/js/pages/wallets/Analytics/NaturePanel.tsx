import { Link } from '@inertiajs/react';
import { Money } from '../Dashboard/format';
import { Versus, type Report } from './analytics';

const NAMES = { must: 'Must', need: 'Need', want: 'Want', none: 'Not set' };
const SHOWN = 4;

export default function NaturePanel({ report }: { report: Report }) {
    const { nature, summary: [{ expense: total }], periods } = report;
    const share = (value: number) => (total ? (value / total) * 100 : 0);
    const unset = nature.find((group) => group.nature === 'none')!;
    // "Not set" is a gap to fill and not a kind of spending, so it only shows when there is some.
    const groups = nature.filter((group) => group.nature !== 'none' || group.total > 0);

    return <section className="dash-panel an-body">
        <header className="dash-head"><h2>Must, need or want</h2></header>
        {total === 0 ? <p className="dash-empty">No spending in this period.</p> : <>
            <div className="an-share" aria-hidden="true">
                {groups.filter((group) => group.total > 0).map((group) => <i key={group.nature} data-nature={group.nature} style={{ flexGrow: group.total }} />)}
            </div>
            <ul className="an-natures">
                {groups.map((group) => <li key={group.nature}>
                    <i data-nature={group.nature} aria-hidden="true" />
                    <div>
                        <strong>{NAMES[group.nature]}</strong>
                        <p>{group.categories.length === 0 ? 'Nothing spent'
                            : group.categories.slice(0, SHOWN).map(({ name }) => name).join(', ') + (group.categories.length > SHOWN ? ` and ${group.categories.length - SHOWN} more` : '')}</p>
                    </div>
                    <div>
                        <strong><Money value={group.total} /></strong>
                        <p>{group.total > 0 && share(group.total) < 1 ? 'under 1' : Math.round(share(group.total))}% of spending
                            {periods.length > 1 && <Versus value={group.total} before={group.previous} goodWhenUp={false} />}</p>
                    </div>
                </li>)}
            </ul>
            {unset.total > 0 && <p className="an-note">Choose a nature for {unset.categories.length === 1 ? unset.categories[0].name : 'these categories'} to count {unset.categories.length === 1 ? 'it' : 'them'} above. <Link href="/walletcat">Open Categories</Link></p>}
        </>}
    </section>;
}
