import type { ReactNode } from 'react';
import { Icon } from '../../../ui/Icon';
import { Pixelated } from '../../../ui/Pixelated';
import { CoinIcon, HeartIcon, INK, ItemIcon, PixelIcon, ToolIcon, XpIcon } from '../art/common';
import { UI_GLYPHS } from '../art/pixelIcons';
import { FARM_SPEED } from '../clock';
import { xpToNext, type CropId, type ToolId } from '../data';
import { FARM_NAME, HUD, MENUS, SEASON_TEXT, SEASON_UI, TOOLS, WEATHER_TEXT } from '../dialogue';
import { SEASONS, seasonProgress, type DayWeather } from '../seasons';
import { weatherToday } from '../store';
import { useFarm } from '../store';
import { BookIcon } from './Panels';

export const TOOL_ORDER: ToolId[] = ['pointer', 'hand', 'hoe', 'seed', 'water', 'glove', 'fertilizer'];
export type MenuId = 'orders' | 'barn' | 'shop' | 'mail' | 'book';

// ---------------- Thanh trên: cấp độ · xu · tim · nhạc · zoom ----------------
export function TopBar({ onMusic, onZoom }: { onMusic: () => void; onZoom: (f: number) => void }) {
    const level = useFarm((s) => s.level);
    const xp = useFarm((s) => s.xp);
    const coins = useFarm((s) => s.coins);
    const hearts = useFarm((s) => s.hearts);
    const music = useFarm((s) => s.music);
    const need = xpToNext(level);
    return (
        <div className="fm-top">
            <div className="fm-level interactive" title={`${xp} / ${need}`}>
                <div className="fm-level-badge"><small>{HUD.level}</small><b key={level} className="fm-pop">{level}</b></div>
                <div className="fm-level-info">
                    <span className="fm-level-name">{FARM_NAME}</span>
                    <div className="fm-xprow"><XpIcon className="fm-ico-s" /><div className="fm-xpbar"><i style={{ width: `${Math.min(100, (xp / need) * 100)}%` }} /><span>{xp}/{need}</span></div></div>
                </div>
            </div>
            <div className="fm-pill coins" id="fm-coins"><CoinIcon /><b key={coins} className="fm-pop">{coins.toLocaleString('vi-VN')}</b></div>
            <div className="fm-pill hearts" id="fm-hearts"><HeartIcon /><b key={hearts} className="fm-pop">{hearts}</b></div>
            <SeasonChip />
            {FARM_SPEED > 1 && <div className="fm-pill dev-speed" title={HUD.devSpeedTip}>{HUD.devSpeed(FARM_SPEED)}</div>}
            <div className="fm-top-right">
                <button className="fm-round" onClick={() => onZoom(1.2)} title={HUD.zoomIn} aria-label={HUD.zoomIn}><PixelIcon art={UI_GLYPHS.plus} /></button>
                <button className="fm-round" onClick={() => onZoom(1 / 1.2)} title={HUD.zoomOut} aria-label={HUD.zoomOut}><PixelIcon art={UI_GLYPHS.minus} /></button>
                <button className={`fm-round ${music ? '' : 'off'}`} onClick={onMusic} title={music ? HUD.musicOn : HUD.musicOff} aria-label={music ? HUD.musicOn : HUD.musicOff}>
                    <PixelIcon art={music ? UI_GLYPHS.music : UI_GLYPHS.musicOff} />
                </button>
            </div>
        </div>
    );
}

