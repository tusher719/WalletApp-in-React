import { type ReactNode } from 'react';
import '../../css/status-page.css';

const HAPPY = 'M166 122q9 8 18 0', WORRIED = 'M166 127q9 -8 18 0';

/** The wallet of the logo with a face. public/offline.html has a copy, because that page has to work without the app. */
function WalletFace({ mouth, dizzy = false }: { mouth: string; dizzy?: boolean }) {
    return <g className="scene-wallet">
        <path className="scene-flap" d="M132 72 196 52a10 10 0 0 1 13 9v14z" />
        <rect className="scene-body" x="122" y="68" width="106" height="84" rx="18" />
        <path className="scene-seam" d="M134 80h82" />
        {dizzy
            ? <path className="scene-line" d="m152 97 10 10m0-10-10 10m26-10 10 10m0-10-10 10" />
            : <g className="scene-eyes">
                <ellipse cx="157" cy="103" rx="8" ry="9" /><ellipse cx="185" cy="103" rx="8" ry="9" />
                <g className="scene-pupils"><circle cx="158" cy="104" r="4" /><circle cx="186" cy="104" r="4" /></g>
            </g>}
        <path className="scene-line" d={mouth} />
        <rect className="scene-clasp" x="204" y="98" width="34" height="24" rx="12" /><circle className="scene-button" cx="216" cy="110" r="4" />
    </g>;
}

const Coin = ({ x, y, late = 0 }: { x: number; y: number; late?: number }) => <g className="scene-coin" style={{ animationDelay: `${-late}s` }}>
    <circle cx={x} cy={y} r="10" /><path d={`M${x} ${y - 5}v10`} />
</g>;

const Gear = ({ x, y, size, back = false }: { x: number; y: number; size: number; back?: boolean }) => <g className={`scene-gear${back ? ' is-back' : ''}`}>
    {Array.from({ length: 8 }, (_, at) => <rect key={at} x={x - size * 0.2} y={y - size * 1.12} width={size * 0.4} height={size * 0.4} rx="2" transform={`rotate(${at * 45} ${x} ${y})`} />)}
    <circle cx={x} cy={y} r={size * 0.88} /><circle className="scene-hole" cx={x} cy={y} r={size * 0.34} />
</g>;

const SCENES: Record<number, ReactNode> = {
    403: <>
        <WalletFace mouth="M167 124h16" />
        <g className="scene-lock"><path d="M81 104V90a14 14 0 0 1 28 0v14" /><rect x="72" y="102" width="46" height="36" rx="9" /><circle cx="95" cy="117" r="4" /><path d="M95 119v8" /></g>
        <Coin x={268} y={84} /><Coin x={290} y={120} late={1.4} />
    </>,
    404: <>
        <text className="scene-digit" x="66" y="154">4</text><text className="scene-digit is-late" x="294" y="154">4</text>
        <WalletFace mouth={WORRIED} />
        <g className="scene-lens"><circle cx="150" cy="44" r="15" /><path d="m161 55 13 13" /></g>
        <Coin x={110} y={40} /><Coin x={246} y={36} late={1.2} />
    </>,
    500: <>
        <WalletFace mouth="M163 126q4 -6 8 0t8 0 8 0" dizzy />
        <g className="scene-stars"><path d="m142 38 3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /><path d="m176 24 3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /><path d="m212 34 3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /></g>
        <path className="scene-bolt" d="M88 78 72 108h14l-6 26 24-34H90l8-22z" /><path className="scene-bolt is-late" d="M280 78 264 108h14l-6 26 24-34h-14l8-22z" />
    </>,
    503: <>
        <Gear x={84} y={96} size={30} /><Gear x={124} y={54} size={19} back /><Gear x={276} y={84} size={24} back />
        <WalletFace mouth={HAPPY} />
        <g className="scene-wrench"><path d="M284 152 256 124" /><path d="M258 110a13 13 0 1 0 2 18l-9-3-2-8z" /></g>
    </>,
};

/** The moving picture on the error page. */
export default function StatusScene({ status }: { status: number }) {
    return <svg className="status-scene" viewBox="0 0 360 190" aria-hidden="true">
        <ellipse className="scene-shadow" cx="180" cy="172" rx="62" ry="7" />
        {SCENES[status] ?? SCENES[500]}
    </svg>;
}
