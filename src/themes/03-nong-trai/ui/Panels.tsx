import gsap from 'gsap';
import { Pixelated } from '../../../ui/Pixelated';
import { useContext, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { FarmSocialContext } from '../../../cloud/farmSocial';
import { AccountRole } from '../../../cloud/accountRole';
import { GiftCodeMaker } from './GiftCodeMaker';
import { RichText } from '../../../ui/RichText';
import { ClockIcon, CoinIcon, HeartIcon, ItemIcon, PixelIcon, ToolIcon, XpIcon } from '../art/common';
import { UI_GLYPHS } from '../art/pixelIcons';
import { ANIMAL_VIEW, AnimalArt, Mascot, NpcPortrait, type MascotMood } from '../art/creatures';
import { formatDate } from '../../../core/dates';
import { reducedMotion } from '../../../core/motion';
import {
    ArchArt, BalloonsArt, BenchArt, BikeArt, DoghouseArt, HammockArt, HammockNetArt, KabigonArt, LanternArt, MaiArt, PondArt, ScarecrowArt, SwingArt,
    TelescopeArt, WindmillArt, WindmillBladesArt, XmasArt,
} from '../art/scene';
import { fmtDuration, fmtLeft } from '../clock';
import {
    ANIMALS, ANIMAL_ORDER, CROPS, CROP_ORDER, DAILY_BONUS, DECOR, DECOR_ORDER, FERTILIZER, ITEMS, ITEM_ORDER, LEVEL_HEARTS, MEDALS, NPCS, STREAK_GIFTS,
    taskReward, unlocksAt, type AnimalKind, type CropId, type DecorId, type ItemId, type StreakGift,
} from '../data';
import {
    BARN, BOOK, CHECKIN, DEED, FARM_VISIT, GIFT_CODE, LETTERS, LETTER_HINTS, LEVEL_LINES, LEVEL_LINE_DEFAULT, LEVEL_UP, MAIL, MASCOT, NPC_LINES, ORDERS, SEASON_TEXT, SEASON_UI,
    SEEDS, SHOP, TASK_TEXT, TREE_TEXT, TUTORIAL, TUTORIAL_DONE, TUTORIAL_SKIP, WELCOME,
} from '../dialogue';
import { Icon } from '../../../ui/Icon';
import { SEASONS, SEASON_COUNT, farmDay, seasonIndex, seasonOfCrop, seasonOfDecor, seasonProgress, seasonStart, yearDone } from '../seasons';
import { LETTER_ORDER, heartMessageOf, cropOpen, growMinutes, decorOpen, marketDeal, medalReady, sellPrice, useFarm, type LetterId, type Order } from '../store';
import { FriendsTab, VoucherGrid } from './Extras';
import { FRIEND_TEXT, MARKET_TEXT, VOUCHER_TEXT } from '../dialogue';
import { hashCode } from '../giftCode';
import { createFarmVisit, FARM_VISIT_NOTE_LIMIT } from '../farmVisit';
import { OnlineVisitTab } from './VisitRequests';
import type { NpcId, VoucherId } from '../data';

type Click = MouseEvent<HTMLButtonElement>;

// ---------------- Khung bảng chung ----------------
export function Sheet({ title, icon, onClose, children, className = '' }: { title: string; icon: ReactNode; onClose: () => void; children: ReactNode; className?: string }) {
    const box = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        if (box.current) gsap.fromTo(box.current, { y: reducedMotion() ? 0 : 30, scale: reducedMotion() ? 1 : 0.94, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: reducedMotion() ? 0.2 : 0.45, ease: 'back.out(1.6)' });
    }, []);
    useEffect(() => {
        const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', k);
        return () => window.removeEventListener('keydown', k);
    }, [onClose]);
    return (
        <div className="fm-sheet-wrap interactive" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div ref={box} className={`fm-sheet ${className}`}>
                <div className="fm-sheet-head">
                    <span className="fm-sheet-ico">{icon}</span>
                    <h2>{title}</h2>
                    <button className="fm-x" onClick={onClose} aria-label="Đóng">
                        <CloseIcon />
                    </button>
                </div>
                <div className="fm-sheet-body">{children}</div>
            </div>
        </div>
    );
}

const CloseIcon = () => <PixelIcon art={UI_GLYPHS.close} />;

const Coins = ({ n }: { n: number }) => <span className="fm-num"><CoinIcon className="fm-ico-s" />{n.toLocaleString('vi-VN')}</span>;
const Hearts = ({ n }: { n: number }) => <span className="fm-num"><HeartIcon className="fm-ico-s" />{n}</span>;

