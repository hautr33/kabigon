// Hình vẽ dùng chung của nông trại: bảng màu, viền "sticker", icon xu / tim, công cụ, nông sản.
// Phong cách: mảng màu phẳng, viền nâu đậm chỉ ở đường bao ngoài (giống sticker), điểm sáng trắng nhỏ.
import type { ReactNode } from 'react';
import type { CSSProperties } from 'react';
import { assetUrl } from '../../../core/assets';
import type { ItemId, ToolId } from '../data';
import { ITEM_ICON, itemIconCss } from '../pixel/assets';
import { PIXEL_ICONS, type PixelArt } from './pixelIcons';

export const INK = '#4a3322';
export const C = {
    leaf: '#6cc04a', leafD: '#4f9e35', leafL: '#a3e27a', stem: '#5aa83c',
    wood: '#c98b52', woodD: '#a8693a', woodL: '#e2ad74',
    cream: '#fff7e8', pink: '#ff8fa8', coral: '#ef8f8a', gold: '#ffd23f', goldD: '#f2a93b',
};

// Vẽ các hình con 2 lần: lần đầu nét dày màu mực (thành viền), lần sau tô màu đè lên
// → chỉ còn viền ở đường bao ngoài của cả cụm. Hình con KHÔNG được tự đặt `stroke`.
export function OL({ children, w = 2.4 }: { children: ReactNode; w?: number }) {
    return (
        <>
            <g stroke={INK} strokeWidth={w * 2} strokeLinejoin="round" strokeLinecap="round">{children}</g>
            {children}
        </>
    );
}

export const R = { strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

// Nét mảnh (gân lá, miệng, chi tiết)
export const line = (d: string, color = INK, w = 1.6, opacity = 1) => <path d={d} stroke={color} strokeWidth={w} fill="none" opacity={opacity} {...R} />;

export const heartD = (cx: number, cy: number, s: number) =>
    `M${cx} ${cy + 9 * s}C${cx - 8 * s} ${cy + 3.5 * s} ${cx - 10 * s} ${cy - 1 * s} ${cx - 10 * s} ${cy - 4 * s}A${5 * s} ${5 * s} 0 0 1 ${cx} ${cy - 6 * s}A${5 * s} ${5 * s} 0 0 1 ${cx + 10 * s} ${cy - 4 * s}C${cx + 10 * s} ${cy - 1 * s} ${cx + 8 * s} ${cy + 3.5 * s} ${cx} ${cy + 9 * s}Z`;

// ---------------- Icon pixel ----------------
// Lưới pixel (art/pixelIcons.ts) → SVG nét sắc
export function PixelIcon({ art, className }: { art: PixelArt; className?: string }) {
    return (
        <svg className={`${className ?? ''} px-svg`} viewBox={`0 0 ${art.w} ${art.h}`} shapeRendering="crispEdges" aria-hidden>
            {art.p.map(([c, d]) => <path key={c} d={d} fill={c} />)}
        </svg>
    );
}

// Một ô trong sprite sheet (public/assets/pixel) làm icon DOM
function SheetIcon({ sheet, size, x, y, className }: { sheet: string; size: [number, number]; x: number; y: number; className?: string }) {
    const [sw, sh] = size;
    const style: CSSProperties = {
        backgroundImage: `url(${assetUrl(`pixel/${sheet}`)})`,
        backgroundSize: `${(sw / 16) * 100}% ${(sh / 16) * 100}%`,
        backgroundPosition: `${sw === 16 ? 0 : (x / (sw - 16)) * 100}% ${sh === 16 ? 0 : (y / (sh - 16)) * 100}%`,
    };
    return <span className={`${className ?? ''} px-ico`} style={style} aria-hidden />;
}

// ---------------- Xu · tim · kinh nghiệm ----------------
export const CoinIcon = ({ className = 'fm-ico' }: { className?: string }) => <PixelIcon art={PIXEL_ICONS.coin} className={className} />;
export const HeartIcon = ({ className = 'fm-ico' }: { className?: string }) => <PixelIcon art={PIXEL_ICONS.heart} className={className} />;
export const XpIcon = ({ className = 'fm-ico' }: { className?: string }) => <PixelIcon art={PIXEL_ICONS.xp} className={className} />;
export const ClockIcon = ({ className = 'fm-ico' }: { className?: string }) => <PixelIcon art={PIXEL_ICONS.clock} className={className} />;

// ---------------- Công cụ ----------------
export function ToolIcon({ id, className = 'fm-tool-ico' }: { id: ToolId; className?: string }) {
    // cuốc, bình tưới: Sprout Lands "Basic tools"; túi hạt: Farming Plants items; còn lại tự vẽ (pixelIcons.ts)
    if (id === 'hoe') return <SheetIcon sheet="ui/tools.png" size={[48, 32]} x={32} y={0} className={className} />;
    if (id === 'water') return <SheetIcon sheet="ui/tools.png" size={[48, 32]} x={0} y={0} className={className} />;
    if (id === 'seed') return <SheetIcon sheet="items.png" size={[80, 224]} x={0} y={0} className={className} />;
    if (id === 'pointer') return <PixelIcon art={PIXEL_ICONS.pointer} className={className} />;
    return <PixelIcon art={id === 'hand' ? PIXEL_ICONS.basket : id === 'glove' ? PIXEL_ICONS.glove : PIXEL_ICONS.fert} className={className} />;
}

// ---------------- Nông sản (icon trong kho, đơn hàng) ----------------
export function ItemIcon({ id, className = 'fm-item-ico' }: { id: ItemId; className?: string }) {
    if (ITEM_ICON[id] || id === 'wool') return <span className={`${className} px-ico`} style={itemIconCss(id)} aria-hidden />;
    return (
        <svg className={className} viewBox="0 0 48 48" aria-hidden>
            {ITEM_ART[id]}
        </svg>
    );
}

const seeds = (pts: [number, number][], fill = '#ffe08a') => pts.map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="0.9" ry="1.4" fill={fill} />);

