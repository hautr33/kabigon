// Vật nuôi, linh vật Gà Bông, chân dung khách đặt hàng — phong cách mũm mĩm, đầu to, mắt tròn, má hồng.
import type { ReactNode } from 'react';
import { Pixelated } from '../../../ui/Pixelated';
import type { AnimalKind, NpcId } from '../data';
import { Corgi } from '../../02-tiem-banh/art';
import { C, INK, OL, R, heartD } from './common';

const blush = (x: number, y: number, rx = 3, ry = 1.8, o = 0.65) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#ff7f9d" opacity={o} />;
const eye = (x: number, y: number, r = 1.8) => (
    <g>
        <ellipse cx={x} cy={y} rx={r} ry={r * 1.2} fill={INK} />
        <circle cx={x + r * 0.35} cy={y - r * 0.45} r={r * 0.42} fill="#fff" />
    </g>
);
const ln = (d: string, color: string, w = 1.6) => <path d={d} stroke={color} strokeWidth={w} fill="none" {...R} />;

// ---------------- Vật nuôi (nhìn nghiêng, quay mặt sang phải; chân ở y = 0) ----------------
export const ANIMAL_VIEW: Record<AnimalKind, { x: number; y: number; w: number; h: number }> = {
    chicken: { x: -30, y: -52, w: 60, h: 56 },
    cow: { x: -50, y: -66, w: 100, h: 70 },
    sheep: { x: -44, y: -62, w: 88, h: 66 },
};

function ChickenArt() {
    return (
        <g>
            {ln('M-5 -4v4M-7 0h5M4 -4v4M2 0h5', '#ff9a2e', 2)}
            <OL w={2}>
                <ellipse cx="-18" cy="-28" rx="6" ry="10" fill="#fffaf0" transform="rotate(-35 -18 -28)" />
                <ellipse cx="-20" cy="-20" rx="5" ry="9" fill="#fffaf0" transform="rotate(-60 -20 -20)" />
                <circle cx="-1" cy="-19" r="16" fill="#fffaf0" />
                <circle cx="9" cy="-31" r="11" fill="#fffaf0" />
                <circle cx="5" cy="-43" r="3.4" fill="#ff5f5f" /><circle cx="10" cy="-44.5" r="3.6" fill="#ff5f5f" /><circle cx="15" cy="-42" r="3" fill="#ff5f5f" />
                <path d="M19 -33l7 3-7 3z" fill="#ffab45" />
                <path d="M19 -27q2 5 -1 6q-3 -1 -1 -6z" fill="#ff5f5f" />
            </OL>
            <path d="M-14 -10Q-1 -2 13 -11" stroke="#efe4d2" strokeWidth="5" fill="none" {...R} />
            <OL w={1.4}><path d="M-11 -20q8 -6 14 2q-6 8 -14 -2z" fill="#f4ebdc" /></OL>
            {eye(12, -33, 1.7)}
            {blush(9, -27, 2.8, 1.6)}
        </g>
    );
}

