import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { RichText } from '../../../ui/RichText';
import { HeartIcon, ItemIcon, PixelIcon } from '../art/common';
import { UI_GLYPHS } from '../art/pixelIcons';
import { Mascot, NpcPortrait } from '../art/creatures';
import { FRIEND_BONUS, FRIEND_STEPS, ITEMS, NPCS, NPC_ORDER, VOUCHER_HEARTS, VOUCHER_ORDER, type ItemId, type NpcId, type VoucherId } from '../data';
import { FISH_TEXT, FRIEND_TEXT, SECRET_TEXT, TODAY, VOUCHERS, VOUCHER_TEXT } from '../dialogue';
import { reducedMotion } from '../../../core/motion';
import { castsLeft, useFarm, type Result } from '../store';
import { POND_W, POND_H, fishPondUrl } from '../pixel/fishPond';

type Click = MouseEvent<HTMLButtonElement>;

// =====================================================================
// Bảng "Hôm nay": danh sách việc nên làm mỗi lần ghé (5–10 phút), bấm vào là tới chỗ đó
// =====================================================================
export type TodayItem = { key: string; text: string; done: boolean; icon: ReactNode; go?: () => void };

// Màn nhỏ (điện thoại): bảng mở ra che gần hết cảnh → bấm một việc thì tự thu gọn để lộ chỗ cần tới (vd: Cây Thương Thương)
const compact = () => window.innerWidth <= 720 || window.innerHeight <= 520;

export function TodayPanel({ items, note, open, setOpen }: { items: TodayItem[]; note?: string; open: boolean; setOpen: (o: boolean) => void }) {
    const done = items.filter((i) => i.done).length;
    const all = done === items.length;
    return (
        <div className={`fm-today interactive ${open ? 'open' : ''} ${all ? 'all' : ''}`}>
            <button className="fm-today-head" onClick={() => setOpen(!open)} aria-expanded={open}>
                <span className="fm-today-ring" style={{ ['--p' as string]: `${(done / Math.max(1, items.length)) * 100}%` }}><b>{done}</b></span>
                <span className="fm-today-title">{TODAY.title}<small>{done}/{items.length}</small></span>
                <PixelIcon art={UI_GLYPHS.caret} className="fm-today-caret" />
            </button>
            {open && (
                <div className="fm-today-list">
                    {all && <p className="fm-today-all"><RichText text={TODAY.allDone} /></p>}
                    {items.map((it) => (
                        <button key={it.key} className={`fm-today-item ${it.done ? 'done' : ''}`} onClick={() => { it.go?.(); if (compact()) setOpen(false); }} disabled={!it.go || it.done}>
                            <span className="fm-today-check">{it.done ? '✓' : ''}</span>
                            <span className="fm-today-ico">{it.icon}</span>
                            <span className="fm-today-text">{it.text}</span>
                        </button>
                    ))}
                    {note && <p className="fm-today-note"><RichText text={note} /></p>}
                </div>
            )}
        </div>
    );
}

// =====================================================================
// Câu cá: thả câu → đợi phao chìm → giật cần khi kim nằm trong vùng xanh (vàng = chuẩn nhất)
// =====================================================================
type Phase = 'idle' | 'wait' | 'bite' | 'result';
const ZONE = { good: [0.3, 0.7], perfect: [0.44, 0.56] };