// ---------------- Túi hạt giống (bật lên phía trên thanh công cụ) ----------------
export function SeedPicker({ seed, onPick, onClose }: { seed: CropId | null; onPick: (c: CropId) => void; onClose: () => void }) {
    const level = useFarm((s) => s.level);
    const coins = useFarm((s) => s.coins);
    const gifts = useFarm((s) => s.seeds);
    const windmill = useFarm((s) => !!s.decor.windmill);
    const season = seasonIndex();
    // cây của các mùa chưa tới: chỉ hiện cây của mùa kế tiếp (để bé biết sắp có gì), giấu bớt phần còn lại
    const list = CROP_ORDER.filter((id) => (seasonOfCrop(id) ?? 0) <= season + 1);
    return (
        <div className="fm-seeds interactive">
            <div className="fm-seeds-head">
                <b>{SEEDS.title}</b>
                <button className="fm-x small" onClick={onClose} aria-label="Đóng"><CloseIcon /></button>
            </div>
            <div className="fm-seeds-row">
                {list.map((id) => {
                    const c = CROPS[id];
                    const ss = seasonOfCrop(id);
                    const notYet = (ss ?? 0) > season;
                    const locked = !cropOpen(id, level, season);
                    const gift = gifts[id] ?? 0;
                    return (
                        <button key={id} className={`fm-seed ${seed === id ? 'on' : ''} ${locked ? 'locked' : ''} ${!locked && !gift && coins < c.seed ? 'poor' : ''}`} disabled={locked} onClick={() => onPick(id)}>
                            {gift > 0 && <span className="fm-badge fm-seed-gift" title={SEEDS.gift(gift)} aria-label={SEEDS.gift(gift)}>{gift}</span>}
                            <ItemIcon id={id} />
                            <b>{c.name}</b>
                            {locked ? <span className="fm-lock">{notYet ? formatDate(seasonStart(ss!)).slice(0, 5) : SEEDS.locked(c.level)}</span> : <>
                                <span className="fm-seed-meta"><ClockIcon className="fm-ico-s" />{fmtDuration(growMinutes(id, windmill))}</span>
                                <span className="fm-seed-meta"><Coins n={c.seed} /> → <Coins n={c.yield * c.price} /></span>
                            </>}
                            {c.harvests > 1 && !locked && <span className="fm-tag">{SEEDS.harvests(c.harvests)}</span>}
                            {ss !== undefined && !locked && c.harvests === 1 && <span className="fm-tag season">{SEASON_TEXT[SEASONS[ss].id].short}</span>}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

// ---------------- Nhà kho ----------------
export function BarnPanel({ onClose, onSell }: { onClose: () => void; onSell: (item: ItemId, n: number, e: Click) => void }) {
    const items = useFarm((s) => s.items);
    const orders = useFarm((s) => s.orders);
    const st = useFarm.getState();
    const deal = marketDeal(st);
    const wanted = new Set(orders.flatMap((o) => o.order?.items.map(([i]) => i) ?? []));
    const list = ITEM_ORDER.filter((i) => (items[i] ?? 0) > 0);
    const total = list.reduce((v, i) => v + (items[i] ?? 0) * sellPrice(st, i), 0);
    return (
        <Sheet title={BARN.title} icon={<ItemIcon id="corn" />} onClose={onClose}>
            <div className="fm-market"><ItemIcon id={deal} className="fm-ico-m" /><RichText text={MARKET_TEXT.hint(ITEMS[deal].name)} /></div>
            {list.length === 0 ? <div className="fm-empty"><Mascot mood="wink" /><RichText text={BARN.empty} /></div> : <>
                <div className="fm-grid">
                    {list.map((i) => (
                        <div className={`fm-card ${i === deal ? 'deal' : ''}`} key={i}>
                            {wanted.has(i) && <span className="fm-ribbon">{BARN.wanted}</span>}
                            {i === deal && <span className="fm-ribbon deal">{MARKET_TEXT.tag}</span>}
                            <ItemIcon id={i} />
                            <b className="fm-card-name">{ITEMS[i].name}</b>
                            <span className="fm-count">×{items[i]}</span>
                            <span className="fm-price"><Coins n={sellPrice(st, i)} /> <small>{BARN.each}</small></span>
                            <div className="fm-card-actions">
                                <button className="fm-btn small" onClick={(e) => onSell(i, 1, e)}>{BARN.sell}</button>
                                <button className="fm-btn small butter" onClick={(e) => onSell(i, items[i] ?? 0, e)}>{BARN.sellAll}</button>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="fm-sheet-foot">Tổng giá trị kho: <Coins n={total} /></div>
            </>}
        </Sheet>
    );
}

// ---------------- Đơn hàng ----------------
export function OrdersPanel({ now, onClose, onDeliver, onSkip, onNpcPoke }: { now: number; onClose: () => void; onDeliver: (slot: number, e: Click) => void; onSkip: (slot: number) => void; onNpcPoke?: (npc: NpcId) => string | null }) {
    const orders = useFarm((s) => s.orders);
    return (
        <Sheet title={ORDERS.title} icon={<NpcPortrait npc="bear" className="fm-sheet-npc" />} onClose={onClose} className="wide">
            <div className="fm-orders">
                {orders.map((slot, k) => slot.order
                    ? <OrderCard key={slot.order.id} order={slot.order} onDeliver={(e) => onDeliver(k, e)} onSkip={() => onSkip(k)} onPoke={onNpcPoke} />
                    : (
                        <div key={`w${k}`} className="fm-order waiting">
                            <Mascot mood="wink" />
                            <span>{ORDERS.waiting}</span>
                            <b>{fmtLeft((slot.wait ?? 0) - now)}</b>
                        </div>
                    ))}
            </div>
        </Sheet>
    );
}

function OrderCard({ order, onDeliver, onSkip, onPoke }: { order: Order; onDeliver: (e: Click) => void; onSkip: () => void; onPoke?: (npc: NpcId) => string | null }) {
    const items = useFarm((s) => s.items);
    const [rare, setRare] = useState<string | null>(null); // trứng màu: câu tám chuyện hiếm của Chị Vịt Bầu
    const [wiggle, setWiggle] = useState(0);
    const can = order.items.every(([i, n]) => (items[i] ?? 0) >= n);
    return (
        <div className={`fm-order ${can ? 'ready' : ''} npc-${order.npc}`}>
            {can && <ClaimDot />}
            <div className="fm-order-who">
                <button type="button" className="fm-npc-poke" aria-label={NPCS[order.npc].name} onClick={() => { setWiggle((w) => w + 1); const line = onPoke?.(order.npc); if (line) setRare(line); }}>
                    <span key={wiggle} className={wiggle ? 'wiggle' : ''}><NpcPortrait npc={order.npc} /></span>
                </button>
                <div>
                    <b>{NPCS[order.npc].name}</b>
                    <p className={rare ? 'fm-order-rare' : ''}><RichText text={rare ?? NPC_LINES[order.npc][order.line % NPC_LINES[order.npc].length]} /></p>
                </div>
            </div>
            <div className="fm-order-items">
                {order.items.map(([i, n]) => {
                    const have = items[i] ?? 0;
                    return (
                        <div key={i} className={`fm-need ${have >= n ? 'ok' : ''}`} title={ITEMS[i].name}>
                            <ItemIcon id={i} />
                            <span>{Math.min(have, n)}/{n}</span>
                        </div>
                    );
                })}
            </div>
            <div className="fm-order-reward">
                <span>{ORDERS.reward}</span><Coins n={order.coins} /><span className="fm-num"><XpIcon className="fm-ico-s" />{order.xp}</span>{order.hearts > 0 && <Hearts n={order.hearts} />}
            </div>
            <div className="fm-order-actions">
                <button className="fm-btn" disabled={!can} onClick={onDeliver}>{ORDERS.deliver}</button>
                <button className="fm-btn ghost small" onClick={onSkip}>{ORDERS.skip}</button>
            </div>
        </div>
    );
}

// ---------------- Cửa hàng ----------------
function DecorPreview({ id, className = 'fm-preview' }: { id: DecorId; className?: string }) {
    const art: Record<DecorId, [string, ReactNode]> = {
        scarecrow: ['0 0 90 130', <ScarecrowArt />],
        fence: ['0 0 120 80', <g>{[14, 46, 78, 106].map((x) => <g key={x}><rect x={x - 5} y="22" width="10" height="50" rx="4" fill="#fff6ea" stroke="#4a3322" strokeWidth="3" /><circle cx={x} cy="18" r="6" fill={x % 2 ? '#ff8fa8' : '#ffd23f'} stroke="#4a3322" strokeWidth="2" /></g>)}<rect x="6" y="34" width="108" height="8" rx="4" fill="#fff6ea" stroke="#4a3322" strokeWidth="3" /><rect x="6" y="54" width="108" height="8" rx="4" fill="#fff6ea" stroke="#4a3322" strokeWidth="3" /></g>],
        lanterns: ['-30 -30 120 70', <g><path d="M-26 -24Q30 10 86 -24" stroke="#4a3322" strokeWidth="2" fill="none" />{([[0, '#ff6b6b'], [30, '#ffd23f'], [60, '#ff8fa8']] as const).map(([x, c]) => <g key={x} transform={`translate(${x} ${x === 30 ? -2 : -12})`}><LanternArt color={c} /></g>)}</g>],
        swing: ['-40 -10 80 130', <g><path d="M-36 0h72" stroke="#a8693a" strokeWidth="8" strokeLinecap="round" /><SwingArt /></g>],
        doghouse: ['0 0 120 110', <DoghouseArt />],
        windmill: ['-10 -20 170 250', <g><WindmillArt /><g transform="translate(75 58) scale(0.9)"><WindmillBladesArt /></g></g>],
        bench: ['0 0 120 84', <BenchArt />],
        pond: ['0 0 260 140', <PondArt />],
        kabigon: ['0 0 210 160', <KabigonArt />],
        arch: ['0 0 200 200', <ArchArt />],
        xmas: ['0 0 120 170', <XmasArt />],
        mai: ['0 0 120 150', <MaiArt />],
        balloons: ['0 0 100 190', <BalloonsArt />],
        bike: ['0 0 160 110', <BikeArt />],
        hammock: ['0 0 200 130', <g><HammockArt /><HammockNetArt /></g>],
        telescope: ['0 0 120 150', <TelescopeArt />],
    };
    const [vb, el] = art[id];
    return <Pixelated><svg className={className} viewBox={vb} aria-hidden>{el}</svg></Pixelated>;
}

export type ShopTab = 'animals' | 'decor' | 'items' | 'vouchers';
export function ShopPanel({ tab, setTab, onClose, onBuyAnimal, onBuyDecor, onBuyFert, onBuyVoucher, onShowVoucher }: {
    tab: ShopTab; setTab: (t: ShopTab) => void; onClose: () => void;
    onBuyAnimal: (k: AnimalKind, e: Click) => void; onBuyDecor: (d: DecorId, e: Click) => void; onBuyFert: (n: number, e: Click) => void;
    onBuyVoucher: (id: VoucherId, e: Click) => void; onShowVoucher: (id: VoucherId) => void;
}) {
    const level = useFarm((s) => s.level);
    const coins = useFarm((s) => s.coins);
    const hearts = useFarm((s) => s.hearts);
    const animals = useFarm((s) => s.animals);
    const decor = useFarm((s) => s.decor);
    const fert = useFarm((s) => s.fertilizer);
    return (
        <Sheet title={SHOP.title} icon={<ItemIcon id="strawberry" />} onClose={onClose} className="wide">
            <div className="fm-tabs">
                {(['animals', 'decor', 'items', 'vouchers'] as const).map((t) => <button key={t} className={`fm-tab ${tab === t ? 'on' : ''} ${t === 'vouchers' ? 'love' : ''}`} onClick={() => setTab(t)}>{t === 'vouchers' ? VOUCHER_TEXT.tab : SHOP.tabs[t]}</button>)}
            </div>
            {tab === 'vouchers' && <VoucherGrid onBuy={onBuyVoucher} onShow={onShowVoucher} />}
            {tab === 'animals' && (
                <div className="fm-grid shop">
                    {ANIMAL_ORDER.map((k) => {
                        const a = ANIMALS[k];
                        const own = animals.filter((x) => x.kind === k).length;
                        const locked = level < a.level;
                        const v = ANIMAL_VIEW[k];
                        return (
                            <div key={k} className={`fm-card ${locked ? 'locked' : ''}`}>
                                <Pixelated><svg className="fm-preview" viewBox={`${v.x - 4} ${v.y - 4} ${v.w + 8} ${v.h + 8}`} aria-hidden><AnimalArt kind={k} /></svg></Pixelated>
                                <b className="fm-card-name">{a.name}</b>
                                <span className="fm-card-sub">{SHOP.eats} <ItemIcon id={a.feed.item} className="fm-ico-m" />×{a.feed.n} → {SHOP.gives} <ItemIcon id={a.product} className="fm-ico-m" /></span>
                                <span className="fm-card-sub"><span className="fm-keep"><ClockIcon className="fm-ico-s" />{fmtDuration(a.produceMin)}</span><span className="fm-keep">{SHOP.have} {own}/{a.max}</span></span>
                                {locked ? <span className="fm-lock">{SEEDS.locked(a.level)}</span>
                                    : <button className="fm-btn small" disabled={own >= a.max || coins < a.price} onClick={(e) => onBuyAnimal(k, e)}>
                                        {own >= a.max ? SHOP.full : <>{SHOP.buy} <Coins n={a.price} /></>}
                                    </button>}
                            </div>
                        );
                    })}
                </div>
            )}
            {tab === 'decor' && (
                <div className="fm-grid shop">
                    {DECOR_ORDER.filter((id) => (seasonOfDecor(id) ?? 0) <= seasonIndex() + 1).map((id) => {
                        const d = DECOR[id];
                        const owned = !!decor[id];
                        const ss = seasonOfDecor(id);
                        const notYet = (ss ?? 0) > seasonIndex();
                        const locked = !decorOpen(id, level);
                        const afford = d.hearts ? hearts >= d.hearts : coins >= (d.price ?? 0);
                        return (
                            <div key={id} className={`fm-card ${locked ? 'locked' : ''} ${owned ? 'owned' : ''}`}>
                                {ss !== undefined && <span className="fm-ribbon season">{SEASON_TEXT[SEASONS[ss].id].name}</span>}
                                <DecorPreview id={id} />
                                <b className="fm-card-name">{d.name}</b>
                                <span className="fm-card-sub">{d.desc}</span>
                                {owned ? <span className="fm-owned">✓ {SHOP.owned}</span>
                                    : locked ? <span className="fm-lock">{notYet ? SEASON_UI.opensOn(formatDate(seasonStart(ss!))) : SEEDS.locked(d.level)}</span>
                                        : <button className="fm-btn small" disabled={!afford} onClick={(e) => onBuyDecor(id, e)}>
                                            {SHOP.buy} {d.hearts ? <Hearts n={d.hearts} /> : <Coins n={d.price ?? 0} />}
                                        </button>}
                            </div>
                        );
                    })}
                </div>
            )}
            {tab === 'items' && (
                <div className="fm-grid shop">
                    <div className={`fm-card ${level < FERTILIZER.level ? 'locked' : ''}`}>
                        <ToolIcon id="fertilizer" className="fm-preview" />
                        <b className="fm-card-name">{SHOP.fertilizer.name}</b>
                        <span className="fm-card-sub">{SHOP.fertilizer.desc}</span>
                        <span className="fm-card-sub">{SHOP.have}: {fert}</span>
                        {level < FERTILIZER.level ? <span className="fm-lock">{SEEDS.locked(FERTILIZER.level)}</span> : (
                            <div className="fm-card-actions">
                                <button className="fm-btn small" disabled={coins < FERTILIZER.price} onClick={(e) => onBuyFert(1, e)}>×1 <Coins n={FERTILIZER.price} /></button>
                                <button className="fm-btn small butter" disabled={coins < FERTILIZER.price * 5} onClick={(e) => onBuyFert(5, e)}>×5 <Coins n={FERTILIZER.price * 5} /></button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Sheet>
    );
}

// ---------------- Hộp thư ----------------
export type MailTab = 'letters' | 'hearts' | 'bottles';
export function MailPanel({ onClose, onOpen, onHeart, onBottle }: {
    onClose: () => void; onOpen: (id: LetterId) => void; onHeart: (n: number) => void; onBottle: (n: number) => void;
}) {
    const letters = useFarm((s) => s.letters);
    const picked = useFarm((s) => Math.min(s.tree.picked, TREE_TEXT.hearts.length));
    const tree = useFarm((s) => s.tree);
    const bottles = useFarm((s) => s.fishing.bottles);
    const [tab, setTab] = useState<MailTab>('letters');
    const icon = <Pixelated><svg viewBox="0 0 24 24" className="fm-ico"><path d="M3 7h18v12H3z" fill="#fff8ec" stroke="#4a3322" strokeWidth="1.8" /><path d="M3 7l9 7 9-7" stroke="#4a3322" strokeWidth="1.8" fill="none" /><path d="M12 15c-2-1.4-3-2.4-3-3.4a1.5 1.5 0 0 1 3-.5 1.5 1.5 0 0 1 3 .5c0 1-1 2-3 3.4z" fill="#ff6b8b" /></svg></Pixelated>;
    return (
        <Sheet title={MAIL.title} icon={icon} onClose={onClose}>
            <div className="fm-tabs">
                {(['letters', 'hearts', 'bottles'] as const).map((t) => <button key={t} className={`fm-tab ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>{MAIL.tabs[t]}</button>)}
            </div>
            {tab === 'letters' && (
                <div className="fm-letters">
                    {LETTER_ORDER.map((id) => {
                        const l = letters[id];
                        if (!l) {
                            const hint = LETTER_HINTS[id];
                            return (
                                <div key={id} className="fm-letter locked">
                                    <span className="fm-seal">?</span>
                                    <span className="fm-letter-lock"><b>{MAIL.locked}</b><span>{hint ? MAIL.lockedHint(hint) : MAIL.lockedSoft}</span></span>
                                </div>
                            );
                        }
                        return (
                            <button key={id} className={`fm-letter ${l.read ? '' : 'new'}`} onClick={() => onOpen(id)}>
                                <span className="fm-seal"><HeartIcon className="fm-ico-s" /></span>
                                <span className="fm-letter-title"><RichText text={LETTERS[id].title} /></span>
                                <small>{new Date(l.at).toLocaleDateString('vi-VN')}</small>
                                {!l.read && <span className="fm-badge hot">{MAIL.unread}</span>}
                            </button>
                        );
                    })}
                </div>
            )}
            {tab === 'hearts' && (
                <div className="fm-letters">
                    {picked === 0 && <p className="fm-book-hint"><RichText text={MAIL.heartsEmpty} /></p>}
                    {Array.from({ length: picked }, (_, k) => (
                        <button key={k} className="fm-letter" onClick={() => onHeart(k + 1)}>
                            <span className="fm-seal"><HeartIcon className="fm-ico-s" /></span>
                            <span className="fm-letter-title"><RichText text={heartMessageOf(tree, k + 1).title} /></span>
                            <small>{TREE_TEXT.eyebrow(k + 1)}</small>
                        </button>
                    ))}
                    {picked > 0 && picked < TREE_TEXT.hearts.length && (
                        <div className="fm-letter locked"><span className="fm-seal">?</span><span className="fm-letter-lock"><span>{MAIL.heartsLocked(TREE_TEXT.hearts.length - picked)}</span></span></div>
                    )}
                </div>
            )}
            {tab === 'bottles' && (
                <div className="fm-letters">
                    {bottles === 0 && <p className="fm-book-hint"><RichText text={MAIL.bottlesEmpty} /></p>}
                    {Array.from({ length: bottles }, (_, k) => (
                        <button key={k} className="fm-letter" onClick={() => onBottle(k + 1)}>
                            <span className="fm-seal"><Icon name="envelope" className="fm-ico-s" /></span>
                            <span className="fm-letter-title">{MAIL.bottle(k + 1)}</span>
                        </button>
                    ))}
                </div>
            )}
        </Sheet>
    );
}

// ---------------- Lên cấp ----------------
export function LevelUpModal({ level, onClose }: { level: number; onClose: () => void }) {
    const u = unlocksAt(level);
    const box = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        if (box.current) gsap.fromTo(box.current, { scale: 0.5, opacity: 0, rotate: -6 }, { scale: 1, opacity: 1, rotate: 0, duration: 0.7, ease: 'elastic.out(1, 0.55)' });
    }, []);
    const chips: ReactNode[] = [
        ...u.crops.filter((c) => (seasonOfCrop(c) ?? 0) <= seasonIndex()).map((c) => <span key={c} className="fm-chip"><ItemIcon id={c} className="fm-ico-m" />{CROPS[c].name}</span>),
        ...u.animals.map((a) => <span key={a} className="fm-chip"><ItemIcon id={ANIMALS[a].product} className="fm-ico-m" />{ANIMALS[a].name}</span>),
        ...u.decor.filter((d) => seasonOfDecor(d) === undefined).map((d) => <span key={d} className="fm-chip"><DecorPreview id={d} className="fm-ico-m" />{DECOR[d].name}</span>),
        ...(u.plots ? [<span key="p" className="fm-chip"><ToolIcon id="hoe" className="fm-ico-m" />{LEVEL_UP.plots(u.plots)}</span>] : []),
        ...(u.fertilizer ? [<span key="f" className="fm-chip"><ToolIcon id="fertilizer" className="fm-ico-m" />{LEVEL_UP.fertilizer}</span>] : []),
    ];
    return (
        <div className="fm-sheet-wrap interactive levelup">
            <div ref={box} className="fm-levelup">
                <div className="fm-levelup-rays" />
                <Mascot mood="love" />
                <h2>{LEVEL_UP.title(level)}</h2>
                <p><RichText text={LEVEL_LINES[level] ?? LEVEL_LINE_DEFAULT} /></p>
                {chips.length > 0 && <><div className="fm-levelup-sub">{LEVEL_UP.unlocked}</div><div className="fm-chips">{chips}</div></>}
                <div className="fm-levelup-gift"><HeartIcon className="fm-ico-m" />{LEVEL_UP.hearts(LEVEL_HEARTS)}</div>
                <button className="fm-btn big" onClick={onClose}>{LEVEL_UP.button}</button>
            </div>
        </div>
    );
}

// ---------------- Sổ đỏ ----------------
export function Deed({ date, onDone }: { date: string; onDone: () => void }) {
    const [open, setOpen] = useState(false);
    const [stamped, setStamped] = useState(false);
    const book = useRef<HTMLDivElement>(null);
    const done = useRef<HTMLButtonElement>(null);
    useLayoutEffect(() => {
        if (book.current) gsap.fromTo(book.current, { y: 80, rotate: -8, opacity: 0, scale: 0.8 }, { y: 0, rotate: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.5)' });
    }, []);
    useEffect(() => {
        if (!open) return;
        const t = setTimeout(() => setStamped(true), 1300);
        return () => clearTimeout(t);
    }, [open]);
    useEffect(() => { if (stamped) done.current?.focus(); }, [stamped]); // bàn phím: đóng dấu xong thì tới ngay nút nhận sổ
    return (
        <div className="fm-sheet-wrap interactive deed-wrap">
            <div ref={book} className={`fm-deed ${open ? 'open' : ''}`} onClick={() => !open && setOpen(true)}>
                {!open ? (
                    <button type="button" className="fm-deed-cover" autoFocus onClick={(e) => { e.stopPropagation(); setOpen(true); }}>
                        <span className="fm-deed-emblem"><HeartIcon className="fm-ico-l" /></span>
                        <span className="fm-deed-title">{DEED.cover}</span>
                        <span className="fm-deed-sub"><RichText text={DEED.coverSub} /></span>
                        <span className="fm-deed-tap">{DEED.tap}</span>
                    </button>
                ) : (
                    <div className="fm-deed-page">
                        <div className="fm-deed-nation">{DEED.nation}</div>
                        <div className="fm-deed-motto">{DEED.motto}</div>
                        <div className="fm-deed-h">{DEED.title}</div>
                        <div className="fm-deed-hs">{DEED.subtitle}</div>
                        <dl>
                            {DEED.rows.map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val.replace('{date}', date)}</dd></div>)}
                        </dl>
                        <div className="fm-deed-sign">
                            {stamped && <div className="fm-deed-stamp">{DEED.stamp}<HeartIcon className="fm-ico-s" /></div>}
                            <span>{DEED.signer}</span>
                            <b>{DEED.signature}</b>
                        </div>
                        <button ref={done} className="fm-btn big" onClick={(e) => { e.stopPropagation(); onDone(); }} disabled={!stamped}>{DEED.button}</button>
                    </div>
                )}
            </div>
        </div>
    );
}

// ---------------- Chào mừng trở lại ----------------
// Một thẻ chào duy nhất mỗi lần ghé: quà ghé thăm (lần đầu trong ngày) + ruộng chín, thú có quà, anh tưới giùm.
// Thay cho bảng điểm danh riêng → bớt một lớp popup lúc mới vào.
export type Welcome = { ripe: number; animals: number; helper: number; gift?: StreakGift; visits?: number };
export function WelcomeCard({ ripe, animals, helper, gift, visits, onClose }: Welcome & { onClose: () => void }) {
    // tự ẩn sau 9 giây (12 giây nếu có quà) — giữ hàm đóng trong ref: game render lại mỗi giây, không được đặt lại hẹn giờ
    const close = useRef(onClose);
    close.current = onClose;
    const hasGift = !!gift;
    useEffect(() => {
        const t = setTimeout(() => close.current(), hasGift ? 12000 : 9000);
        return () => clearTimeout(t);
    }, [hasGift]);
    return (
        <div className="fm-welcome interactive" onClick={onClose}>
            <Mascot mood={gift ? 'love' : 'happy'} />
            <div>
                <b>{WELCOME.title}</b>
                {gift && visits !== undefined && <p><RichText text={CHECKIN.body(visits)} /></p>}
                {gift && <p className="fm-welcome-gift"><span>{WELCOME.gift}</span><GiftChips g={gift} /></p>}
                {ripe > 0 && <p><ItemIcon id="carrot" className="fm-ico-m" />{WELCOME.ripe(ripe)}</p>}
                {animals > 0 && <p><ItemIcon id="egg" className="fm-ico-m" />{WELCOME.animals(animals)}</p>}
                {helper > 0 && <p><RichText text={WELCOME.helper(helper)} /></p>}
                {gift && <button className="fm-btn small" onClick={(e) => { e.stopPropagation(); onClose(); }}>{WELCOME.take}</button>}
            </div>
        </div>
    );
}

// ---------------- Hướng dẫn (Gà Bông) ----------------
export function TutorialBubble({ step, raised, onSkip, onDone }: { step: number; raised?: boolean; onSkip: () => void; onDone: () => void }) {
    const last = step >= TUTORIAL.length - 1;
    const mood: MascotMood = last ? 'love' : step === 0 ? 'happy' : step >= 5 ? 'wow' : 'wink';
    return (
        <div className={`fm-tut interactive ${raised ? 'raised' : ''}`} key={step}>
            <Mascot mood={mood} />
            <div className="fm-tut-bubble">
                <span className="fm-tut-name">{MASCOT}</span>
                <RichText text={TUTORIAL[step]} />
                <div className="fm-tut-actions">
                    {last ? <button className="fm-btn small" onClick={onDone}>{TUTORIAL_DONE}</button> : <button className="fm-link" onClick={onSkip}>{TUTORIAL_SKIP}</button>}
                </div>
            </div>
        </div>
    );
}

// =====================================================================
// Sổ tay: nhiệm vụ hôm nay · sáu mùa · bộ sưu tập
// =====================================================================
export type BookTab = 'today' | 'seasons' | 'friends' | 'collection' | 'code' | 'visit';

const GiftChips = ({ g }: { g: StreakGift }) => (
    <>
        {g.coins ? <Coins n={g.coins} /> : null}
        {g.hearts ? <Hearts n={g.hearts} /> : null}
        {g.fertilizer ? <span className="fm-num"><ToolIcon id="fertilizer" className="fm-ico-s" />×{g.fertilizer}</span> : null}
    </>
);

// Số việc đang chờ nhận quà trong từng tab Sổ tay (chấm đỏ trên tab)
type BookCounts = { today: number; seasons: number; collection: number };
function bookCounts(s: ReturnType<typeof useFarm.getState>): BookCounts {
    let today = 0;
    if (s.daily) {
        today += s.daily.tasks.filter((t) => !t.claimed && t.done >= t.n).length;
        if (!s.daily.bonus && s.daily.tasks.length && s.daily.tasks.every((t) => t.claimed)) today++;
    }
    const k = seasonIndex();
    let seasons = 0;
    SEASONS.forEach((d, i) => { if (i <= k && !s.seasonClaimed.includes(i) && (s.stats.crops[d.crop] ?? 0) >= d.goal) seasons++; });
    const collection = ITEM_ORDER.filter((it) => medalReady(s, it)).length;
    return { today, seasons, collection };
}

// Tổng số việc chờ nhận quà trong Sổ tay (hiện trên nút)
export function useBookBadge() {
    return useFarm((s) => { const c = bookCounts(s); return c.today + c.seasons + c.collection; });
}

// Chấm đỏ "!" đánh dấu chỗ có quà để nhận
export const ClaimDot = () => <span className="fm-dot" aria-hidden>!</span>;

export function BookPanel({ tab, setTab, onClose, onClaimTask, onBonus, onClaimSeason, onClaimMedal, onRedeem, toast }: {
    tab: BookTab; setTab: (t: BookTab) => void; onClose: () => void;
    onClaimTask: (k: number, e: Click) => void; onBonus: (e: Click) => void; onClaimSeason: (k: number, e: Click) => void; onClaimMedal: (it: ItemId, e: Click) => void;
    onRedeem: (hash: string | null, at: HTMLElement) => Promise<boolean>; toast: (text: string) => void;
}) {
    const today = useFarm((s) => bookCounts(s).today);
    const seasons = useFarm((s) => bookCounts(s).seasons);
    const collection = useFarm((s) => bookCounts(s).collection);
    const dots: Partial<Record<BookTab, number>> = { today, seasons, collection };
    return (
        <Sheet title={BOOK.title} icon={<BookIcon />} onClose={onClose} className="wide">
            <div className="fm-tabs">
                {(['today', 'seasons', 'friends', 'collection', 'code', 'visit'] as const).map((t) => <button key={t} className={`fm-tab ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>{t === 'visit' ? FARM_VISIT.tab : t === 'friends' ? FRIEND_TEXT.tab : BOOK.tabs[t]}{dots[t] ? <ClaimDot /> : null}</button>)}
            </div>
            {tab === 'today' && <TodayTab onClaimTask={onClaimTask} onBonus={onBonus} />}
            {tab === 'seasons' && <SeasonsTab onClaim={onClaimSeason} />}
            {tab === 'friends' && <FriendsTab />}
            {tab === 'collection' && <CollectionTab onClaim={onClaimMedal} />}
            {tab === 'code' && <CodeTab onRedeem={onRedeem} toast={toast} />}
            {tab === 'visit' && <ShareVisitTab />}
        </Sheet>
    );
}

function ShareVisitTab() {
    const social = useContext(FarmSocialContext);
    if (social) return <><OnlineVisitTab social={social} />{social.failed && <FileVisitTab />}</>;
    return <FileVisitTab />;
}

function FileVisitTab() {
    const [note, setNote] = useState('');
    const download = () => {
        const visit = createFarmVisit(useFarm.getState(), note);
        const url = URL.createObjectURL(new Blob([JSON.stringify(visit)], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'kabigon-ghe-tham.json';
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return (
        <section className="fm-visit-share">
            <h3>{FARM_VISIT.shareTitle}</h3>
            <p className="fm-book-hint">{FARM_VISIT.shareHint}</p>
            <label htmlFor="fm-visit-note">{FARM_VISIT.note}</label>
            <textarea id="fm-visit-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={FARM_VISIT_NOTE_LIMIT} rows={3} />
            <button type="button" className="fm-btn pink" onClick={download}>{FARM_VISIT.download}</button>
        </section>
    );
}

export function BookIcon({ className = 'fm-ico' }: { className?: string }) {
    return (
        <Pixelated><svg viewBox="0 0 48 48" className={className} aria-hidden>
            <path d="M8 10q8-3 16 2v28q-8-5-16-2z" fill="#fffaf0" stroke="#4a3322" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M40 10q-8-3-16 2v28q8-5 16-2z" fill="#fff3dc" stroke="#4a3322" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M12 18q5-1 8 1M12 24q5-1 8 1M28 19q5-2 8-1" stroke="#c9b49a" strokeWidth="2" strokeLinecap="round" />
            <path d="M31 30c-2.6-1.8-4-3.2-4-4.6a2 2 0 0 1 4-.6 2 2 0 0 1 4 .6c0 1.4-1.4 2.8-4 4.6z" fill="#ff6b8b" />
            <path d="M34 6v12l-3-2-3 2V8" fill="#7cc24f" stroke="#4a3322" strokeWidth="2" strokeLinejoin="round" />
        </svg></Pixelated>
    );
}

function TodayTab({ onClaimTask, onBonus }: { onClaimTask: (k: number, e: Click) => void; onBonus: (e: Click) => void }) {
    const daily = useFarm((s) => s.daily);
    const level = useFarm((s) => s.level);
    const login = useFarm((s) => s.login);
    const reward = taskReward(level);
    const crop = CROPS[SEASONS[seasonIndex()].crop].name;
    const tasks = daily?.tasks ?? [];
    const allClaimed = tasks.length > 0 && tasks.every((t) => t.claimed);
    const cycle = (Math.max(1, login.days) - 1) % STREAK_GIFTS.length;
    return (
        <div className="fm-book">
            <div className="fm-book-sec">
                <h3>{BOOK.tasksTitle}</h3>
                <p className="fm-book-hint">{BOOK.tasksHint}</p>
                <div className="fm-tasks">
                    {tasks.map((t, k) => {
                        const done = t.done >= t.n;
                        return (
                            <div key={k} className={`fm-task ${done ? 'done' : ''} ${t.claimed ? 'claimed' : ''}`}>
                                {done && !t.claimed && <ClaimDot />}
                                <span className="fm-task-name">{TASK_TEXT[t.kind](t.n, crop)}</span>
                                <div className="fm-task-bar"><i style={{ width: `${(t.done / t.n) * 100}%` }} /><span>{t.done}/{t.n}</span></div>
                                <span className="fm-task-reward"><Coins n={reward.coins} /><span className="fm-num"><XpIcon className="fm-ico-s" />{reward.xp}</span></span>
                                {t.claimed ? <span className="fm-owned">✓ {BOOK.claimed}</span>
                                    : <button className="fm-btn small" disabled={!done} onClick={(e) => onClaimTask(k, e)}>{BOOK.claim}</button>}
                            </div>
                        );
                    })}
                </div>
                <div className={`fm-bonus ${allClaimed && !daily?.bonus ? 'ready' : ''}`}>
                    {allClaimed && !daily?.bonus && <ClaimDot />}
                    <span>{BOOK.bonus}</span>
                    <span className="fm-task-reward"><Hearts n={DAILY_BONUS.hearts} /><span className="fm-num"><ToolIcon id="fertilizer" className="fm-ico-s" />×{DAILY_BONUS.fertilizer}</span></span>
                    {daily?.bonus ? <span className="fm-owned">✓ {BOOK.claimed}</span>
                        : <button className="fm-btn small butter" disabled={!allClaimed} onClick={onBonus}>{BOOK.bonusClaim}</button>}
                </div>
            </div>
            <div className="fm-book-sec">
                <h3>{BOOK.streakTitle}</h3>
                <p className="fm-book-hint">{BOOK.streakHint} · {BOOK.visits(login.days)}</p>
                <StreakStrip at={cycle} />
            </div>
        </div>
    );
}

// Nhập mã quà: băm mã (giftCode.ts) rồi giao cho FarmGame đổi quà + hiệu ứng
function CodeTab({ onRedeem, toast }: { onRedeem: (hash: string | null, at: HTMLElement) => Promise<boolean>; toast: (text: string) => void }) {
    const giver = useContext(AccountRole) === 'giver';
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const btn = useRef<HTMLButtonElement>(null);
    const used = useFarm((s) => Object.keys(s.codes).length);
    const submit = async (e: FormEvent) => {
        e.preventDefault();
        if (busy || !code.trim()) return;
        setBusy(true);
        try {
            const hash = await hashCode(code);
            if (btn.current && await onRedeem(hash, btn.current)) setCode('');
        } finally { setBusy(false); }
    };
    return (
        <div className="fm-book">
            <div className="fm-book-sec">
                <h3>{GIFT_CODE.title}</h3>
                <p className="fm-book-hint">{GIFT_CODE.hint}</p>
                <form className="fm-code" onSubmit={submit}>
                    <input
                        className="fm-code-input" value={code} onChange={(e) => setCode(e.target.value)} placeholder={GIFT_CODE.placeholder}
                        aria-label={GIFT_CODE.title} maxLength={40} autoComplete="off" autoCapitalize="characters" spellCheck={false}
                    />
                    <button ref={btn} type="submit" className="fm-btn pink" disabled={busy || !code.trim()}>{busy ? GIFT_CODE.checking : GIFT_CODE.redeem}</button>
                </form>
                {used > 0 && <p className="fm-book-hint">{GIFT_CODE.redeemed(used)}</p>}
            </div>
            {giver && <GiftCodeMaker toast={toast} />}
        </div>
    );
}

function StreakStrip({ at, fresh }: { at: number; fresh?: boolean }) {
    return (
        <div className="fm-streak">
            {STREAK_GIFTS.map((g, i) => (
                <div key={i} className={`fm-streak-day ${i < at || (i === at && !fresh) ? 'got' : ''} ${i === at ? 'today' : ''} ${i === STREAK_GIFTS.length - 1 ? 'big' : ''}`}>
                    <small>{i === at ? CHECKIN.today : BOOK.day(i + 1)}</small>
                    <div className="fm-streak-gift"><GiftChips g={g} /></div>
                </div>
            ))}
        </div>
    );
}

function SeasonsTab({ onClaim }: { onClaim: (k: number, e: Click) => void }) {
    const crops = useFarm((s) => s.stats.crops);
    const claimed = useFarm((s) => s.seasonClaimed);
    const prog = seasonProgress();
    const done = yearDone();
    return (
        <div className="fm-book">
            <p className="fm-book-hint center">
                <b>{SEASON_UI.farmDay(farmDay())}</b> · {done ? <RichText text={SEASON_UI.yearDone} /> : prog.k === SEASON_COUNT - 1 ? SEASON_UI.yearIn(prog.left) : SEASON_UI.nextIn(prog.left)}
            </p>
            <div className="fm-seasons">
                {SEASONS.map((d, k) => {
                    const open = k <= prog.k;
                    const t = SEASON_TEXT[d.id];
                    const have = crops[d.crop] ?? 0;
                    const got = claimed.includes(k);
                    return (
                        <div key={d.id} className={`fm-season s-${d.id} ${open ? '' : 'locked'} ${k === prog.k ? 'now' : ''}`}>
                            {open && !got && have >= d.goal && <ClaimDot />}
                            <div className="fm-season-head">
                                <span className="fm-season-n">{k + 1}</span>
                                <b>{open ? t.name : '???'}</b>
                                <small>{k === prog.k && !done ? SEASON_UI.dayOf(prog.day, prog.length) : formatDate(seasonStart(k))}</small>
                            </div>
                            {open ? <>
                                <div className="fm-season-unlocks">
                                    <span className="fm-chip"><ItemIcon id={d.crop} className="fm-ico-m" />{CROPS[d.crop].name}</span>
                                    <span className="fm-chip"><DecorPreview id={d.decor} className="fm-ico-m" />{DECOR[d.decor].name}</span>
                                </div>
                                <div className="fm-task-bar"><i style={{ width: `${Math.min(1, have / d.goal) * 100}%` }} /><span>{SEASON_UI.goal(CROPS[d.crop].name, d.goal)} · {Math.min(have, d.goal)}/{d.goal}</span></div>
                                <div className="fm-season-foot">
                                    <span className="fm-task-reward"><Coins n={d.reward.coins} /><Hearts n={d.reward.hearts} /></span>
                                    {got ? <span className="fm-owned">✓ {SEASON_UI.claimed}</span>
                                        : <button className="fm-btn small" disabled={have < d.goal} onClick={(e) => onClaim(k, e)}>{SEASON_UI.claim}</button>}
                                </div>
                            </> : <span className="fm-lock">{SEASON_UI.opensOn(formatDate(seasonStart(k)))}</span>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function CollectionTab({ onClaim }: { onClaim: (it: ItemId, e: Click) => void }) {
    const stats = useFarm((s) => s.stats);
    const medals = useFarm((s) => s.medals);
    const season = seasonIndex();
    const list = ITEM_ORDER.filter((it) => (it in CROPS ? (seasonOfCrop(it as CropId) ?? 0) <= season : true));
    return (
        <div className="fm-book">
            <p className="fm-book-hint center">{BOOK.collectionHint}</p>
            <div className="fm-grid fm-collection">
                {list.map((it) => {
                    const have = (stats.crops as Record<string, number>)[it] ?? (stats.products as Record<string, number>)[it] ?? 0;
                    const tier = medals[it] ?? 0;
                    const next = MEDALS[tier];
                    const ready = medalReady({ stats, medals }, it);
                    return (
                        <div key={it} className={`fm-card ${have ? '' : 'unseen'} ${ready ? 'ready' : ''}`}>
                            {ready && <ClaimDot />}
                            <ItemIcon id={it} />
                            <b className="fm-card-name">{ITEMS[it].name}</b>
                            <span className="fm-medals">{MEDALS.map((m, i) => <i key={i} className={i < tier ? 'on' : ''} title={BOOK.medal(m.n)} />)}</span>
                            <span className="fm-card-sub">{have ? `×${have.toLocaleString('vi-VN')}` : it in CROPS ? BOOK.notYet : BOOK.notYetItem}</span>
                            {next ? (
                                ready ? <button className="fm-btn small" onClick={(e) => onClaim(it, e)}>{BOOK.claim} <Hearts n={next.hearts} /></button>
                                    : <span className="fm-card-sub">{BOOK.medal(next.n)}</span>
                            ) : <span className="fm-owned">✓</span>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ---------------- Mùa mới (lần đầu vào game của mỗi mùa) ----------------
export function SeasonModal({ k, onClose }: { k: number; onClose: () => void }) {
    const d = SEASONS[k];
    const t = SEASON_TEXT[d.id];
    const box = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        if (box.current) gsap.fromTo(box.current, { scale: 0.5, opacity: 0, rotate: 6 }, { scale: 1, opacity: 1, rotate: 0, duration: 0.8, ease: 'elastic.out(1, 0.6)' });
    }, []);
    return (
        <div className="fm-sheet-wrap interactive levelup">
            <div ref={box} className={`fm-levelup fm-season-card s-${d.id}`}>
                <div className="fm-levelup-rays" />
                <span className="fm-season-eyebrow">{SEASON_UI.eyebrow(k + 1)} · {formatDate(seasonStart(k))}</span>
                <h2>{t.name}</h2>
                <p><RichText text={t.intro} /></p>
                <div className="fm-levelup-sub">{SEASON_UI.unlocks}</div>
                <div className="fm-chips">
                    <span className="fm-chip"><ItemIcon id={d.crop} className="fm-ico-m" />{CROPS[d.crop].name}</span>
                    <span className="fm-chip"><DecorPreview id={d.decor} className="fm-ico-m" />{DECOR[d.decor].name}</span>
                    <span className="fm-chip"><HeartIcon className="fm-ico-m" />{SEASON_UI.hearts}</span>
                </div>
                <button className="fm-btn big" onClick={onClose}>{SEASON_UI.button}</button>
            </div>
        </div>
    );
}