function CowArt() {
    return (
        <g>
            <defs><clipPath id="cowBody"><ellipse cx="-8" cy="-26" rx="32" ry="21" /></clipPath></defs>
            <OL w={2.2}>
                {[-30, -18, 4, 16].map((x) => <rect key={x} x={x} y="-14" width="9" height="14" rx="4" fill="#fffaf0" />)}
                <path d="M-38 -34q-8 2 -8 12" stroke="#fffaf0" strokeWidth="2.6" fill="none" />
                <ellipse cx="-8" cy="-26" rx="32" ry="21" fill="#fffaf0" />
                <ellipse cx="13" cy="-48" rx="4" ry="7" fill="#c9875a" transform="rotate(-50 13 -48)" />
                <ellipse cx="41" cy="-48" rx="4" ry="7" fill="#c9875a" transform="rotate(50 41 -48)" />
                <path d="M19 -56q-2 -7 2 -9q2 4 1 9zM35 -56q2 -7 -2 -9q-2 4 -1 9z" fill="#ffe9b0" />
                <circle cx="27" cy="-40" r="16" fill="#fffaf0" />
                <ellipse cx="29" cy="-29" rx="12" ry="8" fill="#ffc2cc" />
            </OL>
            {[-30, -18, 4, 16].map((x) => <rect key={x} x={x} y="-4" width="9" height="4" rx="1.5" fill="#6b4630" />)}
            <g clipPath="url(#cowBody)">
                <ellipse cx="-24" cy="-36" rx="10" ry="8" fill="#8a5a3c" />
                <ellipse cx="2" cy="-16" rx="9" ry="6" fill="#8a5a3c" />
                <ellipse cx="-30" cy="-12" rx="6" ry="5" fill="#8a5a3c" />
                <ellipse cx="-4" cy="-10" rx="30" ry="6" fill="#efe4d2" opacity="0.6" />
            </g>
            <circle cx="-46" cy="-21" r="3.4" fill="#8a5a3c" stroke={INK} strokeWidth="1.4" />
            <ellipse cx="34" cy="-50" rx="5" ry="3.4" fill="#8a5a3c" />
            {eye(21, -42, 2)}{eye(34, -42, 2)}
            <ellipse cx="25" cy="-29" rx="1.4" ry="2" fill="#c9707f" />
            <ellipse cx="33" cy="-29" rx="1.4" ry="2" fill="#c9707f" />
            {blush(15, -35, 3, 1.8)}{blush(40, -35, 3, 1.8)}
            <OL w={1.4}><circle cx="16" cy="-22" r="4.4" fill={C.gold} /></OL>
            <circle cx="16" cy="-20.5" r="1.2" fill={INK} />
        </g>
    );
}

