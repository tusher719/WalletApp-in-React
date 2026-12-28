import { type ReactNode } from 'react';

const TURN = Math.PI * 2;
const range = (count: number) => Array.from({ length: count }, (_, index) => index);
const curve = (points: number, at: (step: number) => [number, number]) =>
    'M' + range(points + 1).map((step) => at(step / points).map((value) => value.toFixed(1)).join(' ')).join('L');

/** The round ornament of a banknote. */
const rosette = (x: number, y: number, size: number, petals: number, lines = 9) =>
    range(lines).map((line) =>
        curve(240, (step) => {
            const radius = size * (0.68 + 0.32 * Math.cos(petals * step * TURN + line * 0.7));
            return [x + radius * Math.cos(step * TURN), y + radius * Math.sin(step * TURN)];
        }),
    );
const waves = range(16).map((line) =>
    curve(150, (step) => {
        const x = step * 1200;
        return [x, 90 + 62 * Math.sin(x / 130 + line * 0.2) * Math.cos(x / 420 + line * 0.13)];
    }),
);
const weave = range(26).map((line) =>
    curve(150, (step) => {
        const x = step * 1200;
        return [x, line * 8 - 10 + 16 * Math.sin(x / 55 + line * (line % 2 ? 0.5 : -0.5))];
    }),
);

const draw = (lines: string[]) => lines.map((line) => <path key={line} d={line} />);

/** `lines` are in the accent color, those in <g> white. The names are also in User::COVERS. */
export const COVERS: Record<string, { label: string; art: ReactNode }> = {
    waves: { label: 'Waves', art: <>{draw(waves)}<g>{draw(rosette(1010, 90, 62, 9))}</g></> },
    rosettes: {
        label: 'Rosettes',
        art: <>{draw([...rosette(640, 60, 120, 14), ...rosette(1140, 150, 130, 16)])}<g>{draw([...rosette(890, 95, 74, 8), ...rosette(380, 120, 60, 11)])}</g></>,
    },
    coins: {
        label: 'Coins',
        art: <>{range(5).flatMap((row) => range(28).map((column) => range(3).map((ring) => (
            <circle key={`${row}-${column}-${ring}`} cx={column * 46 + (row % 2) * 23} cy={row * 44 + 2} r={30 - ring * 8} />
        ))))}</>,
    },
    weave: { label: 'Weave', art: draw(weave) },
    plain: { label: 'Plain', art: null },
};

/** The banner of the profile: a drawn cover, or the user's own picture. */
export default function Cover({ name, picture }: { name: string; picture?: string | null }) {
    if (name === 'picture' && picture) return <span className="cover"><img src={picture} alt="" /></span>;
    return (
        <span className="cover" aria-hidden="true">
            <svg viewBox="0 0 1200 180" preserveAspectRatio="xMaxYMid slice">{(COVERS[name] ?? COVERS.waves).art}</svg>
        </span>
    );
}
