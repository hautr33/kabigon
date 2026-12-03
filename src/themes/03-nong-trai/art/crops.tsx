// Cây trồng & ô đất (vẽ SVG → texture cho Pixi). Phong cách cartoon mũm mĩm: viền nâu dày, màu phẳng,
// một mảng tối nhẹ + chấm sáng, quả chín có mặt cười.
// Mỗi cây vẽ trong khung viewBox "-30 -74 60 80": gốc cây ở (0, 0), cao dần lên trên (y âm).
import type { ReactNode } from 'react';
import type { CropId } from '../data';
import { C, INK, OL, R, line } from './common';

export const PLANT_VIEW = { x: -30, y: -74, w: 60, h: 80 };
export type PlantStage = 'young' | 'mature' | 'ripe';

// Thân / cuống: nét màu có viền
const stem = (d: string, color: string = C.stem, w = 2.6) => (
    <>
        <path d={d} stroke={INK} strokeWidth={w + 2.6} fill="none" {...R} />
        <path d={d} stroke={color} strokeWidth={w} fill="none" {...R} />
    </>
);

// Mặt cười kawaii: 2 mắt đen có chấm sáng, miệng cong, má hồng
export function Face({ x, y, s = 1, eyes = 'dot' }: { x: number; y: number; s?: number; eyes?: 'dot' | 'happy' }) {
    const dx = 3.3 * s;
    return (
        <g>
            {eyes === 'dot' ? <>
                <ellipse cx={x - dx} cy={y} rx={1.25 * s} ry={1.55 * s} fill={INK} />
                <ellipse cx={x + dx} cy={y} rx={1.25 * s} ry={1.55 * s} fill={INK} />
                <circle cx={x - dx + 0.45 * s} cy={y - 0.6 * s} r={0.5 * s} fill="#fff" />
                <circle cx={x + dx + 0.45 * s} cy={y - 0.6 * s} r={0.5 * s} fill="#fff" />
            </> : <>
                <path d={`M${x - dx - 1.4 * s} ${y + 0.5 * s}q${1.4 * s} ${-2 * s} ${2.8 * s} 0M${x + dx - 1.4 * s} ${y + 0.5 * s}q${1.4 * s} ${-2 * s} ${2.8 * s} 0`} stroke={INK} strokeWidth={1.1 * s} fill="none" {...R} />
            </>}
            <path d={`M${x - 1.3 * s} ${y + 1.9 * s}q${1.3 * s} ${1.3 * s} ${2.6 * s} 0`} stroke={INK} strokeWidth={0.95 * s} fill="none" {...R} />
            <ellipse cx={x - dx - 1.7 * s} cy={y + 2 * s} rx={1.6 * s} ry={1 * s} fill="#ff7f9d" opacity="0.65" />
            <ellipse cx={x + dx + 1.7 * s} cy={y + 2 * s} rx={1.6 * s} ry={1 * s} fill="#ff7f9d" opacity="0.65" />
        </g>
    );
}

// chấm sáng trắng
const shine = (x: number, y: number, rx: number, ry: number, rot = -30, o = 0.7) => (
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={o} transform={`rotate(${rot} ${x} ${y})`} />
);

// ---------------- Lá dùng chung ----------------
const leafShape = (x: number, y: number, len: number, wid: number, rot: number, fill: string = C.leaf) => (
    <path
        d={`M0 0C${-wid} ${-len * 0.25} ${-wid} ${-len * 0.75} 0 ${-len}C${wid} ${-len * 0.75} ${wid} ${-len * 0.25} 0 0Z`}
        transform={`translate(${x} ${y}) rotate(${rot})`}
        fill={fill}
    />
);
const leafVein = (x: number, y: number, len: number, rot: number) => (
    <path d={`M0 -2L0 ${-len * 0.75}`} transform={`translate(${x} ${y}) rotate(${rot})`} stroke={C.leafL} strokeWidth="1.2" opacity="0.8" {...R} />
);

// ---------------- Giai đoạn chung ----------------
export function SeedArt() {
    return (
        <g>
            <OL w={1.8}><ellipse cx="0" cy="-1" rx="10" ry="4.6" fill="#8a5432" /></OL>
            <ellipse cx="-1" cy="-2.4" rx="6" ry="2" fill="#a0653c" />
            {[[-4, -2], [1, -3], [4.5, -1.4]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="1.5" ry="1.1" fill="#f6dfa8" stroke={INK} strokeWidth="0.7" />)}
        </g>
    );
}

export function SproutArt() {
    return (
        <g>
            {stem('M0 0Q.6 -6 0 -12', C.stem, 2.2)}
            <OL w={1.6}>
                {leafShape(-0.5, -11, 11, 6, -62, C.leafL)}
                {leafShape(0.5, -12, 11, 6, 58, C.leaf)}
            </OL>
            <circle cx="-6" cy="-15" r="1" fill="#fff" opacity="0.7" />
        </g>
    );
}

export function WitheredArt() {
    return (
        <g>
            {stem('M-5 0Q-8 -10 -3 -18Q0 -21 5 -19', '#a07a52', 2.4)}
            {stem('M4 0Q6 -8 11 -11', '#a07a52', 2.2)}
            <OL w={1.4}>
                {leafShape(5, -19, 9, 4.5, 110, '#c49a63')}
                {leafShape(11, -11, 7, 3.6, 120, '#b98d58')}
                <ellipse cx="-10" cy="-1" rx="4.5" ry="1.8" fill="#c9a06b" transform="rotate(-15 -10 -1)" />
            </OL>
        </g>
    );
}