export function FishingModal({ onClose, onCast }: { onClose: () => void; onCast: (q: 'perfect' | 'good' | 'miss') => Result }) {
    const left = useFarm((s) => castsLeft(s));
    const [phase, setPhase] = useState<Phase>(() => (import.meta.env.DEV && (new URLSearchParams(location.search).get('farmfish') as Phase | null)) || 'idle'); // dev: ?farmfish=wait|bite
    const [result, setResult] = useState<{ quality: 'perfect' | 'good' | 'miss'; r: Result } | null>(null);
    const needle = useRef({ x: 0 });
    const needleEl = useRef<HTMLDivElement>(null);
    const bobber = useRef<SVGGElement>(null);
    const box = useRef<HTMLDivElement>(null);
    const tweens = useRef<gsap.core.Animation[]>([]);
    const timers = useRef<number[]>([]);

    const clear = () => { tweens.current.forEach((t) => t.kill()); tweens.current = []; timers.current.forEach(clearTimeout); timers.current = []; };
    useEffect(() => clear, []);
    useLayoutEffect(() => {
        if (box.current) gsap.fromTo(box.current, { y: 30, scale: 0.94, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' });
    }, []);
    // phao nhấp nhô lúc đợi
    useEffect(() => {
        if (!bobber.current) return;
        if (phase === 'wait') tweens.current.push(gsap.to(bobber.current, { y: 1, duration: 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
        if (phase === 'bite') tweens.current.push(gsap.fromTo(bobber.current, { y: 0 }, { y: 2, duration: 0.18, yoyo: true, repeat: -1, ease: 'power1.inOut' }));
        if (phase === 'idle' || phase === 'result') gsap.set(bobber.current, { y: 0 });
    }, [phase]);

    const finish = (quality: 'perfect' | 'good' | 'miss') => {
        clear();
        const r = onCast(quality);
        setResult({ quality, r });
        setPhase('result');
    };

    const cast = () => {
        if (left <= 0) return;
        clear();
        setResult(null);
        setPhase('wait');
        timers.current.push(window.setTimeout(() => {
            setPhase('bite');
            needle.current.x = 0;
            const speed = 0.55 + Math.random() * 0.35;
            const t = gsap.to(needle.current, {
                x: 1, duration: speed, ease: 'sine.inOut', yoyo: true, repeat: -1,
                onUpdate: () => { if (needleEl.current) needleEl.current.style.left = `${needle.current.x * 100}%`; },
            });
            tweens.current.push(t);
            timers.current.push(window.setTimeout(() => finish('miss'), 3200)); // chậm tay quá thì cá chạy
        }, 1200 + Math.random() * 2200));
    };

    const pull = () => {
        if (phase !== 'bite') return;
        const x = needle.current.x;
        finish(x >= ZONE.perfect[0] && x <= ZONE.perfect[1] ? 'perfect' : x >= ZONE.good[0] && x <= ZONE.good[1] ? 'good' : 'miss');
    };

    const r = result?.r;
    const caught = r && r.ok ? r.item?.[0] : undefined;
    return (
        <div className="fm-sheet-wrap interactive" onPointerDown={(e) => { if (e.target === e.currentTarget && phase !== 'bite' && phase !== 'wait') onClose(); }}>
            <div ref={box} className="fm-fish">
                <h2>{FISH_TEXT.title}</h2>
                <div className="fm-fish-pond">
                    <img src={fishPondUrl()} alt="" draggable={false} />
                    {/* dây câu, phao, gợn nước, dấu "!" — ô vuông 1 điểm ảnh, cùng toạ độ với ảnh ao 100×56 */}
                    <svg viewBox={`0 0 ${POND_W} ${POND_H}`} shapeRendering="crispEdges" aria-hidden>
                        <path d="M99 0L95 2L90 5L85 8L80 11L75 14L70 17L65 20L60 23L56 26" stroke="#5b3f45" strokeWidth="0.6" fill="none" opacity="0.8" />
                        <g ref={bobber}>
                            {phase !== 'idle' && <>
                                {phase === 'bite'
                                    ? <path d="M47 33h3v1h-3zM60 33h3v1h-3zM49 34h12v1H49z" fill="#e8f7fc" />
                                    : <path d="M51 33h8v1h-8z" fill="#e8f7fc" opacity="0.8" />}
                                <path d="M54 26h3v1h-3zM53 27h5v1h-5zM53 28h5v1h-5zM53 30h5v1h-5zM54 31h3v1h-3z" fill="#ff5c6c" />
                                <path d="M53 29h5v1h-5z" fill="#ffffff" />
                                <path d="M54 25h3v1h-3zM52 27h1v4h-1zM58 27h1v4h-1zM53 26h1v1h-1zM57 26h1v1h-1zM53 31h1v1h-1zM57 31h1v1h-1zM54 32h3v1h-3z" fill="#5b3f45" />
                            </>}
                        </g>
                        {phase === 'bite' && <g>
                            <path d="M64 10h4v1h-4zM63 11h1v8h-1zM68 11h1v8h-1zM64 19h4v1h-4zM63 20h1v4h-1zM68 20h1v4h-1zM64 24h4v1h-4z" fill="#5b3f45" />
                            <path d="M64 11h4v8h-4zM64 21h4v3h-4z" fill="#ff5c6c" />
                            <path d="M64 11h1v6h-1z" fill="#ffb3bb" />
                        </g>}
                    </svg>
                </div>

                <div className={`fm-fish-bar ${phase === 'bite' ? 'on' : ''}`}>
                    <i className="good" style={{ left: `${ZONE.good[0] * 100}%`, width: `${(ZONE.good[1] - ZONE.good[0]) * 100}%` }} />
                    <i className="perfect" style={{ left: `${ZONE.perfect[0] * 100}%`, width: `${(ZONE.perfect[1] - ZONE.perfect[0]) * 100}%` }} />
                    <div ref={needleEl} className="fm-fish-needle" />
                </div>

                <div className="fm-fish-status">
                    {phase === 'idle' && <p><RichText text={FISH_TEXT.hint} /></p>}
                    {phase === 'wait' && <span>{FISH_TEXT.waiting}</span>}
                    {phase === 'bite' && <b className="fm-fish-bite">{FISH_TEXT.bite}</b>}
                    {phase === 'result' && result && (
                        <div className={`fm-fish-result q-${result.quality}`}>
                            <small>{result.quality === 'perfect' ? FISH_TEXT.perfect : result.quality === 'good' ? FISH_TEXT.good : FISH_TEXT.miss}</small>
                            {caught ? <><ItemIcon id={caught as ItemId} className="fm-fish-catch" /><b>{FISH_TEXT.got(ITEMS[caught as ItemId].name)}</b></>
                                : r && r.ok && r.bottle ? <b>{FISH_TEXT.bottleTitle.replace(' :envelope:', '')}</b>
                                    : result.quality !== 'miss' ? <span>{FISH_TEXT.nothing}</span> : null}
                        </div>
                    )}
                </div>

                <div className="fm-fish-actions">
                    {phase === 'bite' ? <button className="fm-btn big pink" onPointerDown={pull}>{FISH_TEXT.pull}</button>
                        : phase === 'wait' ? <button className="fm-btn big" disabled>{FISH_TEXT.waiting}</button>
                            : left > 0 ? <button className="fm-btn big" onClick={cast}>{FISH_TEXT.cast}</button>
                                : <span className="fm-lock">{FISH_TEXT.done}</span>}
                    <span className="fm-fish-left">{FISH_TEXT.left(left)}</span>
                    {(phase === 'idle' || phase === 'result') && <button className="fm-link" onClick={onClose}>{FISH_TEXT.close}</button>}
                </div>
            </div>
        </div>
    );
}

// =====================================================================
// Tình thân với hàng xóm (tab trong Sổ tay)
// =====================================================================
export function FriendsTab() {
    const friends = useFarm((s) => s.friends);
    return (
        <div className="fm-book">
            <p className="fm-book-hint center">{FRIEND_TEXT.hint}</p>
            <div className="fm-friends">
                {NPC_ORDER.map((npc: NpcId) => {
                    const f = friends[npc] ?? { n: 0, lvl: 0 };
                    const next = FRIEND_STEPS[f.lvl];
                    const prev = f.lvl ? FRIEND_STEPS[f.lvl - 1] : 0;
                    return (
                        <div key={npc} className={`fm-friend npc-${npc}`}>
                            <NpcPortrait npc={npc} />
                            <div className="fm-friend-info">
                                <b>{NPCS[npc].name}</b>
                                <span className="fm-friend-lvl">
                                    {Array.from({ length: FRIEND_STEPS.length }, (_, i) => <HeartIcon key={i} className={`fm-ico-s ${i < f.lvl ? '' : 'off'}`} />)}
                                    <em>{FRIEND_TEXT.levels[f.lvl]}</em>
                                </span>
                                {next ? (
                                    <div className="fm-task-bar"><i style={{ width: `${((f.n - prev) / (next - prev)) * 100}%` }} /><span>{FRIEND_TEXT.progress(f.n, next)}</span></div>
                                ) : <span className="fm-owned">✓ {FRIEND_TEXT.max}</span>}
                                {f.lvl > 0 && <small>{FRIEND_TEXT.bonus(Math.round(f.lvl * FRIEND_BONUS * 100))}</small>}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// =====================================================================
// Phiếu hẹn hò (tab trong Cửa hàng)
// =====================================================================
export function VoucherGrid({ onBuy, onShow }: { onBuy: (id: VoucherId, e: Click) => void; onShow: (id: VoucherId) => void }) {
    const picked = useFarm((s) => s.tree.picked);
    const owned = useFarm((s) => s.vouchers);
    return (
        <>
            <p className="fm-book-hint center"><RichText text={VOUCHER_TEXT.hint} /></p>
            <div className="fm-vouchers">
                {VOUCHER_ORDER.map((id, k) => {
                    const v = VOUCHERS[id], need = VOUCHER_HEARTS[id], o = owned[id];
                    const locked = picked < need;
                    return (
                        <div key={id} className={`fm-voucher ${o ? 'owned' : ''} ${o?.used ? 'used' : ''} ${locked ? 'locked' : ''}`}>
                            <div className="fm-voucher-stub"><span>{VOUCHER_TEXT.serial(k + 1)}</span></div>
                            <div className="fm-voucher-body">
                                <b>{v.title}</b>
                                <small>{v.desc}</small>
                                {o ? (
                                    <div className="fm-voucher-foot">
                                        <span className="fm-owned">{o.used ? `✓ ${VOUCHER_TEXT.used}` : <HeartIcon className="fm-ico-s" />}</span>
                                        <button className="fm-btn small butter" onClick={() => onShow(id)}>{o.used ? VOUCHER_TEXT.used : VOUCHER_TEXT.owned.split(' · ')[0]}</button>
                                    </div>
                                ) : locked ? <span className="fm-lock"><HeartIcon className="fm-ico-s" />{VOUCHER_TEXT.needHearts(need)} · {Math.min(picked, need)}/{need}</span> : (
                                    <div className="fm-voucher-foot">
                                        <span className="fm-num"><HeartIcon className="fm-ico-s" />{need}</span>
                                        <button className="fm-btn small" onClick={(e) => onBuy(id, e)}>{VOUCHER_TEXT.buy}</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
    );
}

// Phiếu vừa đổi / xem lại phiếu: thẻ to để chụp màn hình gửi anh
export function VoucherModal({ id, onClose, onUse }: { id: VoucherId; onClose: () => void; onUse: () => void }) {
    const o = useFarm((s) => s.vouchers[id]);
    const v = VOUCHERS[id];
    const box = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        if (box.current) gsap.fromTo(box.current, { scale: 0.5, rotate: -8, opacity: 0 }, { scale: 1, rotate: -1.5, opacity: 1, duration: 0.8, ease: 'elastic.out(1, 0.6)' });
    }, []);
    const n = VOUCHER_ORDER.indexOf(id) + 1;
    return (
        <div className="fm-sheet-wrap interactive levelup" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div ref={box} className={`fm-ticket ${o?.used ? 'used' : ''}`}>
                <div className="fm-ticket-top">
                    <span>{VOUCHER_TEXT.serial(n)}</span>
                    <span>{o ? new Date(o.at).toLocaleDateString('vi-VN') : ''}</span>
                </div>
                <div className="fm-ticket-kicker">{VOUCHER_TEXT.tab}</div>
                <h2>{v.title}</h2>
                <p>{v.desc}</p>
                <div className="fm-ticket-sign">{VOUCHER_TEXT.signed}</div>
                {o?.used && <div className="fm-ticket-stamp">{VOUCHER_TEXT.used}</div>}
                <Mascot mood="love" className="fm-ticket-mascot" />
                <div className="fm-ticket-actions">
                    {o && !o.used && <button className="fm-link" onClick={onUse}>{VOUCHER_TEXT.markUsed}</button>}
                    <button className="fm-btn" onClick={onClose}>OK</button>
                </div>
            </div>
        </div>
    );
}

// =====================================================================
// Trứng màu: nhìn kính thiên văn lúc khuya → chòm sao hình trái tim
// =====================================================================
// Sao nền cố định (không ngẫu nhiên mỗi lần mở) · chòm sao: 14 điểm trên đường cong trái tim, nối dần bằng nét sáng
const SKY_STARS = Array.from({ length: 46 }, (_, i) => {
    const r = (k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    return { x: Math.round(r(1) * 300), y: Math.round(r(2) * 180), s: r(3) < 0.2 ? 2 : 1, d: r(4) * 3 };
});
const HEART_STARS = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return { x: Math.round(150 + Math.sin(a) ** 3 * 62), y: Math.round(88 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 3.6) };
});

export function StarSky({ onClose }: { onClose: () => void }) {
    const box = useRef<HTMLDivElement>(null);
    const line = useRef<SVGPolylineElement>(null);
    const ok = useRef<HTMLButtonElement>(null);
    const [replay, setReplay] = useState(0);
    useLayoutEffect(() => {
        if (replay === 0 && box.current) gsap.fromTo(box.current, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' });
        const el = line.current;
        if (!el) return;
        const len = el.getTotalLength?.() ?? 400;
        if (reducedMotion()) { gsap.set(el, { strokeDasharray: len, strokeDashoffset: 0 }); return; }
        const tw = gsap.fromTo(el, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2.6, delay: 0.4, ease: 'sine.inOut' });
        return () => { tw.kill(); };
    }, [replay]);
    useEffect(() => {
        ok.current?.focus();
        const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', esc);
        return () => window.removeEventListener('keydown', esc);
    }, [onClose]);
    const pts = [...HEART_STARS, HEART_STARS[0]].map((p) => `${p.x},${p.y}`).join(' ');
    return (
        <div className="fm-sheet-wrap interactive levelup" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div ref={box} className="fm-starsky" role="dialog" aria-modal="true" aria-label={SECRET_TEXT.stars.title}>
                <svg viewBox="0 0 300 180" className="fm-starsky-sky" aria-hidden="true">
                    {SKY_STARS.map((st, i) => <rect key={i} x={st.x} y={st.y} width={st.s} height={st.s} className="fm-star" style={{ animationDelay: `${st.d}s` }} />)}
                    <polyline ref={line} points={pts} className="fm-starsky-line" />
                    {HEART_STARS.map((p, i) => <g key={i} className="fm-star big" style={{ animationDelay: `${(i % 5) * 0.4}s` }}><rect x={p.x - 1} y={p.y - 2} width="2" height="4" /><rect x={p.x - 2} y={p.y - 1} width="4" height="2" /></g>)}
                </svg>
                <h2>{SECRET_TEXT.stars.title}</h2>
                <p><RichText text={SECRET_TEXT.stars.body} /></p>
                <div className="fm-starsky-actions">
                    <button className="fm-btn ghost small" onClick={() => setReplay((r) => r + 1)}>{SECRET_TEXT.stars.button}</button>
                    <button ref={ok} className="fm-btn" onClick={onClose}>{SECRET_TEXT.stars.close}</button>
                </div>
            </div>
        </div>
    );
}