function SheepArt() {
    const fluff: [number, number, number][] = [[-24, -24, 12], [-12, -35, 13], [3, -35, 12], [14, -25, 11], [-17, -14, 11], [-1, -14, 12], [11, -15, 10], [-6, -26, 14]];
    return (
        <g>
            {[-24, -12, 4, 14].map((x) => <rect key={x} x={x} y="-12" width="7" height="12" rx="3" fill="#6b5b6e" stroke={INK} strokeWidth="2" />)}
            <OL w={2.2}>
                {fluff.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fffdf8" />)}
                <ellipse cx="14" cy="-46" rx="4" ry="7" fill="#6b5b6e" transform="rotate(-60 14 -46)" />
                <ellipse cx="40" cy="-44" rx="4" ry="7" fill="#6b5b6e" transform="rotate(60 40 -44)" />
                <ellipse cx="27" cy="-37" rx="12" ry="13" fill="#7a6a7e" />
                <circle cx="22" cy="-50" r="5" fill="#fffdf8" /><circle cx="29" cy="-52" r="5.5" fill="#fffdf8" /><circle cx="34" cy="-48" r="4.4" fill="#fffdf8" />
            </OL>
            {[[-20, -30], [-4, -36], [8, -24], [-12, -18]].map(([x, y], i) => <path key={i} d={`M${x - 4} ${y}q4 -4 8 0`} stroke="#ece4d6" strokeWidth="2" fill="none" {...R} />)}
            <circle cx="22" cy="-38" r="3" fill="#fff" /><circle cx="32" cy="-38" r="3" fill="#fff" />
            <circle cx="22.6" cy="-37.6" r="1.7" fill={INK} /><circle cx="32.6" cy="-37.6" r="1.7" fill={INK} />
            {ln('M25 -30q2 2 4 0', '#3b2f3e', 1.4)}
            {blush(18, -32, 2.6, 1.6, 0.8)}{blush(36, -32, 2.6, 1.6, 0.8)}
        </g>
    );
}

export function AnimalArt({ kind }: { kind: AnimalKind }) {
    return kind === 'chicken' ? <ChickenArt /> : kind === 'cow' ? <CowArt /> : <SheepArt />;
}

// ---------------- Gà Bông — linh vật đội nón lá (viewBox 0 0 100 100) ----------------
export type MascotMood = 'happy' | 'wow' | 'love' | 'wink';
export function MascotArt({ mood = 'happy' }: { mood?: MascotMood }) {
    const eyes: Record<MascotMood, ReactNode> = {
        happy: <>{eye(39, 60, 3.4)}{eye(61, 60, 3.4)}</>,
        wow: <><circle cx="39" cy="60" r="4.4" fill={INK} /><circle cx="61" cy="60" r="4.4" fill={INK} /><circle cx="40.5" cy="58.3" r="1.7" fill="#fff" /><circle cx="62.5" cy="58.3" r="1.7" fill="#fff" /></>,
        love: <><path d={heartD(39, 60, 0.45)} fill="#ff5f86" /><path d={heartD(61, 60, 0.45)} fill="#ff5f86" /></>,
        wink: <>{eye(39, 60, 3.4)}{ln('M57 60q4 -4 8 0', INK, 2.2)}</>,
    };
    return (
        <g>
            <ellipse cx="50" cy="96" rx="26" ry="3.6" fill="#000" opacity="0.12" />
            {ln('M42 88v6M38 94h8M58 88v6M54 94h8', '#ff9a2e', 2.6)}
            <OL w={2.6}>
                <ellipse cx="22" cy="66" rx="8" ry="11" fill="#ffd84a" transform="rotate(25 22 66)" />
                <ellipse cx="78" cy="66" rx="8" ry="11" fill="#ffd84a" transform="rotate(-25 78 66)" />
                <ellipse cx="50" cy="64" rx="31" ry="28" fill="#ffe36e" />
            </OL>
            <path d="M24 74Q50 98 76 74Q66 90 50 90Q34 90 24 74Z" fill="#f5c94a" opacity="0.8" />
            <ellipse cx="38" cy="48" rx="8" ry="5" fill="#fff6b8" opacity="0.8" transform="rotate(-25 38 48)" />
            {eyes[mood]}
            {mood === 'wow'
                ? <OL w={1.6}><ellipse cx="50" cy="70" rx="4" ry="4.6" fill="#ff9a2e" /></OL>
                : <OL w={1.6}><path d="M44 67h12l-6 7z" fill="#ffab45" /></OL>}
            {blush(31, 68, 4.4, 2.6, 0.7)}{blush(69, 68, 4.4, 2.6, 0.7)}
            {/* nón lá */}
            <g transform="rotate(-8 50 36)">
                <OL w={2.4}><path d="M14 40L50 6L86 40Q50 50 14 40Z" fill="#f6dc95" /></OL>
                {ln('M26 39L50 12M38 42L50 12M62 42L50 12M74 39L50 12', '#d9b65e', 1.6)}
                {ln('M20 42Q50 52 80 42', '#ff8fa8', 2.6)}
            </g>
        </g>
    );
}

export function Mascot({ mood = 'happy', className = '' }: { mood?: MascotMood; className?: string }) {
    return <Pixelated><svg className={`fm-mascot ${className}`} viewBox="0 0 100 100" aria-hidden><MascotArt mood={mood} /></svg></Pixelated>;
}

// ---------------- Chân dung khách (viewBox 0 0 64 64) ----------------
const PORTRAITS: Record<Exclude<NpcId, 'corgi'>, ReactNode> = {
    bear: <>
        <OL w={2.2}>
            <circle cx="15" cy="17" r="8" fill="#c98a5a" /><circle cx="49" cy="17" r="8" fill="#c98a5a" />
            <circle cx="32" cy="36" r="22" fill="#d69a68" />
        </OL>
        <circle cx="15" cy="17" r="4" fill="#f3c9a0" /><circle cx="49" cy="17" r="4" fill="#f3c9a0" />
        <ellipse cx="32" cy="45" rx="11" ry="8" fill="#f6dcc0" />
        <ellipse cx="32" cy="41" rx="4" ry="3" fill={INK} />
        {ln('M28 47q4 3 8 0', INK, 1.6)}
        {eye(24, 33, 2.2)}{eye(40, 33, 2.2)}
        {blush(18, 41, 3.4, 2)}{blush(46, 41, 3.4, 2)}
    </>,
    rabbit: <>
        <OL w={2.2}>
            <ellipse cx="22" cy="14" rx="6" ry="14" fill="#fffdf8" transform="rotate(-12 22 14)" />
            <ellipse cx="42" cy="14" rx="6" ry="14" fill="#fffdf8" transform="rotate(12 42 14)" />
            <circle cx="32" cy="40" r="20" fill="#fffdf8" />
        </OL>
        <ellipse cx="22" cy="15" rx="2.6" ry="9" fill="#ffc2d4" transform="rotate(-12 22 15)" />
        <ellipse cx="42" cy="15" rx="2.6" ry="9" fill="#ffc2d4" transform="rotate(12 42 15)" />
        <path d="M30 42l2 2 2 -2z" fill="#ff8fa8" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        {ln('M32 44v2M29 47q3 2 3 -1q0 3 3 1', INK, 1.4)}
        {eye(25, 37, 2.2)}{eye(39, 37, 2.2)}
        {blush(19, 44, 3.4, 2)}{blush(45, 44, 3.4, 2)}
        <OL w={1.4}><path d="M38 24l7 -4v8zM52 24l-7 -4v8z" fill="#ff8fa8" /></OL>
    </>,
    cat: <>
        <OL w={2.2}>
            <path d="M12 30L14 8L28 20Z" fill="#3d3346" /><path d="M52 30L50 8L36 20Z" fill="#3d3346" />
            <ellipse cx="32" cy="38" rx="22" ry="20" fill="#3d3346" />
        </OL>
        <path d="M16 24L17 13L24 20Z" fill="#ff9cb8" /><path d="M48 24L47 13L40 20Z" fill="#ff9cb8" />
        <ellipse cx="24" cy="36" rx="4" ry="4.6" fill="#d7f07a" /><ellipse cx="40" cy="36" rx="4" ry="4.6" fill="#d7f07a" />
        <ellipse cx="24" cy="36.5" rx="1.6" ry="3.4" fill={INK} /><ellipse cx="40" cy="36.5" rx="1.6" ry="3.4" fill={INK} />
        <circle cx="25.4" cy="34" r="1" fill="#fff" /><circle cx="41.4" cy="34" r="1" fill="#fff" />
        <path d="M30 43l2 2 2 -2z" fill="#ff9cb8" />
        {ln('M28 48q4 3 8 0M10 42h9M10 47l9 -2M54 42h-9M54 47l-9 -2', '#cfc6da', 1.3)}
        {blush(18, 44, 3, 1.8, 0.8)}{blush(46, 44, 3, 1.8, 0.8)}
    </>,
    duck: <>
        <OL w={2.2}><circle cx="32" cy="36" r="21" fill="#fffdf6" /></OL>
        <OL w={1.8}><path d="M10 26Q32 4 54 26Q46 20 32 20Q18 20 10 26Z" fill="#ff6b6b" /></OL>
        {[[22, 16], [32, 13], [42, 16]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#fff" />)}
        <OL w={1.8}><ellipse cx="32" cy="45" rx="10" ry="5.4" fill="#ffab45" /></OL>
        {ln('M23 45h18', '#e08a2a', 1.4)}
        {eye(24, 36, 2.2)}{eye(40, 36, 2.2)}
        {blush(17, 42, 3, 1.8)}{blush(47, 42, 3, 1.8)}
    </>,
    kabigon: <>
        <OL w={2.2}>
            <path d="M14 22L10 6L26 16Z" fill="#4e6880" /><path d="M50 22L54 6L38 16Z" fill="#4e6880" />
            <circle cx="32" cy="36" r="24" fill="#4e6880" />
        </OL>
        <path d="M14 34Q32 20 50 34Q46 54 32 54Q18 54 14 34Z" fill="#fcf0dc" />
        {ln('M21 36q4 3 8 0M35 36q4 3 8 0', INK, 2)}
        {ln('M28 44q4 3 8 0', INK, 1.8)}
        {blush(18, 42, 3, 1.8)}{blush(46, 42, 3, 1.8)}
        <text x="50" y="16" fontSize="10" fontWeight="700" fill="#8ea6c2" fontFamily="sans-serif">z</text>
    </>,
};

export function NpcPortrait({ npc, className = 'fm-npc' }: { npc: NpcId; className?: string }) {
    if (npc === 'corgi') return <span className={className}><Corgi mood="happy" /></span>;
    return <Pixelated><svg className={className} viewBox="0 0 64 64" aria-hidden>{PORTRAITS[npc]}</svg></Pixelated>;
}