export function WeedArt() {
    return (
        <g>
            <OL w={1.4}>
                <path d="M0 0L-7 -10L-2 -5L-1 -14L1.5 -5L6 -12L3.5 -2L9 -6L5 0Z" fill="#5c9a33" />
            </OL>
            <path d="M-1 -1L-1 -9M2 -2L4 -8" stroke="#7fc04f" strokeWidth="1" {...R} />
            <circle cx="6" cy="-12" r="1.6" fill="#fff6a8" stroke={INK} strokeWidth="0.6" />
        </g>
    );
}

// Sâu xanh mũm mĩm
export function BugArt() {
    return (
        <g>
            <OL w={1.3}>
                <circle cx="-7" cy="-3" r="3.6" fill="#a6e35a" />
                <circle cx="-2.5" cy="-4.2" r="3.9" fill="#b6ec6c" />
                <circle cx="2.4" cy="-4" r="4" fill="#a6e35a" />
                <circle cx="7.4" cy="-5.6" r="4.6" fill="#c3f07c" />
            </OL>
            <path d="M6 -10L4.5 -13.5M9 -10L10.5 -13.5" stroke={INK} strokeWidth="1" {...R} />
            <circle cx="4.5" cy="-13.8" r="0.9" fill="#ff7f9d" />
            <circle cx="10.6" cy="-13.8" r="0.9" fill="#ff7f9d" />
            <circle cx="6.4" cy="-6.4" r="0.9" fill={INK} />
            <circle cx="9.4" cy="-6.4" r="0.9" fill={INK} />
            <path d="M7.2 -4.4q.8.8 1.6 0" stroke={INK} strokeWidth="0.7" fill="none" {...R} />
        </g>
    );
}