// ---------------- Mùa · ngày · thời tiết ----------------
export function WeatherIcon({ w, className = 'fm-ico' }: { w: DayWeather; className?: string }) {
    const cloud = <path d="M7 18h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.4A3.4 3.4 0 0 0 7 18z" fill="#fff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />;
    return (
        <Pixelated><svg viewBox="0 0 24 24" className={className} aria-hidden>
            {w !== 'rain' && <g transform={w === 'cloudy' ? 'translate(-3 -3) scale(0.8)' : ''}>
                {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M12 2.5v2.4" stroke="#f2a93b" strokeWidth="2" strokeLinecap="round" transform={`rotate(${a} 12 12)`} />)}
                <circle cx="12" cy="12" r="5.2" fill="#ffd23f" stroke={INK} strokeWidth="1.8" />
            </g>}
            {w !== 'sunny' && <g transform={w === 'rain' ? 'translate(0 -3)' : 'translate(1 2)'}>{cloud}</g>}
            {w === 'rain' && <path d="M9 19l-1 3M13 19l-1 3M17 19l-1 3" stroke="#5aa9e6" strokeWidth="2" strokeLinecap="round" />}
        </svg></Pixelated>
    );
}

function SeasonChip() {
    useFarm((s) => s.lastSeen); // vẽ lại thỉnh thoảng (qua ngày mới)
    const p = seasonProgress();
    const w = weatherToday();
    const t = SEASON_TEXT[SEASONS[p.k].id];
    return (
        <div className={`fm-pill season s-${SEASONS[p.k].id}`} title={WEATHER_TEXT[w].tip}>
            <WeatherIcon w={w} />
            <span className="fm-season-chip"><b>{t.name}</b><small>{WEATHER_TEXT[w].name} · {SEASON_UI.dayOf(p.day, p.length)}</small></span>
        </div>
    );
}

// ---------------- Thanh công cụ ----------------
export function Toolbar({ tool, seed, fert, pulse, onTool }: { tool: ToolId; seed: CropId | null; fert: number; pulse: ToolId | null; onTool: (t: ToolId) => void }) {
    return (
        <div className="fm-toolbar interactive">
            {TOOL_ORDER.map((t, k) => (
                <button
                    key={t}
                    className={`fm-tool ${tool === t ? 'on' : ''} ${pulse === t ? 'pulse' : ''}`}
                    onClick={() => onTool(t)}
                    title={`${TOOLS[t].name} · ${TOOLS[t].hint}  (${k + 1})`}
                    aria-label={TOOLS[t].name}
                >
                    <ToolIcon id={t} />
                    {t === 'seed' && seed && <span className="fm-tool-seed"><ItemIcon id={seed} /></span>}
                    {t === 'fertilizer' && <span className="fm-badge">{fert}</span>}
                    <span className="fm-tool-name">{TOOLS[t].name}</span>
                </button>
            ))}
        </div>
    );
}

// ---------------- Nút mở bảng (đơn hàng, kho, cửa hàng, thư) ----------------
const MENU_ICON: Record<MenuId, ReactNode> = {
    orders: (
        <Pixelated><svg viewBox="0 0 48 48" aria-hidden>
            <rect x="9" y="8" width="30" height="34" rx="5" fill="#c98b52" stroke={INK} strokeWidth="2.6" />
            <rect x="14" y="13" width="20" height="25" rx="2" fill="#fffaf0" stroke={INK} strokeWidth="2" />
            <path d="M18 20h12M18 26h9M18 32h11" stroke="#c9b49a" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="24" cy="10" r="3.4" fill="#ff6b8b" stroke={INK} strokeWidth="1.6" />
        </svg></Pixelated>
    ),
    barn: (
        <Pixelated><svg viewBox="0 0 48 48" aria-hidden>
            <path d="M8 42V22l16-12 16 12v20z" fill="#eaa462" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M5 23L24 8l19 15" stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 23L24 8l19 15" stroke="#7cc6b4" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="15" y="28" width="18" height="14" fill="#c87a3f" stroke={INK} strokeWidth="2" />
            <path d="M15 28l18 14M33 28L15 42" stroke="#fff6ea" strokeWidth="2" />
        </svg></Pixelated>
    ),
    shop: (
        <Pixelated><svg viewBox="0 0 48 48" aria-hidden>
            <rect x="9" y="22" width="30" height="20" rx="3" fill="#c98b52" stroke={INK} strokeWidth="2.6" />
            <path d="M6 22l5-12h26l5 12z" fill="#fff8ea" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M14 10l-2 12M21 10l-1 12M28 10l1 12M35 10l2 12" stroke="#8fd16a" strokeWidth="4" />
            <circle cx="18" cy="21" r="4" fill="#ff4d4d" stroke={INK} strokeWidth="1.6" />
            <circle cx="28" cy="21" r="4" fill="#ffd23f" stroke={INK} strokeWidth="1.6" />
        </svg></Pixelated>
    ),
    mail: <Icon name="envelope" className="fm-menu-env" />,
    book: <BookIcon className="" />,
};

export function MenuButtons({ onOpen, ordersReady, unread, book, pulse }: { onOpen: (m: MenuId) => void; ordersReady: number; unread: number; book: number; pulse: MenuId | null }) {
    const items: MenuId[] = ['orders', 'barn', 'shop', 'book', 'mail'];
    return (
        <div className="fm-menu interactive">
            {items.map((m) => (
                <button key={m} id={`fm-menu-${m}`} className={`fm-menu-btn ${pulse === m ? 'pulse' : ''}`} onClick={() => onOpen(m)} title={MENUS[m]} aria-label={MENUS[m]}>
                    {MENU_ICON[m]}
                    {m === 'orders' && ordersReady > 0 && <span className="fm-badge hot">{ordersReady}</span>}
                    {m === 'mail' && unread > 0 && <span className="fm-badge hot">{unread}</span>}
                    {m === 'book' && book > 0 && <span className="fm-badge hot">{book}</span>}
                    <span className="fm-menu-name">{MENUS[m]}</span>
                </button>
            ))}
        </div>
    );
}