export const ITEM_ART: Record<ItemId, ReactNode> = {
    radish: <>
        <OL w={1.8}>
            <path d="M24 18c-6-6-9-12-6-15 4-2 6 6 6 15z" fill={C.leaf} />
            <path d="M24 18c6-6 9-12 6-15-4-2-6 6-6 15z" fill={C.leaf} />
            <path d="M24 18c-2-7-2-12 0-15 2 3 2 8 0 15z" fill={C.leafL} />
            <circle cx="24" cy="29" r="11" fill="#ff5f7e" />
        </OL>
        <path d="M24 40v5" stroke={INK} strokeWidth="1.8" {...R} />
        <ellipse cx="19.5" cy="25" rx="3.4" ry="2.2" fill="#fff" opacity="0.6" transform="rotate(-30 19.5 25)" />
        <path d="M19 36q5 3 10 0" stroke="#fff" strokeWidth="1.6" opacity="0.5" fill="none" {...R} />
    </>,
    carrot: <>
        <OL w={1.8}>
            <path d="M22 13q-6-7-3-10 4 1 5 9zM25 13q1-9 6-10 2 4-4 10zM23.5 13q-1-8 1-11 2 4 .5 11z" fill={C.leaf} />
            <path d="M15 16q9-6 18 0L26 43q-2 3-4 0z" fill="#ff9437" />
        </OL>
        {line('M19 22h4M21 29h5M22 36h3', '#d66f1c', 1.5)}
        <path d="M18 18q2-1 4-1" stroke="#fff" strokeWidth="1.6" opacity="0.6" {...R} />
    </>,
    rice: <>
        {/* bó lúa vàng */}
        <OL w={1.6}>
            {[-9, -4.5, 0, 4.5, 9].map((dx, i) => <path key={i} d={`M24 30Q${24 + dx * 0.5} 18 ${24 + dx} 8l2 1Q${25 + dx * 0.5} 19 26 30z`} fill="#f1c95a" />)}
            <path d="M16 31h16l-2 13q-6 2-12 0z" fill="#e8b84a" />
        </OL>
        {[[15, 10], [19, 7], [24, 6], [29, 7], [33, 10]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="2.2" ry="3.2" fill="#ffe08a" stroke={INK} strokeWidth="1.1" />)}
        <path d="M15 34h18" stroke="#c0492f" strokeWidth="3.4" {...R} />
    </>,
    corn: <>
        <OL w={1.8}>
            <ellipse cx="24" cy="22" rx="8" ry="15" fill={C.gold} />
            <path d="M24 44q-12-6-11-22 6 8 9 19zM24 44q12-6 11-22-6 8-9 19z" fill={C.leaf} />
        </OL>
        {[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={19.5 + c * 4.5} cy={11 + r * 5} r="1.4" fill="#f2a93b" />))}
        <path d="M24 7v-3" stroke={C.woodD} strokeWidth="1.8" {...R} />
    </>,
    tomato: <>
        <OL w={1.8}><circle cx="24" cy="27" r="14" fill="#ff4d4d" /></OL>
        <path d="M24 14l3 4 5-1-3 4 3 3-5 0-3 4-3-4-5 0 3-3-3-4 5 1z" fill={C.leaf} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <ellipse cx="17" cy="26" rx="3.2" ry="4.6" fill="#fff" opacity="0.45" transform="rotate(20 17 26)" />
    </>,
    strawberry: <>
        <OL w={1.8}><path d="M24 44C13 38 9 28 12 21c3-5 9-4 12-2 3-2 9-3 12 2 3 7-1 17-12 23z" fill="#ff4f6d" /></OL>
        <path d="M15 16l9 5 9-5-3 6h-12z" fill={C.leaf} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        {seeds([[18, 27], [24, 25], [30, 27], [21, 33], [27, 33], [24, 39]])}
        <path d="M24 16v-4" stroke={C.leafD} strokeWidth="1.8" {...R} />
    </>,
    sunflower: <>
        <OL w={1.4}>
            {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx="24" cy="10.5" rx="3.6" ry="7.2" fill={C.gold} transform={`rotate(${i * 30} 24 24)`} />)}
        </OL>
        <OL w={1.4}><circle cx="24" cy="24" r="8" fill="#8a5a2b" /></OL>
        <path d="M20.5 22.5q1-1 2 0M25.5 22.5q1-1 2 0M21.5 26q2.5 2 5 0" stroke="#3d2614" strokeWidth="1.3" fill="none" {...R} />
        <ellipse cx="19.5" cy="25.5" rx="1.4" ry="0.9" fill="#ff8fa8" opacity="0.8" />
        <ellipse cx="28.5" cy="25.5" rx="1.4" ry="0.9" fill="#ff8fa8" opacity="0.8" />
    </>,
    pumpkin: <>
        <OL w={1.8}>
            <ellipse cx="15" cy="29" rx="9" ry="12" fill="#ff9a2e" />
            <ellipse cx="33" cy="29" rx="9" ry="12" fill="#ff9a2e" />
            <ellipse cx="24" cy="29" rx="9" ry="13" fill="#ffab45" />
            <path d="M22 16q0-6 4-8l2 2q-3 2-3 6z" fill={C.woodD} />
        </OL>
        {line('M19 20q-3 9 0 19M29 20q3 9 0 19', '#e07b1a', 1.5)}
        <path d="M27 11q5-4 9-1-4 4-9 1z" fill={C.leaf} stroke={INK} strokeWidth="1.2" />
        <ellipse cx="21" cy="24" rx="2" ry="4" fill="#fff" opacity="0.4" />
    </>,
    watermelon: <>
        {/* miếng dưa hấu */}
        <OL w={1.8}><path d="M5 18h38q0 21-19 21T5 18z" fill="#3f9d3a" /></OL>
        <path d="M8.5 18h31q-1 16-15.5 16T8.5 18z" fill="#fff3d6" />
        <path d="M10.5 18h27q-1.5 13-13.5 13T10.5 18z" fill="#ff5d6c" />
        {[[17, 23], [24, 26], [31, 23], [21, 21], [27, 21]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="1" ry="1.6" fill="#3d2614" />)}
    </>,
    rose: <>
        <path d="M24 26v18" stroke={INK} strokeWidth="5" {...R} />
        <path d="M24 26v18" stroke={C.leafD} strokeWidth="2.4" {...R} />
        <OL w={1.6}>
            <path d="M24 36q-9-2-10-9 8 0 10 9zM24 38q9-2 10-9-8 0-10 9z" fill={C.leaf} />
            <path d="M12 16q0-10 12-10t12 10q0 12-12 12T12 16z" fill="#ff5c8a" />
        </OL>
        <path d="M24 10q-6 1-6 6t6 5 6-4-4-4-4 1-1 3 2 2" stroke="#d63a6a" strokeWidth="1.6" fill="none" {...R} />
        <ellipse cx="16" cy="13" rx="1.8" ry="2.8" fill="#fff" opacity="0.45" transform="rotate(25 16 13)" />
    </>,
    cabbage: <>
        <OL w={1.8}>
            <ellipse cx="11" cy="30" rx="9" ry="6" fill="#7fcf63" transform="rotate(-30 11 30)" />
            <ellipse cx="37" cy="30" rx="9" ry="6" fill="#6cc04a" transform="rotate(30 37 30)" />
            <circle cx="24" cy="24" r="15" fill="#d4f5a8" />
        </OL>
        {line('M13 20q11-10 22 0M15 30q6 8 14 9', '#9fd477', 1.6)}
        <path d="M24 9q-6 8 0 30" stroke="#a9dd82" strokeWidth="1.6" fill="none" {...R} />
        <ellipse cx="17" cy="15" rx="3.6" ry="2.2" fill="#fff" opacity="0.7" transform="rotate(-30 17 15)" />
    </>,
    mum: <>
        <OL w={1.4}>
            {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx="24" cy="12" rx="3.4" ry="7.5" fill={i % 2 ? C.gold : '#ffc21a'} transform={`rotate(${i * (360 / 14)} 24 24)`} />)}
        </OL>
        <OL w={1.4}><circle cx="24" cy="24" r="6" fill="#f29b2b" /></OL>
        <circle cx="22" cy="22" r="1.6" fill="#fff" opacity="0.6" />
    </>,
    tulip: <>
        <path d="M24 30v15" stroke={INK} strokeWidth="5" {...R} />
        <path d="M24 30v15" stroke={C.leafD} strokeWidth="2.4" {...R} />
        <OL w={1.6}>
            <path d="M24 44q-12-2-12-14 9 2 12 14zM24 44q10-3 10-12-8 3-10 12z" fill={C.leaf} />
            <path d="M12 8q-1 22 12 22t12-22l-6 7-6-10-6 10z" fill="#ff5c8a" />
        </OL>
        <ellipse cx="17" cy="17" rx="1.8" ry="4" fill="#fff" opacity="0.5" />
    </>,
    blueberry: <>
        <OL w={1.6}>
            <circle cx="16" cy="30" r="9" fill="#5b6fd6" />
            <circle cx="32" cy="30" r="9" fill="#4f62c9" />
            <circle cx="24" cy="18" r="9.5" fill="#6a7fe3" />
        </OL>
        {line('M21 13l3 2 3-2M13 25l3 2 3-2M29 25l3 2 3-2', '#2c3880', 1.3)}
        {[[20, 20], [12, 31], [28, 31]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="#fff" opacity="0.6" />)}
    </>,
    pineapple: <>
        <OL w={1.6}>
            {[-40, -15, 10, 35].map((a, i) => <path key={a} d="M0 0C-3 -5 -2 -12 0 -16C2 -12 3 -5 0 0Z" transform={`translate(24 18) rotate(${a})`} fill={i % 2 ? C.leafD : C.leaf} />)}
            <ellipse cx="24" cy="31" rx="11" ry="14" fill="#ffc93c" />
        </OL>
        {line('M15 24l15 17M13 32l9 11M18 19l15 17M33 24l-15 17M35 32l-9 11M30 19l-15 17', '#e09a1e', 1.2, 0.8)}
        <ellipse cx="19" cy="25" rx="2.4" ry="3.6" fill="#fff" opacity="0.5" />
    </>,
    lavender: <>
        {[16, 24, 32].map((x, i) => <g key={x}>
            <path d={`M24 44Q${(x + 24) / 2} 30 ${x} ${i === 1 ? 10 : 14}`} stroke={INK} strokeWidth="4" fill="none" {...R} />
            <path d={`M24 44Q${(x + 24) / 2} 30 ${x} ${i === 1 ? 10 : 14}`} stroke="#79a85a" strokeWidth="1.8" fill="none" {...R} />
        </g>)}
        <OL w={1.2}>
            {[16, 24, 32].map((x, i) => Array.from({ length: 4 }, (_, k) => <ellipse key={`${x}${k}`} cx={x + (k % 2 ? 1 : -1)} cy={(i === 1 ? 10 : 14) + k * 4} rx="2.8" ry="3" fill={k % 2 ? '#9b7fe0' : '#8a6bd6'} />))}
        </OL>
        <path d="M17 38h14" stroke="#ff8fa8" strokeWidth="3" {...R} />
    </>,
    perch: <>
        <OL w={1.8}>
            <path d="M34 24l10-9q2 9 0 18z" fill="#6f95bd" />
            <ellipse cx="22" cy="24" rx="17" ry="11" fill="#8fb6d9" />
            <path d="M18 14q6-7 12 1z" fill="#6f95bd" />
        </OL>
        <path d="M8 27q14 8 28 0" stroke="#d6e9f7" strokeWidth="3" fill="none" opacity="0.7" {...R} />
        {line('M22 16v15M28 17v13', '#6f95bd', 1.4, 0.7)}
        <circle cx="12" cy="21" r="2.6" fill="#fff" stroke={INK} strokeWidth="1.2" /><circle cx="11.6" cy="21" r="1.3" fill={INK} />
        <path d="M6 26q2 1.6 4 0" stroke={INK} strokeWidth="1.2" fill="none" {...R} />
        <ellipse cx="18" cy="17" rx="4" ry="1.8" fill="#fff" opacity="0.55" transform="rotate(-15 18 17)" />
    </>,
    carp: <>
        <OL w={1.8}>
            <path d="M34 24l10-9q2 9 0 18z" fill="#e07b1a" />
            <ellipse cx="22" cy="24" rx="17" ry="11" fill="#f2a43a" />
            <path d="M18 14q6-7 12 1z" fill="#e07b1a" />
        </OL>
        <path d="M8 27q14 8 28 0" stroke="#ffe0a8" strokeWidth="3" fill="none" opacity="0.7" {...R} />
        {[[22, 20], [27, 25], [20, 28]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#e07b1a" opacity="0.7" />)}
        <circle cx="12" cy="21" r="2.6" fill="#fff" stroke={INK} strokeWidth="1.2" /><circle cx="11.6" cy="21" r="1.3" fill={INK} />
        <path d="M6 26q2 1.6 4 0" stroke={INK} strokeWidth="1.2" fill="none" {...R} />
        <ellipse cx="18" cy="17" rx="4" ry="1.8" fill="#fff" opacity="0.55" transform="rotate(-15 18 17)" />
    </>,
    koi: <>
        <OL w={1.8}>
            <path d="M34 24l10-9q2 9 0 18z" fill="#ff7a5c" />
            <ellipse cx="22" cy="24" rx="17" ry="11" fill="#fff6ea" />
            <path d="M18 14q6-7 12 1z" fill="#ff7a5c" />
        </OL>
        <path d="M8 27q14 8 28 0" stroke="#ffe0d6" strokeWidth="3" fill="none" opacity="0.7" {...R} />
        <><path d="M16 14q8 2 9 10-6 2-10-4z" fill="#ff5c3c" opacity="0.85" /><circle cx="29" cy="27" r="3.4" fill="#ff5c3c" opacity="0.85" /><circle cx="24" cy="30" r="1.8" fill={INK} opacity="0.7" /></>
        <circle cx="12" cy="21" r="2.6" fill="#fff" stroke={INK} strokeWidth="1.2" /><circle cx="11.6" cy="21" r="1.3" fill={INK} />
        <path d="M6 26q2 1.6 4 0" stroke={INK} strokeWidth="1.2" fill="none" {...R} />
        <ellipse cx="18" cy="17" rx="4" ry="1.8" fill="#fff" opacity="0.55" transform="rotate(-15 18 17)" />
    </>,
    egg: <>
        <OL w={1.8}>
            <ellipse cx="18" cy="28" rx="10" ry="13" fill="#fff3df" />
            <ellipse cx="31" cy="31" rx="9" ry="11.5" fill="#ffe7c4" />
        </OL>
        <ellipse cx="14" cy="22" rx="2.4" ry="4" fill="#fff" opacity="0.9" />
        <path d={heartD(31, 31, 0.4)} fill="#ff8fa8" opacity="0.8" />
    </>,
    milk: <>
        <OL w={1.8}>
            <path d="M17 13h14v5l4 6v15q0 4-4 4H17q-4 0-4-4V24l4-6z" fill="#fff" />
            <rect x="16" y="6" width="16" height="7" rx="2" fill="#7fb8ea" />
        </OL>
        <path d="M13 29h22v7H13z" fill="#a9d3f5" />
        <path d={heartD(24, 32, 0.4)} fill="#fff" />
        <path d="M16.5 22v14" stroke="#e8f2fb" strokeWidth="2.4" {...R} />
    </>,
    wool: <>
        <OL w={1.8}><circle cx="24" cy="25" r="15" fill="#ffd6e2" /></OL>
        {line('M12 20q12-6 24 2M10.5 27q14-4 27 4M14 34q10-3 20 3M18 12q-3 12 3 27M28 11q4 12-1 27', '#f29bb5', 1.6)}
        <path d="M36 36q6 2 7 7" stroke={INK} strokeWidth="4.6" fill="none" {...R} />
        <path d="M36 36q6 2 7 7" stroke="#ffd6e2" strokeWidth="1.8" fill="none" {...R} />
        <ellipse cx="18" cy="17" rx="3" ry="2" fill="#fff" opacity="0.7" transform="rotate(-30 18 17)" />
    </>,
};