// ---------------- Từng loại cây ----------------
// young = lá non (không quả), mature = sắp chín (quả xanh / nụ), ripe = chín (quả màu + mặt cười)
const PLANTS: Record<CropId, (stage: PlantStage) => ReactNode> = {
    radish: (st) => {
        const leaves = (
            <>
                <OL w={1.8}>
                    {leafShape(-1, -8, 26, 9, -32)}
                    {leafShape(1, -8, 26, 9, 32)}
                    {leafShape(0, -8, 34, 9, 0, '#7fd05a')}
                </OL>
                {leafVein(-1, -8, 26, -32)}{leafVein(1, -8, 26, 32)}{leafVein(0, -8, 34, 0)}
            </>
        );
        if (st === 'young') return <g transform="scale(0.72)">{leaves}</g>;
        const ripe = st === 'ripe';
        const r = ripe ? 11 : 7.5;
        return (
            <g>
                {leaves}
                <OL w={2}><circle cx="0" cy={-r + 4} r={r} fill={ripe ? '#ff5f7e' : '#ffb0c0'} /></OL>
                <path d={`M${-r * 0.2} ${4 + r * 0.6}A${r} ${r} 0 0 0 ${r * 0.95} ${-r * 0.3 + 4 - r * 0.2}`} stroke={ripe ? '#e6456a' : '#f792a8'} strokeWidth={r * 0.32} fill="none" opacity="0.7" {...R} />
                {shine(-r * 0.4, -r * 0.55 + 4 - r * 0.25, r * 0.28, r * 0.18)}
                <path d="M0 4.6v4" stroke={INK} strokeWidth="1.6" {...R} />
                {ripe && <Face x={0} y={-r + 5} s={1} />}
            </g>
        );
    },

    carrot: (st) => {
        const fronds = (
            <>
                {stem('M-2 -8Q-9 -20 -13 -32', C.leafD, 2)}
                {stem('M0 -8Q0 -24 0 -40', C.leafD, 2)}
                {stem('M2 -8Q9 -20 13 -32', C.leafD, 2)}
                <OL w={1.6}>
                    {[[-13, -33], [-16.5, -28.5], [-9.5, -36.5], [0, -41], [-3.8, -37], [3.8, -37], [13, -33], [16.5, -28.5], [9.5, -36.5]].map(([x, y], i) => (
                        <circle key={i} cx={x} cy={y} r="4.3" fill={i % 3 === 0 ? '#7fd05a' : C.leaf} />
                    ))}
                </OL>
            </>
        );
        if (st === 'young') return <g transform="scale(0.72)">{fronds}</g>;
        const ripe = st === 'ripe';
        return (
            <g>
                {fronds}
                <OL w={2}>
                    <path d={ripe ? 'M-11 -2Q-11 -13 0 -13Q11 -13 11 -2L7 6Q0 10 -7 6Z' : 'M-7 -1Q-7 -9 0 -9Q7 -9 7 -1L4 5Q0 8 -4 5Z'} fill={ripe ? '#ff9437' : '#ffc285'} />
                </OL>
                {ripe && <>
                    <path d="M6 -10Q10 -4 7 4" stroke="#e57a1f" strokeWidth="2.6" fill="none" opacity="0.6" {...R} />
                    {shine(-6, -9, 2.2, 1.3)}
                    <path d="M-8 2h3M5 -1h3" stroke="#d66f1c" strokeWidth="1.2" {...R} />
                    <Face x={0} y={-5.5} s={0.95} />
                </>}
            </g>
        );
    },

    rice: (st) => {
        const ripe = st === 'ripe';
        const blade = ripe ? '#e9c35a' : C.leaf;
        const bladeD = ripe ? '#d2a743' : C.leafD;
        const blades = (
            <OL w={1.5}>
                {[[-16, -30], [-9, -42], [-3, -48], [3, -46], [9, -42], [16, -30]].map(([tx, ty], i) => (
                    <path key={i} d={`M${-2 + i * 0.8} 0Q${tx * 0.35} ${ty * 0.55} ${tx} ${ty}Q${tx * 0.35 + 2.4} ${ty * 0.5} ${0.6 + i * 0.8} 0Z`} fill={i % 2 ? blade : bladeD} />
                ))}
            </OL>
        );
        if (st === 'young') return <g transform="scale(0.7)">{blades}</g>;
        const grain = ripe ? '#ffe08a' : '#cdeb92';
        // bông lúa trĩu xuống
        const head = (x: number, y: number, dir: number) => (
            <g>
                {Array.from({ length: 6 }, (_, k) => (
                    <ellipse key={k} cx={x + dir * (k * 2.2)} cy={y + k * 2.4 + k * k * 0.15} rx="2" ry="3" fill={grain} stroke={INK} strokeWidth="1" transform={`rotate(${dir * 30} ${x + dir * k * 2.2} ${y + k * 2.4})`} />
                ))}
            </g>
        );
        return (
            <g>
                {blades}
                {head(-9, -44, -1)}
                {head(-2, -50, -1)}
                {head(4, -48, 1)}
                {head(10, -42, 1)}
            </g>
        );
    },

    corn: (st) => {
        const tall = st === 'young' ? 0.62 : 1;
        const ripe = st === 'ripe';
        return (
            <g transform={`scale(${st === 'young' ? 0.8 : 1} ${tall})`}>
                <OL w={1.8}>
                    <rect x="-3.2" y="-62" width="6.4" height="62" rx="3" fill={C.stem} />
                    <path d="M-1 -16C-13 -22 -22 -16 -28 -3C-18 -10 -9 -12 -1 -10Z" fill={C.leaf} />
                    <path d="M1 -30C13 -36 22 -30 27 -17C18 -24 9 -26 1 -24Z" fill="#7fd05a" />
                    <path d="M-1 -44C-11 -50 -19 -46 -23 -36C-15 -41 -8 -42 -1 -39Z" fill={C.leaf} />
                </OL>
                {st !== 'young' && <>
                    <path d="M0 -62L-5 -72M0 -62L0 -74M0 -62L5 -72" stroke={INK} strokeWidth="4" {...R} />
                    <path d="M0 -62L-5 -72M0 -62L0 -74M0 -62L5 -72" stroke="#e6b44a" strokeWidth="2" {...R} />
                    <g transform="translate(9 -32)">
                        <OL w={1.8}><ellipse cx="0" cy="0" rx={ripe ? 7 : 5} ry={ripe ? 13 : 9} fill={ripe ? C.gold : '#cde58a'} /></OL>
                        {ripe && [0, 1, 2, 3].map((r) => [0, 1].map((c) => <circle key={`${r}${c}`} cx={-2.3 + c * 4.6} cy={-8 + r * 4} r="1.2" fill={C.goldD} />))}
                        <OL w={1.4}>
                            <path d={`M-1 12C-8 6 -9 -2 -6 -8C-5 0 -3 6 2 12Z`} fill={C.leafD} />
                            <path d={`M1 12C8 6 9 -2 6 -8C5 0 3 6 -2 12Z`} fill={C.leaf} />
                        </OL>
                        {ripe && <Face x={0} y={-3} s={0.75} />}
                    </g>
                </>}
            </g>
        );
    },

    tomato: (st) => {
        const ripe = st === 'ripe';
        const bush = (
            <>
                <OL w={1.8}><rect x="-2" y="-60" width="4" height="62" rx="2" fill={C.woodL} /></OL>
                <OL w={1.8}>
                    <circle cx="-10" cy="-20" r="10" fill={C.leaf} />
                    <circle cx="10" cy="-23" r="10" fill={C.leaf} />
                    <circle cx="0" cy="-35" r="11" fill="#7fd05a" />
                    <circle cx="-8" cy="-47" r="8" fill={C.leaf} />
                    <circle cx="8" cy="-48" r="8" fill="#7fd05a" />
                </OL>
                <circle cx="-12" cy="-16" r="4" fill={C.leafD} opacity="0.55" />
                <circle cx="12" cy="-18" r="4.4" fill={C.leafD} opacity="0.55" />
                <circle cx="-3" cy="-40" r="3" fill={C.leafL} opacity="0.8" />
            </>
        );
        if (st === 'young') return <g transform="scale(0.7)">{bush}</g>;
        const fruit = (x: number, y: number, r: number, face: boolean) => (
            <g>
                <OL w={1.8}><circle cx={x} cy={y} r={r} fill={ripe ? '#ff4d4d' : '#b5df6e'} /></OL>
                {shine(x - r * 0.4, y - r * 0.4, r * 0.28, r * 0.18)}
                <path d={`M${x} ${y - r}l${-3} ${-1.6}M${x} ${y - r}l3 -1.6M${x} ${y - r}v-3`} stroke={C.leafD} strokeWidth="1.8" {...R} />
                {ripe && face && <Face x={x} y={y + 0.5} s={0.85} />}
            </g>
        );
        return (
            <g>
                {bush}
                {fruit(-10, -14, ripe ? 7.5 : 5.5, true)}
                {fruit(9, -24, ripe ? 7 : 5, true)}
                {fruit(-3, -42, ripe ? 6.5 : 5, false)}
                {!ripe && [[12, -40], [-14, -32]].map(([x, y], i) => (
                    <g key={i}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 2} cy={y + Math.sin((a * Math.PI) / 180) * 2} r="1.6" fill="#ffe36e" />)}</g>
                ))}
            </g>
        );
    },

    strawberry: (st) => {
        const ripe = st === 'ripe';
        const trefoil = (x: number, y: number, s: number) => (
            <g>
                {[-90, 30, 150].map((a) => <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 4.6 * s} cy={y + Math.sin((a * Math.PI) / 180) * 4.6 * s} r={5.4 * s} fill={a === -90 ? '#7fd05a' : C.leaf} />)}
            </g>
        );
        const bush = (
            <>
                {stem('M0 0Q-6 -8 -11 -13', C.stem, 1.8)}{stem('M0 0Q6 -10 11 -15', C.stem, 1.8)}{stem('M0 0Q0 -12 0 -23', C.stem, 1.8)}
                <OL w={1.6}>{trefoil(-11, -14, 1)}{trefoil(11, -16, 1)}{trefoil(0, -25, 1.05)}</OL>
            </>
        );
        if (st === 'young') return <g transform="scale(0.72)">{bush}</g>;
        const berry = (x: number, y: number, s: number, face: boolean) => (
            <g transform={`translate(${x} ${y}) scale(${s})`}>
                <OL w={1.6}><path d="M0 8C-6 4 -7.5 -3 -5 -5.5C-3 -7.5 -1 -7 0 -6C1 -7 3 -7.5 5 -5.5C7.5 -3 6 4 0 8Z" fill={ripe ? '#ff4f6d' : '#d9f0a6'} /></OL>
                {ripe && [[-2.6, -1.5], [2.6, -1.5], [0, 2.6], [-3.4, 2], [3.4, 2]].map(([sx, sy], i) => <ellipse key={i} cx={sx} cy={sy} rx="0.55" ry="0.8" fill="#ffe08a" />)}
                <path d="M-4 -6l4 1.5 4-1.5-2 -2h-4z" fill={C.leafD} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
                {ripe && face && <Face x={0} y={0.6} s={0.6} />}
            </g>
        );
        return (
            <g>
                {bush}
                {berry(-14, -5, ripe ? 1.15 : 0.8, false)}
                {berry(14, -6, ripe ? 1.1 : 0.8, false)}
                {berry(1, -6, ripe ? 1.3 : 0.85, true)}
                {!ripe && [[-6, -30], [8, -28]].map(([x, y], i) => (
                    <g key={i}>
                        {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 2.4} cy={y + Math.sin((a * Math.PI) / 180) * 2.4} r="2" fill="#fff" stroke={INK} strokeWidth="0.6" />)}
                        <circle cx={x} cy={y} r="1.4" fill="#ffd23f" />
                    </g>
                ))}
            </g>
        );
    },

    sunflower: (st) => {
        const plant = (
            <>
                <OL w={1.8}>
                    <rect x="-2.6" y="-56" width="5.2" height="56" rx="2.6" fill={C.stem} />
                    <path d="M-1 -18C-10 -26 -22 -22 -22 -12C-14 -10 -6 -12 -1 -16Z" fill={C.leaf} />
                    <path d="M1 -30C10 -38 22 -34 22 -24C14 -22 6 -24 1 -28Z" fill="#7fd05a" />
                </OL>
                <path d="M-3 -16L-17 -15M3 -28L17 -27" stroke={C.leafL} strokeWidth="1" opacity="0.8" {...R} />
            </>
        );
        if (st === 'young') return <g transform="scale(0.72 0.62)">{plant}</g>;
        if (st === 'mature') return (
            <g>
                {plant}
                <OL w={1.8}><circle cx="0" cy="-58" r="7" fill="#9fd36a" /></OL>
                <path d="M-4 -63l4 -4 4 4" fill="#ffd23f" stroke={INK} strokeWidth="1" />
                <path d="M-6 -56l-3 3M6 -56l3 3" stroke={C.leafD} strokeWidth="1.6" {...R} />
            </g>
        );
        return (
            <g>
                {plant}
                <g transform="translate(0 -58)">
                    <OL w={1.5}>
                        {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx="0" cy="-10.5" rx="3.8" ry="7" fill={i % 2 ? C.gold : '#ffdc5c'} transform={`rotate(${i * 30})`} />)}
                        <circle cx="0" cy="0" r="8.6" fill="#9a6532" />
                    </OL>
                    <circle cx="0" cy="0" r="6.5" fill="#8a5a2b" />
                    <Face x={0} y={-0.5} s={0.95} eyes="happy" />
                </g>
            </g>
        );
    },

    pumpkin: (st) => {
        const leaves = (
            <>
                <path d="M-6 -6C-14 -14 -8 -24 -2 -20C2 -17 -3 -12 2 -10" stroke={C.leafD} strokeWidth="1.8" fill="none" {...R} />
                <OL w={1.8}>
                    <circle cx="-20" cy="-14" r="8.5" fill={C.leaf} /><circle cx="-14" cy="-21" r="8" fill="#7fd05a" /><circle cx="-24" cy="-22" r="6.5" fill={C.leaf} />
                    <circle cx="20" cy="-16" r="8.5" fill={C.leaf} /><circle cx="15" cy="-24" r="7.5" fill="#7fd05a" /><circle cx="25" cy="-24" r="6.5" fill={C.leaf} />
                </OL>
            </>
        );
        if (st === 'young') return <g transform="scale(0.72)">{leaves}</g>;
        const ripe = st === 'ripe';
        const s = ripe ? 1 : 0.6;
        return (
            <g>
                {leaves}
                <g transform={`translate(0 0) scale(${s})`}>
                    <OL w={2 / s}>
                        <ellipse cx="-11" cy="-14" rx="11" ry="13" fill={ripe ? '#ff9a2e' : '#a8d65a'} />
                        <ellipse cx="11" cy="-14" rx="11" ry="13" fill={ripe ? '#ff9a2e' : '#a8d65a'} />
                        <ellipse cx="0" cy="-14.5" rx="11" ry="14" fill={ripe ? '#ffab45' : '#b8df6e'} />
                        <path d="M-2 -28q0 -6 4 -8l2 2q-3 2 -3 6z" fill="#9b6a3c" />
                    </OL>
                    <path d="M-7 -24q-3 10 0 19M7 -24q3 10 0 19" stroke={ripe ? '#e07b1a' : '#8bc24a'} strokeWidth="1.6" fill="none" {...R} />
                    {shine(-15, -20, 2, 4, -10, 0.55)}
                    {ripe && <Face x={0} y={-13} s={1.15} />}
                </g>
            </g>
        );
    },

    watermelon: (st) => {
        const leaves = (
            <>
                <path d="M4 -4C12 -12 6 -22 0 -19C-3 -17 1 -12 -3 -10" stroke={C.leafD} strokeWidth="1.8" fill="none" {...R} />
                <OL w={1.8}>
                    <path d="M-12 -10C-22 -6 -30 -14 -28 -24C-22 -20 -18 -26 -12 -22C-8 -18 -8 -14 -12 -10Z" fill={C.leaf} />
                    <path d="M12 -12C22 -8 30 -16 28 -26C22 -22 18 -28 12 -24C8 -20 8 -16 12 -12Z" fill="#7fd05a" />
                </OL>
            </>
        );
        if (st === 'young') return <g transform="scale(0.72)">{leaves}</g>;
        const ripe = st === 'ripe';
        const rx = ripe ? 20 : 12, ry = ripe ? 13 : 8.5;
        return (
            <g>
                {leaves}
                <OL w={2}><ellipse cx="0" cy={-ry + 1} rx={rx} ry={ry} fill={ripe ? '#3f9d3a' : '#8fd06a'} /></OL>
                {[-0.6, -0.2, 0.2, 0.6].map((k, i) => (
                    <path key={i} d={`M${k * rx} ${-ry * 2 + 2.5}q${2} ${ry * 0.35} 0 ${ry * 0.6}q-2 ${ry * 0.35} 0 ${ry * 0.6}q2 ${ry * 0.3} ${0} ${ry * 0.55}`} stroke={ripe ? '#8ad46b' : '#c3ea9f'} strokeWidth="2" fill="none" {...R} />
                ))}
                {shine(-rx * 0.5, -ry * 1.45, rx * 0.16, ry * 0.18, -20, 0.5)}
                {ripe && <Face x={0} y={-ry + 1} s={1.05} />}
            </g>
        );
    },

    rose: (st) => {
        const bush = (
            <>
                {stem('M0 0Q-5 -14 -10 -28', '#4f9e35', 2)}{stem('M0 0Q5 -16 9 -32', '#4f9e35', 2)}{stem('M0 0Q0 -24 0 -46', '#4f9e35', 2)}
                <OL w={1.6}>
                    {leafShape(-6, -12, 10, 4.6, -60, '#4f9e35')}{leafShape(6, -16, 10, 4.6, 62, '#5aa83c')}
                    {leafShape(-3, -30, 9, 4.2, -55, '#5aa83c')}{leafShape(3, -36, 9, 4.2, 55, '#4f9e35')}
                    {leafShape(-8, -22, 8, 4, 40, '#5aa83c')}
                </OL>
            </>
        );
        if (st === 'young') return <g transform="scale(0.72)">{bush}</g>;
        const ripe = st === 'ripe';
        const bloom = (x: number, y: number, r: number) => ripe ? (
            <g>
                <OL w={1.6}><circle cx={x} cy={y} r={r} fill="#ff5c8a" /></OL>
                <path d={`M${x} ${y - r * 0.5}q${-r * 0.55} ${r * 0.1} ${-r * 0.5} ${r * 0.5}t${r * 0.5} ${r * 0.45} ${r * 0.5} ${-r * 0.4} ${-r * 0.35} ${-r * 0.35} ${-r * 0.3} ${r * 0.1}`} stroke="#d63a6a" strokeWidth="1.3" fill="none" {...R} />
                {shine(x - r * 0.45, y - r * 0.45, r * 0.22, r * 0.14)}
            </g>
        ) : (
            <g>
                <OL w={1.4}><path d={`M${x} ${y - r}q${r * 0.7} ${r * 0.8} 0 ${r * 1.5}q${-r * 0.7} ${-r * 0.7} 0 ${-r * 1.5}z`} fill="#ff9cb8" /></OL>
                <path d={`M${x - r * 0.5} ${y + r * 0.5}l${r * 0.5} ${-r * 0.3} ${r * 0.5} ${r * 0.3}`} stroke={C.leafD} strokeWidth="1.4" fill="none" {...R} />
            </g>
        );
        return (
            <g>
                {bush}
                {bloom(-10, -29, ripe ? 6.5 : 4)}
                {bloom(9, -33, ripe ? 6.5 : 4)}
                {bloom(0, -48, ripe ? 7.5 : 4.5)}
            </g>
        );
    },

    // ---------------- cây theo mùa ----------------
    cabbage: (st) => {
        const outer = (
            <OL w={1.8}>
                <ellipse cx="-11" cy="-7" rx="10" ry="6.5" fill="#7fcf63" transform="rotate(-24 -11 -7)" />
                <ellipse cx="11" cy="-7" rx="10" ry="6.5" fill="#6cc04a" transform="rotate(24 11 -7)" />
                <ellipse cx="0" cy="-3" rx="11" ry="5" fill="#8fd86e" />
            </OL>
        );
        if (st === 'young') return <g transform="scale(0.72)">{outer}{line('M-15 -8l7 2M15 -8l-7 2', C.leafL, 1.2)}</g>;
        const ripe = st === 'ripe';
        const r = ripe ? 13 : 9;
        return (
            <g>
                {outer}
                <OL w={2}><circle cx="0" cy={-r - 2} r={r} fill={ripe ? '#d4f5a8' : '#b8e68c'} /></OL>
                <path d={`M${-r * 0.75} ${-r * 0.9}Q0 ${-r * 1.7} ${r * 0.75} ${-r * 0.9}`} stroke="#9fd477" strokeWidth="1.6" fill="none" {...R} />
                <path d={`M${-r * 0.9} ${-r * 1.5}Q${-r * 0.2} ${-r * 0.3} ${r * 0.3} ${-2}`} stroke="#a9dd82" strokeWidth="1.4" fill="none" {...R} />
                <OL w={1.6}><path d={`M${-r - 2} ${-r * 0.7}Q${-r * 0.5} ${-r * 0.2} 0 ${-1}Q${-r * 0.9} ${0} ${-r - 2} ${-r * 0.7}Z`} fill="#8fd86e" /></OL>
                {shine(-r * 0.45, -r * 1.55, r * 0.26, r * 0.16)}
                {ripe && <Face x={1} y={-r} s={1} />}
            </g>
        );
    },

    mum: (st) => {
        const bush = (
            <>
                {stem('M0 0Q-4 -14 -9 -26', C.stem, 2)}{stem('M0 0Q4 -14 9 -28', C.stem, 2)}{stem('M0 0Q0 -20 0 -38', C.stem, 2)}
                <OL w={1.6}>
                    {leafShape(-4, -8, 11, 5.5, -64)}{leafShape(4, -11, 11, 5.5, 62, '#7fd05a')}
                    {leafShape(-2, -22, 9, 4.6, -50, '#7fd05a')}{leafShape(3, -26, 9, 4.6, 52)}
                </OL>
            </>
        );
        if (st === 'young') return <g transform="scale(0.72)">{bush}</g>;
        const ripe = st === 'ripe';
        const flower = (x: number, y: number, r: number, face = false) => ripe ? (
            <g>
                <OL w={1.3}>{Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={x} cy={y - r * 0.62} rx={r * 0.24} ry={r * 0.5} fill={i % 2 ? '#ffd23f' : '#ffc21a'} transform={`rotate(${i * (360 / 14)} ${x} ${y})`} />)}</OL>
                <OL w={1.2}><circle cx={x} cy={y} r={r * 0.36} fill="#f29b2b" /></OL>
                {face && <Face x={x} y={y - 0.3} s={0.55} />}
            </g>
        ) : (
            <OL w={1.4}><circle cx={x} cy={y} r={r * 0.42} fill="#cfe88a" /></OL>
        );
        return (
            <g>
                {bush}
                {flower(-9, -28, 9)}
                {flower(9, -30, 9)}
                {flower(0, -42, 10, true)}
            </g>
        );
    },

    tulip: (st) => {
        const leaves = (
            <>
                {stem('M-1 0Q-6 -14 -9 -28', C.stem, 2)}{stem('M0 0Q0 -22 0 -42', C.stem, 2)}{stem('M1 0Q6 -14 9 -30', C.stem, 2)}
                <OL w={1.6}>
                    {leafShape(-2, -2, 22, 6, -22, '#7fd05a')}
                    {leafShape(2, -2, 20, 6, 26)}
                </OL>
                {leafVein(-2, -2, 22, -22)}{leafVein(2, -2, 20, 26)}
            </>
        );
        if (st === 'young') return <g transform="scale(0.72)">{leaves}</g>;
        const ripe = st === 'ripe';
        const cup = (x: number, y: number, r: number, color: string, face = false) => (
            <g>
                <OL w={1.5}>
                    <path d={`M${x - r} ${y - r * 0.9}Q${x - r * 1.05} ${y + r} ${x} ${y + r}Q${x + r * 1.05} ${y + r} ${x + r} ${y - r * 0.9}L${x + r * 0.45} ${y - r * 0.3}L${x} ${y - r * 1.15}L${x - r * 0.45} ${y - r * 0.3}Z`} fill={ripe ? color : '#c9e98f'} />
                </OL>
                <path d={`M${x} ${y - r * 0.9}Q${x - r * 0.15} ${y} ${x} ${y + r * 0.9}`} stroke="#000" strokeWidth="1" opacity="0.12" fill="none" />
                {shine(x - r * 0.5, y - r * 0.2, r * 0.18, r * 0.32, 0)}
                {ripe && face && <Face x={x} y={y + r * 0.2} s={0.6} />}
            </g>
        );
        const r = ripe ? 7 : 5;
        return (
            <g>
                {leaves}
                {cup(-9, -30, r, '#ff7aa2')}
                {cup(9, -32, r, '#ffd23f')}
                {cup(0, -44, r + 0.5, '#ff5c6c', true)}
            </g>
        );
    },

    blueberry: (st) => {
        const bush = (
            <>
                {stem('M0 0Q-3 -10 -8 -18', '#8a6a4a', 2.2)}{stem('M0 0Q3 -12 8 -20', '#8a6a4a', 2.2)}
                <OL w={1.8}>
                    <circle cx="-10" cy="-22" r="10" fill={C.leafD} />
                    <circle cx="10" cy="-24" r="10" fill={C.leaf} />
                    <circle cx="0" cy="-32" r="11" fill="#5fb447" />
                    <circle cx="0" cy="-16" r="9" fill={C.leaf} />
                </OL>
                <ellipse cx="-4" cy="-37" rx="4" ry="2.4" fill={C.leafL} opacity="0.8" transform="rotate(-25 -4 -37)" />
            </>
        );
        if (st === 'young') return <g transform="scale(0.72)">{bush}</g>;
        const ripe = st === 'ripe';
        const berry = (x: number, y: number, r: number) => (
            <g>
                <OL w={1.2}><circle cx={x} cy={y} r={r} fill={ripe ? '#5b6fd6' : '#c7d98f'} /></OL>
                <path d={`M${x - r * 0.35} ${y - r * 0.55}l${r * 0.35} ${r * 0.25} ${r * 0.35} ${-r * 0.25}`} stroke={ripe ? '#33408f' : '#8aa04a'} strokeWidth="0.9" fill="none" {...R} />
                {ripe && <circle cx={x - r * 0.4} cy={y - r * 0.1} r={r * 0.22} fill="#fff" opacity="0.65" />}
            </g>
        );
        const big = ripe ? 4.6 : 3.4;
        return (
            <g>
                {bush}
                {berry(-12, -20, big - 0.8)}{berry(-8, -15, big - 1)}{berry(11, -22, big - 0.8)}{berry(7, -30, big - 1)}{berry(-6, -32, big - 1.2)}
                {berry(2, -18, big + 1.6)}
                {ripe && <Face x={2} y={-18} s={0.62} />}
            </g>
        );
    },

    pineapple: (st) => {
        const crown = (y: number, k: number) => (
            <OL w={1.6}>
                {[-52, -26, 0, 26, 52].map((a, i) => <path key={a} d={`M0 0C-4 -6 -3 ${-16 * k} 0 ${-(i === 2 ? 24 : 18) * k}C3 ${-16 * k} 4 -6 0 0Z`} transform={`translate(0 ${y}) rotate(${a})`} fill={i % 2 ? C.leafD : C.leaf} />)}
            </OL>
        );
        if (st === 'young') return <g transform="scale(0.8)">{crown(0, 1)}</g>;
        const ripe = st === 'ripe';
        const rx = ripe ? 11 : 8, ry = ripe ? 15 : 11;
        const cy = -ry - 1;
        return (
            <g>
                {crown(-ry * 2 + 2, ripe ? 1 : 0.8)}
                <OL w={2}><ellipse cx="0" cy={cy} rx={rx} ry={ry} fill={ripe ? '#ffc93c' : '#a9cf5a'} /></OL>
                {line(`M${-rx * 0.8} ${cy - ry * 0.5}L${rx * 0.5} ${cy + ry * 0.8}M${-rx} ${cy + ry * 0.1}L${0} ${cy + ry}M${-rx * 0.4} ${cy - ry * 0.9}L${rx} ${cy + ry * 0.3}M${rx * 0.8} ${cy - ry * 0.5}L${-rx * 0.5} ${cy + ry * 0.8}M${rx} ${cy + ry * 0.1}L0 ${cy + ry}M${rx * 0.4} ${cy - ry * 0.9}L${-rx} ${cy + ry * 0.3}`, ripe ? '#e09a1e' : '#7fa83c', 1.3, 0.8)}
                {shine(-rx * 0.45, cy - ry * 0.45, rx * 0.22, ry * 0.18)}
                {ripe && <Face x={0} y={cy + 2} s={1} />}
            </g>
        );
    },

    lavender: (st) => {
        const stems = [[-10, -30], [-5, -38], [0, -42], [5, -38], [10, -30]] as const;
        const green = (
            <>
                {stems.map(([x, y], i) => <g key={i}>{stem(`M${x * 0.3} 0Q${x * 0.6} ${y * 0.5} ${x} ${y}`, '#79a85a', 1.6)}</g>)}
                <OL w={1.4}>
                    {leafShape(-2, -1, 12, 3, -40, '#8fbf6a')}{leafShape(2, -1, 12, 3, 40, '#79a85a')}{leafShape(0, -1, 10, 3, -8, '#8fbf6a')}
                </OL>
            </>
        );
        if (st === 'young') return <g transform="scale(0.72)">{green}</g>;
        const ripe = st === 'ripe';
        const spike = (x: number, y: number, len: number) => (
            <g>
                <OL w={1.2}>{Array.from({ length: 5 }, (_, k) => <ellipse key={k} cx={x + (k % 2 ? 1.2 : -1.2)} cy={y - k * (len / 5)} rx={2.4} ry={2.8} fill={ripe ? (k % 2 ? '#9b7fe0' : '#8a6bd6') : '#cdbdf0'} />)}</OL>
                {ripe && <circle cx={x - 1} cy={y - len * 0.6} r="0.8" fill="#fff" opacity="0.7" />}
            </g>
        );
        return (
            <g>
                {green}
                {stems.map(([x, y], i) => <g key={i}>{spike(x, y, ripe ? 14 : 10)}</g>)}
                {ripe && <Face x={0} y={-10} s={0.7} />}
            </g>
        );
    },
};

export function PlantArt({ crop, stage }: { crop: CropId; stage: PlantStage }) {
    return <>{PLANTS[crop](stage)}</>;
}

// Kích thước vẽ của từng cây trên ô đất (nhân với texture 60×80)
export const PLANT_SCALE: Record<CropId, number> = {
    radish: 0.68, carrot: 0.68, rice: 0.62, corn: 0.84, tomato: 0.86, strawberry: 0.74, sunflower: 0.84, pumpkin: 1.2, watermelon: 1.2, rose: 0.78,
    cabbage: 0.95, mum: 0.8, tulip: 0.78, blueberry: 0.8, pineapple: 1.15, lavender: 0.8,
};

// ---------------- Ô đất (isometric, khung viewBox "-68 -36 136 82") ----------------
// Mặt trên là hình thoi rộng 128 × cao 64, tâm (0, 0); dày 10.
export const SOIL_VIEW = { x: -68, y: -36, w: 136, h: 82 };
const T = [0, -32], Rr = [64, 0], B = [0, 32], L = [-64, 0];
const D = 10;
const top = `M${T}L${Rr}L${B}L${L}Z`;
const sideL = `M${L}L${B}L${B[0]} ${B[1] + D}L${L[0]} ${L[1] + D}Z`;
const sideR = `M${B}L${Rr}L${Rr[0]} ${Rr[1] + D}L${B[0]} ${B[1] + D}Z`;
const silhouette = `M${L}L${T}L${Rr}L${Rr[0]} ${Rr[1] + D}L${B[0]} ${B[1] + D}L${L[0]} ${L[1] + D}Z`;

// Luống đất: các gờ song song cạnh trên-phải
function furrows(dark: string, light: string) {
    return [0.22, 0.42, 0.62, 0.82].map((s, i) => {
        const sx = T[0] + (L[0] - T[0]) * s, sy = T[1] + (L[1] - T[1]) * s;
        const x0 = sx + (Rr[0] - T[0]) * 0.1, y0 = sy + (Rr[1] - T[1]) * 0.1;
        const x1 = sx + (Rr[0] - T[0]) * 0.9, y1 = sy + (Rr[1] - T[1]) * 0.9;
        return (
            <g key={i}>
                <path d={`M${x0} ${y0 + 1.6}L${x1} ${y1 + 1.6}`} stroke={dark} strokeWidth="3.4" {...R} />
                <path d={`M${x0} ${y0 - 0.6}L${x1} ${y1 - 0.6}`} stroke={light} strokeWidth="2.2" {...R} />
            </g>
        );
    });
}

export type SoilKind = 'tilled' | 'wet' | 'wild';

export function SoilArt({ kind }: { kind: SoilKind }) {
    if (kind === 'wild') {
        const tufts: [number, number][] = [[-30, -4], [-8, -18], [14, -8], [30, 2], [-14, 12], [6, 18], [-40, 4], [38, -6]];
        return (
            <g>
                <path d={`M${L}L${T}L${Rr}L${Rr[0]} ${Rr[1] + 5}L${B[0]} ${B[1] + 5}L${L[0]} ${L[1] + 5}Z`} fill={INK} stroke={INK} strokeWidth="4.6" strokeLinejoin="round" />
                <path d={`M${L}L${B}L${B[0]} ${B[1] + 5}L${L[0]} ${L[1] + 5}Z`} fill="#8a5634" />
                <path d={`M${B}L${Rr}L${Rr[0]} ${Rr[1] + 5}L${B[0]} ${B[1] + 5}Z`} fill="#71452a" />
                <path d={top} fill="#93c95c" stroke="#6fa845" strokeWidth="2.4" strokeLinejoin="round" />
                <path d={`M${L[0] + 10} ${L[1]}L${T[0]} ${T[1] + 5}L${Rr[0] - 10} ${Rr[1]}`} stroke="#b3dd80" strokeWidth="2" fill="none" opacity="0.7" {...R} />
                {tufts.map(([x, y], i) => <path key={i} d={`M${x - 3} ${y}l1.5 -5 1.5 4 1.5 -6 1.5 7`} stroke="#5e9a3a" strokeWidth="1.4" fill="none" {...R} />)}
                {[[-22, 8, '#fff'], [20, -14, '#ffe36e'], [2, 4, '#ffb3c8']].map(([x, y, c], i) => (
                    <g key={i}>{[0, 90, 180, 270].map((a) => <circle key={a} cx={(x as number) + Math.cos((a * Math.PI) / 180) * 1.8} cy={(y as number) + Math.sin((a * Math.PI) / 180) * 1.8} r="1.5" fill={c as string} />)}<circle cx={x as number} cy={y as number} r="1" fill="#f2a93b" /></g>
                ))}
                <ellipse cx="26" cy="12" rx="4" ry="2.6" fill="#c9c2b8" stroke={INK} strokeWidth="1" />
            </g>
        );
    }
    const wet = kind === 'wet';
    return (
        <g>
            <path d={silhouette} fill={INK} stroke={INK} strokeWidth="4.6" strokeLinejoin="round" />
            <path d={sideL} fill={wet ? '#7a4a2c' : '#8a5634'} />
            <path d={sideR} fill={wet ? '#633b22' : '#71452a'} />
            <path d={top} fill={wet ? '#86532f' : '#b47a4a'} />
            {furrows(wet ? '#6c4026' : '#93602f', wet ? '#9b6640' : '#cf9765')}
            <path d={`M${L[0] + 6} ${L[1]}L${T[0]} ${T[1] + 3}L${Rr[0] - 6} ${Rr[1]}`} stroke={wet ? '#a3704a' : '#d8a676'} strokeWidth="1.6" fill="none" opacity="0.8" {...R} />
            {wet && <>
                <ellipse cx="-18" cy="-6" rx="6" ry="2" fill="#a9d7f5" opacity="0.35" />
                <ellipse cx="16" cy="8" rx="5" ry="1.6" fill="#a9d7f5" opacity="0.3" />
            </>}
            {[[-34, 2], [24, -14], [8, 16], [-6, -20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.3" fill={wet ? '#5a341e' : '#8a5634'} opacity="0.7" />)}
        </g>
    );
}

// Đất khô nứt nẻ (phủ lên mặt ô)
export function DryArt() {
    return (
        <g>
            <path d={top} fill="#ecd0a4" opacity="0.62" />
            <path d="M-34 -2l7 -3 4 4 6 -3M8 -20l3 5 6 -1 3 5M2 12l6 3 4 -3 5 3M-14 17l4 -4 5 2M28 -2l5 3 5 -2M-6 -10l3 4 5 -1" stroke="#7a4a2c" strokeWidth="1.8" fill="none" {...R} />
        </g>
    );
}
