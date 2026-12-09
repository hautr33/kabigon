import { Howler } from 'howler';
import { Suspense, lazy, useCallback, useContext, useEffect, useRef, useState, type MouseEvent } from 'react';
import { AccountRole } from '../../cloud/accountRole';
import { isDenied, onlineGiftCodes, redeemGiftCode, type RedeemedGift } from '../../cloud/giftCodes';
import { QA_ENABLED } from '../../core/qa';
import { playClick } from '../../core/audio';
import { reducedMotion } from '../../core/motion';
import { PixelArtMode } from '../../ui/Pixelated';
import { formatDate, levelDate } from '../../core/dates';
import { usePixiScene, useMetrics } from '../../core/pixi/PixiHost';
import { FARM_SONGS, NIGHT_SONG, musicBox, sfx } from '../../core/sfx';
import { useProgress } from '../../store/progress';
import { Dialog, type DialogContent } from '../../ui/Dialog';
import { HomeButton } from '../../ui/HomeButton';
import { Icon } from '../../ui/Icon';
import { FARM_LEVEL_ID } from './progress';
import { RichText } from '../../ui/RichText';
import { ToolIcon } from './art/common';
import { FARM_DEV, NIGHT_LIGHT_THRESHOLD, dayKey, fmtLeft, hourOfDay, lighting, sunPath } from './clock';
import { ANIMALS, CROPS, DECOR, GIFT_CODES, ITEMS, NPCS, SECRETS, TREE, type AnimalKind, type NightBugId, type NpcId, type SecretId, type CropId, type DecorId, type ItemId, type ToolId, type VoucherId } from './data';
import {
    BUTTERFLY, NIGHT_BUG_NAME, CORGI_LINES, CORGI_TEXT, DECOR_LINES, EXPAND, GIFT_CODE, HOUSE_LINE, INTRO, INTRO_AFTER, KABIGON_LINES, ELSEWHERE, LETTERS, LOADING, MAIL, MASCOT_TIPS, OBJECTS, PLOT_TEXT, PROBLEM, SAY,
    SECRET_TEXT, SHOP, STAGE_NAME, TOOLS, TREE_TEXT, BOTTLE_LINES, FISH_TEXT, FRIEND_LINES, FRIEND_TEXT, MARKET_TEXT, TODAY, VOUCHERS, VOUCHER_TEXT, WEATHER_TEXT,
} from './dialogue';
import { SEASONS, seasonIndex, tetDay } from './seasons';
import { FOCUS } from './layout';
import { FishingModal, StarSky, TodayPanel, VoucherModal, type TodayItem } from './ui/Extras';
import { useFarmTab } from './tabGuard';
import { Mascot } from './art/creatures';
import { FpsMeter, SHOW_FPS } from './ui/FpsMeter';
import { BookIcon } from './ui/Panels';
import { CoinIcon, HeartIcon, ItemIcon } from './art/common';
import { FarmScene, type SceneUi, type Target } from './FarmScene';
import { OBJ, type ObjKind } from './layout';
import { animalStatus, castsLeft, gameNow, heartMessageOf, marketDeal, nextLockedPlot, stageOf, treeCap, useFarm, weatherToday, type FarmState, type LetterId, type Plot, type Result } from './store';
import { loadPixelArt } from './pixel/assets';
import { MenuButtons, TOOL_ORDER, Toolbar, TopBar, type MenuId } from './ui/Hud';
import {
    BarnPanel, BookPanel, Deed, LevelUpModal, MailPanel, OrdersPanel, SeasonModal, SeedPicker, ShopPanel, TutorialBubble, WelcomeCard,
    useBookBadge, type BookTab, type ShopTab, type Welcome,
} from './ui/Panels';
import { confetti, floatText, flyTo, icoCoin, icoHeart, icoItem, icoTool, icoXp, setFxLayer, toolPop } from './ui/fx';
import './farm.css';
import './farm-pixel.css';
import { installPixelUi } from './pixel/pixelUi';

// Menu cheat: chỉ dev / build QA (bản phát cho bé không có nút, không tải file này)
// (viết thẳng import.meta.env tại đây để Vite thay hằng số lúc build → Rollup bỏ hẳn chunk cheat khỏi bản production)
// Dev / build QA: luôn có. Bản phát: chỉ tài khoản giver (AccountRole). Nạp lười nên không tải cho bé.
const CheatMenu = lazy(() => import('./qa/CheatMenu'));

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
// Người chơi muốn giảm chuyển động (cài đặt hệ thống) → cảnh nở hoa rút gọn, không lia camera
const calmMotion = reducedMotion;
const isNight = () => lighting().day < NIGHT_LIGHT_THRESHOLD;
type Click = MouseEvent<HTMLButtonElement>;
type Hover = { plot?: number; target?: Target; x: number; y: number };

// Đích chỉ mũi tên của từng bước hướng dẫn
function tutorialTarget(step: number, s: FarmState): SceneUi['tutorial'] {
    const find = (f: (i: number) => boolean) => { for (let i = 0; i < s.plots.length; i++) if (f(i)) return i; return undefined; };
    switch (step) {
        case 0: return { plot: find((i) => s.plots[i].s === 'planted' && s.now() >= (s.plots[i].ready ?? Infinity)) ?? 1 };
        case 1: return { plot: find((i) => s.plots[i].s === 'withered' || s.plots[i].s === 'wild') };
        case 2: return { plot: find((i) => s.plots[i].s === 'tilled') };
        case 3: return { plot: find((i) => s.plots[i].s === 'planted' && !!s.plots[i].dry) };
        case 4: return { obj: 'board' };
        case 5: case 6: return { obj: 'tree' };
        default: return null;
    }
}
const TUT_TOOL: Partial<Record<number, ToolId>> = { 0: 'hand', 1: 'hoe', 2: 'seed', 3: 'water' };

// Công cụ hợp với ô đất lúc này — bé cầm nhầm công cụ thì nút công cụ đúng nhấp nháy nhắc
function toolFor(p: Plot, now: number): ToolId | null {
    if (p.s === 'wild' || p.s === 'withered') return 'hoe';
    if (p.s === 'tilled') return 'seed';
    if (p.s !== 'planted') return null;
    if (now >= (p.ready ?? Infinity)) return 'hand';
    if ((p.weeds ?? 0) + (p.bugs ?? 0) > 0) return 'glove';
    if (p.dry) return 'water';
    return null;
}

export function FarmGame({ number, onExit }: { number: number; onExit: () => void }) {
    const m = useMetrics();
    const date = formatDate(levelDate(number));
    const markCompleted = useProgress((s) => s.markCompleted);
    const [ready, setReady] = useState(false);
    const sceneRef = useRef<FarmScene | null>(null);
    const [tool, setTool] = useState<ToolId>('pointer');
    const [seed, setSeed] = useState<CropId | null>(null);
    const [seedOpen, setSeedOpen] = useState(false);
    // dev: ?farmpanel=orders|barn|shop|mail|book mở sẵn một bảng (chụp màn hình, chỉnh giao diện)
    const [panel, setPanel] = useState<MenuId | null>(() => (import.meta.env.DEV ? (new URLSearchParams(location.search).get('farmpanel') as MenuId | null) : null));
    const [shopTab, setShopTab] = useState<ShopTab>('animals');
    const [fishing, setFishing] = useState(() => import.meta.env.DEV && new URLSearchParams(location.search).get('farmpanel') === 'fish');
    const [voucher, setVoucher] = useState<VoucherId | null>(null);
    const [todayOpen, setTodayOpen] = useState(() => window.innerWidth > 720 && window.innerHeight > 520);
    const bottle = useRef<number | null>(null);
    const [bookTab, setBookTab] = useState<BookTab>(() => (import.meta.env.DEV && (new URLSearchParams(location.search).get('farmbook') as BookTab | null)) || 'today');
    const [popup, setPopup] = useState<null | { kind: 'season'; k: number }>(null);
    const [night, setNight] = useState(isNight);
    const bloomPlaying = useRef(false);
    const bookBadge = useBookBadge();
    const [dialog, setDialog] = useState<{ open: boolean; content: DialogContent }>({ open: false, content: {} });
    const [deed, setDeed] = useState<null | 'intro' | 'view'>(null);
    const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
    const [welcome, setWelcome] = useState<Welcome | null>(null);
    const [hover, setHover] = useState<Hover | null>(null);
    const [tapInfo, setTapInfo] = useState<Hover | null>(null);
    const [now, setNow] = useState(() => gameNow());
    const [hintTool, setHintTool] = useState<ToolId | null>(null);
    const hintTimer = useRef(0);
    const dragWarned = useRef(false); // kéo qua nhiều ô mà hết xu / hết phân: chỉ nhắc một lần
    const away = useRef(gameNow() - useFarm.getState().lastSeen);
    const fxLayer = useRef<HTMLDivElement>(null);
    const cursor = useRef<HTMLDivElement>(null);

    const introSeen = useFarm((s) => s.introSeen);
    const tutorialRaw = useFarm((s) => s.tutorial);
    const tutorial = introSeen ? tutorialRaw : -1;
    const fert = useFarm((s) => s.fertilizer);
    const music = useFarm((s) => s.music);
    const levelUps = useFarm((s) => s.levelUps);
    const inbox = useFarm((s) => s.inbox);
    const orders = useFarm((s) => s.orders);
    const items = useFarm((s) => s.items);
    const letters = useFarm((s) => s.letters);
    const picked = useFarm((s) => s.tree.picked);
    const daily = useFarm((s) => s.daily);
    const ordersReady = orders.filter((o) => o.order && o.order.items.every(([i, n]) => (items[i] ?? 0) >= n)).length;
    const unread = Object.values(letters).filter((l) => l && !l.read).length;

    // ---------------- Thông báo nhỏ ----------------
    const toastId = useRef(0);
    const toast = useCallback((text: string) => {
        const id = ++toastId.current;
        setToasts((t) => [...t.slice(-2), { id, text }]);
        setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
    }, []);

    const closeDialog = () => setDialog((d) => ({ ...d, open: false }));

    // ---------------- Tải hình ----------------
    const [loadFail, setLoadFail] = useState(false);
    const [loadTry, setLoadTry] = useState(0);
    useEffect(() => {
        let alive = true;
        installPixelUi();
        setLoadFail(false);
        loadPixelArt().then(() => { if (alive) setReady(true); }, () => { if (alive) setLoadFail(true); });
        return () => { alive = false; };
    }, [loadTry]);
    useEffect(() => { setFxLayer(fxLayer.current); return () => setFxLayer(null); }, []);

    // ---------------- Đồng bộ cảnh Pixi ----------------
    const L = useRef({ hoverPlot: null as number | null, tool: 'pointer' as ToolId });
    const syncScene = useCallback(() => {
        const sc = sceneRef.current;
        if (!sc) return;
        const s = useFarm.getState();
        const step = s.introSeen ? s.tutorial : -1;
        sc.sync(s, s.now(), {
            tutorial: tutorialTarget(step, s),
            ordersReady: s.orders.some((o) => o.order && o.order.items.every(([i, n]) => (s.items[i] ?? 0) >= n)),
            unread: Object.values(s.letters).some((l) => l && !l.read),
            canWaterTree: FARM_DEV || s.tree.lastDay !== dayKey(),
            hoverPlot: L.current.hoverPlot,
            waterMode: L.current.tool === 'water',
        });
    }, []);
    useEffect(() => useFarm.subscribe(syncScene), [syncScene]);
    useEffect(() => {
        L.current.tool = tool;
        syncScene();
        // về Chuột: tắt ngay hình công cụ theo chuột, hiện lại con trỏ thường (không đợi rê chuột)
        if (tool === 'pointer') { if (cursor.current) cursor.current.style.display = 'none'; document.body.classList.remove('fm-hide-cursor'); }
    }, [tool, syncScene]);

    // tab khác đang chăm nông trại → tab này dừng đồng hồ, không ghi gì vào bản lưu
    const { elsewhere, claim, fakeElsewhere } = useFarmTab();

    // đồng hồ: mỗi giây chạy logic (sự cố, đơn mới) + cập nhật cảnh; mỗi 30 giây đổi ánh sáng
    useEffect(() => {
        if (elsewhere) return;
        let last = performance.now();
        const id = window.setInterval(() => {
            const t = performance.now();
            useFarm.getState().tick(t - last);
            last = t;
            setNow(gameNow());
            syncScene();
        }, 1000);
        const light = () => { const { day, dusk } = lighting(); sceneRef.current?.setLighting(day, dusk, sunPath()); setNight(isNight()); };
        const id2 = window.setInterval(light, 30_000);
        return () => { clearInterval(id); clearInterval(id2); };
    }, [syncScene, elsewhere]);

    // ---------------- Thao tác (gọi từ cảnh qua ref để luôn dùng state mới nhất) ----------------
    const H = useRef({
        plot: (_i: number, _x: number, _y: number, _first: boolean) => {},
        tap: (_t: Target, _x: number, _y: number) => {},
        hover: (_h: Hover | null) => {},
        butterfly: (_x: number, _y: number, _gold: boolean) => {},
        nightBug: (_x: number, _y: number, _kind: NightBugId) => {},
        secret: (_id: SecretId) => {},
        corgiPet: () => {},
        cancelTool: () => {},
    });

    usePixiScene((app, root) => {
        if (!ready) return;
        const sc = new FarmScene(m, {
            plotDown: (i, x, y) => H.current.plot(i, x, y, true),
            plotDrag: (i, x, y) => H.current.plot(i, x, y, false),
            tap: (t, x, y) => H.current.tap(t, x, y),
            hover: (h) => H.current.hover(h ? { ...h, x: h.sx, y: h.sy } : null),
            butterfly: (x, y, gold) => H.current.butterfly(x, y, gold),
            nightBug: (x, y, kind) => H.current.nightBug(x, y, kind),
            secret: (id) => H.current.secret(id),
            corgiPet: () => H.current.corgiPet(),
        }, app.renderer);
        root.addChild(sc.view);
        sceneRef.current = sc;
        if (import.meta.env.DEV) (window as unknown as { __farmScene: FarmScene }).__farmScene = sc; // để thử nghiệm trong DevTools
        const { day, dusk } = lighting();
        sc.setLighting(day, dusk, sunPath());
        sc.setWeather(SEASONS[seasonIndex()].weather);
        sc.setDayWeather(weatherToday());
        syncScene();
        const tick = (t: { deltaMS: number }) => sc.update(Math.min(t.deltaMS, 50));
        app.ticker.add(tick);
        // chuột phải trên cảnh: huỷ chọn dụng cụ / hạt → về Tay (không hiện menu chuột phải của trình duyệt)
        const onContext = (e: Event) => { e.preventDefault(); H.current.cancelTool(); };
        app.canvas.addEventListener('contextmenu', onContext);
        // Pixi tự gán style.cursor cho canvas → dùng con trỏ pixel của UI nông trại (biến --ui-* ở pixelUi.ts)
        const cs = app.renderer.events.cursorStyles;
        cs.default = 'var(--ui-cursor) 4 2, auto';
        cs.pointer = 'var(--ui-cursor-point) 8 2, pointer';
        return () => {
            app.canvas.removeEventListener('contextmenu', onContext);
            app.ticker.remove(tick);
            sc.destroy();
            sceneRef.current = null;
        };
    }, [ready]);
    useEffect(() => { sceneRef.current?.resize(m); }, [m]);

    const setTutorial = (step: number) => useFarm.getState().setTutorial(step);
    const advance = (from: number) => { if (useFarm.getState().introSeen && useFarm.getState().tutorial === from) setTutorial(from + 1); };

    const failText = (r: Extract<Result, { ok: false }>, t: ToolId | null): string | null => {
        switch (r.why) {
            case 'coins': return SAY.coins;
            case 'hearts': return SAY.hearts;
            case 'level': return SAY.level;
            case 'busy': return t === 'hoe' || t === 'seed' ? SAY.busy : null;
            case 'untilled': return SAY.untilled;
            case 'wet': return SAY.wet;
            case 'notRipe': return SAY.notRipe(fmtLeft(r.left ?? 0));
            case 'ripe': return SAY.ripe;
            case 'noFert': return SAY.noFert;
            case 'feed': return r.need ? SAY.feed(r.need[1], ITEMS[r.need[0]].name) : null;
            case 'notReady': return SAY.notReady(fmtLeft(r.left ?? 0));
            case 'max': return SAY.max;
            case 'owned': return SAY.owned;
            case 'today': return SAY.today;
            case 'treeReady': return SAY.treeReady;
            case 'items': return r.need ? SAY.items(r.need[1] - (useFarm.getState().items[r.need[0]] ?? 0), ITEMS[r.need[0]].name) : null;
            case 'locked': return SAY.locked;
            case 'season': return SAY.season;
            case 'noPond': return SAY.noPond;
            case 'noCasts': return SAY.noCasts;
            case 'nothing': return t === 'water' ? SAY.nothingToWater : t === 'glove' ? SAY.nothingToClean : null;
            default: return null;
        }
    };
    const fail = (r: Result, t: ToolId | null = null) => {
        if (r.ok) return;
        const msg = failText(r, t);
        if (msg) { toast(msg); sfx.nope(); }
    };

    const suggestTool = (want: ToolId | null) => {
        if (!want || want === tool) return;
        clearTimeout(hintTimer.current);
        setHintTool(want);
        hintTimer.current = window.setTimeout(() => setHintTool(null), 2800);
    };
    useEffect(() => () => clearTimeout(hintTimer.current), []);

    const menuBtn = (id: MenuId) => document.getElementById(`fm-menu-${id}`);
    const xpFloat = (x: number, y: number, xp?: number, delay = 0.15) => { if (xp) floatText(x + 26, y + 10, `+${xp} ${icoXp()}`, 'xp', delay); };

    // ---------------- Ô đất ----------------
    H.current.plot = (i, x, y, first) => {
        const st = useFarm.getState();
        const sc = sceneRef.current;
        const p = st.plots[i];
        if (p.s === 'locked') { if (first) askExpand(i); return; }
        const pos = sc?.plotScreen(i, -12) ?? { x, y };
        const touch = !document.body.classList.contains('fm-hide-cursor');
        if (first) dragWarned.current = false;
        let r: Result | null = null;
        let kind = '';
        switch (tool) {
            case 'pointer': // chuột: chỉ xem ô đất, không dùng công cụ
                if (first) {
                    setTapInfo({ plot: i, x: pos.x, y: pos.y });
                    setTimeout(() => setTapInfo((t) => (t?.plot === i ? null : t)), 2600);
                }
                return;
            case 'hand': {
                if (p.s === 'planted' && st.now() >= (p.ready ?? Infinity)) { r = st.harvest(i); kind = 'harvest'; }
                else if (p.s === 'planted' && (p.weeds ?? 0) + (p.bugs ?? 0) > 0) { r = st.clean(i); kind = 'clean'; }
                else if (first) {
                    setTapInfo({ plot: i, x: pos.x, y: pos.y });
                    setTimeout(() => setTapInfo((t) => (t?.plot === i ? null : t)), 2600);
                    suggestTool(toolFor(p, st.now()));
                    return;
                }
                else return;
                break;
            }
            case 'hoe': r = st.till(i); kind = 'till'; break;
            case 'seed':
                if (!seed) { if (first) { setSeedOpen(true); toast(SAY.pickSeed); } return; }
                r = st.plant(i, seed); kind = 'plant'; break;
            case 'water': r = st.water(i); kind = 'water'; break;
            case 'glove': r = st.clean(i); kind = 'clean'; break;
            case 'fertilizer': r = st.fertilize(i); kind = 'fert'; break;
        }
        if (!r) return;
        if (!r.ok) {
            const money = r.why === 'coins' || r.why === 'noFert';
            if (first || (money && !dragWarned.current)) {
                fail(r, tool);
                if (money) dragWarned.current = true;
                if (first) suggestTool(toolFor(p, st.now()));
            }
            return;
        }
        if (touch) toolPop(pos.x, pos.y - 10, tool);
        switch (kind) {
            case 'till': sc?.fxDig(i); sfx.dig(); advance(1); break;
            case 'plant': sc?.fxPlant(i); sfx.seed(); floatText(pos.x, pos.y, r.free ? `-1 ${icoTool('seed')}` : `-${CROPS[seed!].seed} ${icoCoin()}`, 'cost'); advance(2); break;
            case 'water': sc?.fxWater(i); sfx.splash(); advance(3); break;
            case 'clean': sc?.fxClean(i); sfx.pluck(); break;
            case 'fert': sc?.fxFertilize(i); sfx.magic(); break;
            case 'harvest': {
                sc?.fxHarvest(i);
                sfx.harvest();
                const [item, n] = r.item!;
                floatText(pos.x, pos.y, `+${n} ${icoItem(item)}`, 'gain');
                flyTo(pos.x, pos.y, menuBtn('barn'), icoItem(item), 0.25);
                if (r.double) { // được mùa: lấp lánh + món bay thêm
                    sc?.fxFertilize(i); sfx.chime();
                    flyTo(pos.x, pos.y, menuBtn('barn'), icoItem(item), 0.4);
                    toast(SAY.bumper);
                }
                const lost = r.lost ?? 0;
                if (lost > 0) setTimeout(() => toast(SAY.lost(lost, ITEMS[item].name)), 500);
                advance(0);
                break;
            }
        }
        xpFloat(pos.x, pos.y, r.xp);
    };

    const askExpand = (i: number) => {
        const st = useFarm.getState();
        const next = nextLockedPlot(st.plots);
        if (!next || next.i !== i) return;
        playClick();
        if (st.level < next.cost.level) {
            setDialog({ open: true, content: { title: EXPAND.title, body: EXPAND.needLevel(next.cost.level), buttons: [{ label: EXPAND.ok, variant: 'pink', onClick: closeDialog }] } });
            return;
        }
        setDialog({
            open: true,
            content: {
                title: EXPAND.title, body: EXPAND.body(next.cost.coins),
                buttons: [
                    { label: EXPAND.buy, variant: 'pink', onClick: () => {
                        closeDialog();
                        const r = useFarm.getState().unlockPlot(i);
                        if (!r.ok) { fail(r); return; }
                        sfx.coin(); sfx.chime();
                        sceneRef.current?.fxDig(i);
                        const pos = sceneRef.current?.plotScreen(i, -10);
                        if (pos) { floatText(pos.x, pos.y, `-${next.cost.coins} ${icoCoin()}`, 'cost'); xpFloat(pos.x, pos.y, r.xp); }
                    } },
                    { label: EXPAND.cancel, variant: 'ghost', onClick: closeDialog },
                ],
            },
        });
    };

    // ---------------- Nhà cửa, cây, vật nuôi ----------------
    H.current.tap = (t, x, y) => {
        const sc = sceneRef.current;
        switch (t.kind) {
            case 'barn': playClick(); setPanel('barn'); break;
            case 'board': playClick(); setPanel('orders'); break;
            case 'shop': playClick(); setPanel('shop'); break;
            case 'coop': playClick(); setShopTab('animals'); setPanel('shop'); break;
            case 'mailbox': playClick(); setPanel('mail'); break;
            case 'house': playClick(); toast(HOUSE_LINE); sc?.fxAt(t, 'hearts'); break;
            case 'sign': playClick(); setDeed('view'); break;
            case 'tree': onTree(); break;
            case 'animal': if (t.id !== undefined) onAnimal(t.id, x, y); break;
            case 'corgi': case 'doghouse': {
                const mode = sc?.corgiTap() ?? 'walk';
                if (mode === 'peek') { sfx.sneeze(); toast(pick(SECRET_TEXT.rainCorgi)); found('rainCorgi'); break; }
                if (mode === 'belly') { sfx.pop(); setTimeout(() => sfx.twinkle(), 200); toast(SECRET_TEXT.belly); found('belly'); break; }
                if (mode === 'wake') { sfx.ting(); toast(pick(CORGI_TEXT.wake)); break; }
                if (mode === 'roll') { sfx.whoosh(); setTimeout(() => sfx.twinkle(), 450); toast(pick(CORGI_TEXT.roll)); break; }
                if (mode === 'eat' || mode === 'zoom' || mode === 'pet') { sfx.pop(); break; }
                sfx.pop();
                toast(pick(tetDay() >= 0 ? SECRET_TEXT.tetCorgi : CORGI_LINES));
                offerCorgiTreat();
                break;
            }
            case 'kabigon': {
                if (poke('kabigon') >= SECRETS.taps.kabigon) {
                    pokes.current = null;
                    sfx.heart(); sc?.kabigonRoll(); toast(SECRET_TEXT.kabigon); found('kabigon');
                } else { sfx.pop(); sc?.fxAt(t, 'hearts'); toast(pick(KABIGON_LINES)); }
                break;
            }
            case 'scarecrow': {
                const n = poke('scarecrow'), wink = n >= SECRETS.taps.scarecrow;
                sc?.scarecrowPoke(wink);
                if (wink) { pokes.current = null; sfx.twinkle(); toast(pick(SECRET_TEXT.scarecrow)); found('scarecrow'); }
                else {
                    sfx.tick();
                    const line = SECRET_TEXT.scarecrowSeason[seasonIndex()];
                    if (n === 1 && line) toast(line);
                }
                break;
            }
            case 'windmill': {
                const burst = poke('windmill') >= SECRETS.taps.windmill;
                sc?.windmillPoke(burst);
                sfx.whoosh();
                if (burst) { pokes.current = null; setTimeout(() => sfx.twinkle(), 250); toast(SECRET_TEXT.windmill); found('windmill'); }
                break;
            }
            case 'koi': sc?.koiTap(); sfx.splash(); setTimeout(() => sfx.twinkle(), 250); toast(SECRET_TEXT.koi); found('koi'); break;
            case 'telescope': {
                const h = hourOfDay();
                if (h >= SECRETS.stars.from || h < SECRETS.stars.to) { playClick(); setStars(true); found('stars'); }
                else { sfx.pop(); sc?.fxAt(t, 'hearts'); toast(pick([...(DECOR_LINES.telescope ?? []), SECRET_TEXT.starsDay])); }
                break;
            }
            case 'catStash': openCatStash(); break;
            case 'cat': sfx.meow(); sc?.fxAt(t, 'hearts'); toast(pick(SECRET_TEXT.cat.nap)); break;
            case 'mascot': sfx.pop(); sc?.fxAt(t, 'sparks'); toast(pick(MASCOT_TIPS)); break;
            case 'pond': openFishing(); break;
            case 'teaShop': {
                if (sc?.pourTea()) sfx.ting();
                break;
            }
            default: {
                const lines = DECOR_LINES[t.kind];
                if (lines) { sfx.pop(); sc?.fxAt(t, 'hearts'); toast(pick(lines)); }
                break;
            }
        }
    };

    // ---------------- Trứng màu ----------------
    // Đếm số lần chạm liên tiếp vào cùng một thứ (mỗi lần cách nhau không quá SECRETS.tapGapMs)
    const pokes = useRef<{ kind: string; n: number; t: number } | null>(null);
    const poke = (kind: string) => {
        const t = performance.now(), p = pokes.current;
        const n = p && p.kind === kind && t - p.t <= SECRETS.tapGapMs ? p.n + 1 : 1;
        pokes.current = { kind, n, t };
        return n;
    };
    // Ghi nhận đã tìm thấy (lần đầu kêu "ting" nhỏ); không ghi khi tab khác đang giữ nông trại
    const found = (id: SecretId) => { if (!elsewhere && useFarm.getState().findSecret(id)) setTimeout(() => sfx.twinkle(), 500); };
    // Trứng màu tự xảy ra trong cảnh (đèn lồng 06:06, pháo hoa giao thừa)
    // Bé Corgi: giữ tay xoa đầu · nút cho ăn hiện vài giây sau khi chạm (mỗi ngày một lần, món Corgi thích có trong Kho)
    H.current.corgiPet = () => { sfx.heart(); toast(pick(CORGI_TEXT.pet)); };
    const offerCorgiTreat = () => {
        const st = useFarm.getState();
        if (st.corgi?.fedOn === dayKey()) return;
        const item = NPCS.corgi.likes.find((it) => (st.items[it] ?? 0) > 0);
        const at = item && sceneRef.current?.objScreen({ kind: 'corgi' }, -34);
        if (!item || !at) return;
        clearTimeout(treatTimer.current);
        setCorgiTreat({ x: at.x, y: at.y, item });
        treatTimer.current = window.setTimeout(() => setCorgiTreat(null), 5000);
    };
    const onFeedCorgi = (e: MouseEvent<HTMLButtonElement>) => {
        if (!corgiTreat) return;
        clearTimeout(treatTimer.current);
        const r = useFarm.getState().feedCorgi(corgiTreat.item);
        setCorgiTreat(null);
        if (!r.ok) { toast(r.why === 'today' ? CORGI_TEXT.full : SAY.items(1, ITEMS[corgiTreat.item].name)); sfx.nope(); return; }
        sceneRef.current?.corgiFeed();
        rewardAt(r, e.currentTarget);
        toast(pick(CORGI_TEXT.fed));
    };

    H.current.secret = (id) => {
        if (id === 'lanterns') { sfx.twinkle(); toast(SECRET_TEXT.lanterns); }
        if (id === 'tet') { sfx.chime(); toast(SECRET_TEXT.tet); }
        found(id);
    };
    // Chị Vịt Bầu (bảng đơn hàng): chạm hình chị liên tục → câu tám chuyện hiếm
    const onNpcPoke = (npc: NpcId): string | null => {
        if (npc !== 'duck') { sfx.pop(); return null; }
        sfx.quack();
        if (poke('duck') < SECRETS.taps.duck) return null;
        pokes.current = null;
        setTimeout(() => sfx.twinkle(), 200);
        found('duck');
        return pick(SECRET_TEXT.duck);
    };
    // Mèo Mun: đủ số đơn mèo thích → dẫn bé tới góc giấu quà; mở hộp được vài trái tim
    const [stars, setStars] = useState(false);
    const [cheat, setCheat] = useState(false);
    const [corgiTreat, setCorgiTreat] = useState<{ x: number; y: number; item: ItemId } | null>(null);
    const treatTimer = useRef<number | undefined>(undefined);
    const role = useContext(AccountRole);
    const canCheat = QA_ENABLED || role === 'giver';
    const [fps, setFps] = useState(SHOW_FPS);
    const showCatTrail = () => {
        sfx.meow();
        setDialog({
            open: true,
            content: {
                title: SECRET_TEXT.cat.trailTitle, body: SECRET_TEXT.cat.trail,
                buttons: [
                    { label: SECRET_TEXT.cat.follow, variant: 'pink', onClick: () => { closeDialog(); setPanel(null); sceneRef.current?.focusOn(OBJ.catNook.x, OBJ.catNook.y - 10); } },
                    { label: SECRET_TEXT.cat.later, variant: 'ghost', onClick: closeDialog },
                ],
            },
        });
    };
    const openCatStash = () => {
        const r = useFarm.getState().openCatStash();
        if (!r.ok) return;
        sfx.meow();
        setTimeout(() => sfx.heart(), 300);
        sceneRef.current?.fxAt({ kind: 'catStash' }, 'sparks');
        const pos = sceneRef.current?.objScreen({ kind: 'catStash' });
        if (pos) flyTo(pos.x, pos.y, document.getElementById('fm-hearts'), icoHeart(), 0.2);
        setTimeout(() => sfx.twinkle(), 900);
        setDialog({ open: true, content: { title: SECRET_TEXT.cat.stashTitle, body: SECRET_TEXT.cat.stash(r.hearts ?? 0), tone: 'gold', buttons: [{ label: SECRET_TEXT.cat.thanks, variant: 'pink', onClick: closeDialog }] } });
    };

    const onTree = () => {
        const st = useFarm.getState();
        const sc = sceneRef.current;
        const pos = sc?.treeFruitScreen() ?? { x: m.W / 2, y: m.H / 2 };
        if (st.tree.ready) {
            if (bloomPlaying.current) return;
            // trái tim thứ 6: cây chưa nở liền, đợi bé đọc xong lời nhắn rồi mới chạy cảnh nở hoa
            if (st.tree.picked + 1 === TREE.hearts) sc?.holdBloom();
            const r = st.pickHeart();
            if (!r.ok) return;
            sc?.fxTreePick();
            sfx.heartMotif();
            flyTo(pos.x, pos.y, document.getElementById('fm-hearts'), icoHeart(), 0.1);
            const n = useFarm.getState().tree.picked;
            advance(6);
            showHeart(n, () => {
                if (n === TREE.hearts) setTimeout(() => bloom(), 450);
                else sceneRef.current?.revealTreeMote(n);
            });
            return;
        }
        const r = st.waterTree();
        if (!r.ok) { fail(r); return; }
        sc?.fxTreeWater();
        sfx.splash();
        setTimeout(() => sfx.chime(), 300);
        xpFloat(pos.x, pos.y - 30, r.xp, 0);
        if (r.hearts) {
            flyTo(pos.x, pos.y, document.getElementById('fm-hearts'), icoHeart(), 0.3);
            const more = useFarm.getState().tree.picked < TREE.total && useFarm.getState().tree.picked >= treeCap();
            setDialog({ open: true, content: { title: TREE_TEXT.dailyTitle, body: pick(TREE_TEXT.daily) + (more ? `\n\n${TREE_TEXT.waitSeason}` : ''), tone: 'gold', buttons: [{ label: TREE_TEXT.button, variant: 'pink', onClick: closeDialog }] } });
        } else if (r.drops) toast(TREE_TEXT.drops(r.drops, TREE.drops));
        advance(5);
    };

    // Hái đủ 6 trái tim = xong chương (ghi nhận ngay cả khi bé thoát game trước lúc xem thư cuối)
    useEffect(() => { if (picked >= TREE.hearts) markCompleted(FARM_LEVEL_ID); }, [picked, markCompleted]);

    // Lời nhắn trong trái tim thứ n (vừa hái, hoặc đọc lại trong Hộp thư → Trái tim)
    const showHeart = (n: number, after?: () => void) => {
        const msg = heartMessageOf(useFarm.getState().tree, n);
        setDialog({
            open: true,
            content: {
                eyebrow: TREE_TEXT.eyebrow(n), title: msg.title, body: msg.body, tone: 'gold',
                buttons: [{ label: TREE_TEXT.button, variant: 'pink', onClick: () => { closeDialog(); after?.(); } }],
            },
        });
    };
    const showBottle = (n: number) => setDialog({ open: true, content: { title: FISH_TEXT.bottleTitle, body: BOTTLE_LINES[(n - 1) % BOTTLE_LINES.length], tone: 'gold', buttons: [{ label: TREE_TEXT.button, variant: 'pink', onClick: closeDialog }] } });

    // Đủ 6 trái tim: cảnh nở hoa riêng (nhạc lặng đi, motif riêng, cây nở bừng, cánh hoa) rồi mới mở thư cuối.
    // Không pháo giấy, không tiếng lên cấp: khoảnh khắc này khác mọi phần thưởng khác. Xem lại được từ Hộp thư.
    const bloom = async () => {
        const sc = sceneRef.current;
        if (bloomPlaying.current) return;
        bloomPlaying.current = true;
        setPanel(null);
        musicBox.stop();
        const calm = calmMotion();
        setTimeout(() => sfx.bloom(), calm ? 0 : 1500);
        if (sc) await sc.playBloom(calm);
        bloomPlaying.current = false;
        useFarm.getState().readLetter('tree6');
        const l = LETTERS.tree6;
        setDialog({ open: true, content: { eyebrow: date, title: l.title, body: l.body, tone: 'gold', buttons: [{ label: MAIL.button, variant: 'pink', onClick: () => { closeDialog(); playMusic(); } }] } });
    };

    const onAnimal = (id: number, x: number, y: number) => {
        const st = useFarm.getState();
        const a = st.animals.find((q) => q.id === id);
        if (!a) return;
        const def = ANIMALS[a.kind];
        ({ chicken: sfx.cluck, cow: sfx.moo, sheep: sfx.baa } as Record<AnimalKind, () => void>)[a.kind]();
        const { status } = animalStatus(a, st.now());
        const pos = sceneRef.current?.objScreen({ kind: 'animal', id }) ?? { x, y };
        if (status === 'hungry') {
            const r = st.feedAnimal(id);
            if (!r.ok) { fail(r); return; }
            floatText(pos.x, pos.y, `-${def.feed.n} ${icoItem(def.feed.item)}`, 'cost');
            sceneRef.current?.fxAt({ kind: 'animal', id }, 'hearts');
            xpFloat(pos.x, pos.y, r.xp);
        } else if (status === 'ready') {
            const r = st.collectAnimal(id);
            if (!r.ok) { fail(r); return; }
            sfx.harvest();
            floatText(pos.x, pos.y, `+1 ${icoItem(def.product)}`, 'gain');
            flyTo(pos.x, pos.y, menuBtn('barn'), icoItem(def.product), 0.25);
            xpFloat(pos.x, pos.y, r.xp);
        } else {
            const r = st.collectAnimal(id);
            fail(r);
        }
    };

    H.current.butterfly = (x, y, gold) => {
        const r = useFarm.getState().catchButterfly(gold);
        if (!r.ok) return;
        sfx.swish();
        if (r.hearts) { floatText(x, y, `${BUTTERFLY.heart} ${icoHeart()}`, 'gain'); flyTo(x, y, document.getElementById('fm-hearts'), icoHeart(), 0.2); }
        else if (r.coins) { floatText(x, y, `${BUTTERFLY.coins(r.coins)} ${icoCoin()}`, 'gain'); flyTo(x, y, document.getElementById('fm-coins'), icoCoin(), 0.2); }
        xpFloat(x, y, r.xp, 0.3);
        sfx.coin();
    };

    H.current.nightBug = (x, y, kind) => {
        const r = useFarm.getState().catchNightBug(kind);
        if (!r.ok) return;
        sfx.twinkle();
        if (r.hearts) { floatText(x, y, `${NIGHT_BUG_NAME[kind]} ${BUTTERFLY.heart} ${icoHeart()}`, 'gain'); flyTo(x, y, document.getElementById('fm-hearts'), icoHeart(), 0.2); }
        else if (r.coins) { floatText(x, y, `${NIGHT_BUG_NAME[kind]} ${BUTTERFLY.coins(r.coins)} ${icoCoin()}`, 'gain'); flyTo(x, y, document.getElementById('fm-coins'), icoCoin(), 0.2); }
        xpFloat(x, y, r.xp, 0.3);
        sfx.coin();
    };

    H.current.hover = (h) => {
        setHover(h);
        const hp = h && h.plot !== undefined ? h.plot : null;
        if (hp !== L.current.hoverPlot) { L.current.hoverPlot = hp; syncScene(); }
    };

    // ---------------- Bảng ----------------
    const onSell = (item: ItemId, n: number, e: Click) => {
        const r = useFarm.getState().sell(item, n);
        if (!r.ok) { fail(r); return; }
        sfx.coin();
        const b = e.currentTarget.getBoundingClientRect();
        floatText(b.left + b.width / 2, b.top, `+${r.coins} ${icoCoin()}`, 'gain');
        flyTo(b.left + b.width / 2, b.top, document.getElementById('fm-coins'), icoCoin(), 0.1);
    };
    const onDeliver = (slot: number, e: Click) => {
        const r = useFarm.getState().fulfillOrder(slot);
        if (!r.ok) { fail(r); return; }
        sfx.coin(); sfx.chime();
        const b = e.currentTarget.getBoundingClientRect();
        const x = b.left + b.width / 2, y = b.top;
        floatText(x, y, `+${r.coins} ${icoCoin()}`, 'gain');
        flyTo(x, y, document.getElementById('fm-coins'), icoCoin(), 0.05);
        if (r.hearts) flyTo(x, y, document.getElementById('fm-hearts'), icoHeart(), 0.25);
        xpFloat(x, y, r.xp, 0.3);
        advance(4);
        if (r.friend) {
            const { npc, lvl } = r.friend;
            setTimeout(() => { sfx.levelUp(); confetti(40); toast(`${FRIEND_TEXT.up(NPCS[npc].name)} ${NPCS[npc].name}: “${FRIEND_LINES[npc][lvl - 1]}”`); }, 600);
        }
        if (r.catTrail) setTimeout(showCatTrail, r.friend ? 2200 : 900);
    };

    // ---------------- Câu cá ----------------
    const openFishing = () => {
        const st = useFarm.getState();
        if (!st.decor.pond) { fail({ ok: false, why: 'noPond' }); return; }
        playClick();
        setPanel(null);
        setFishing(true);
    };
    const onCast = (q: 'perfect' | 'good' | 'miss') => {
        const r = useFarm.getState().cast(q);
        if (!r.ok) { fail(r); return r; }
        if (r.item) { sfx.harvest(); flyTo(m.W / 2, m.H / 2, menuBtn('barn'), icoItem(r.item[0]), 0.4); }
        else if (r.bottle) { sfx.heart(); bottle.current = r.bottle; }
        else sfx.nope();
        xpFloat(m.W / 2, m.H / 2 - 40, r.xp, 0.2);
        return r;
    };
    const closeFishing = () => {
        setFishing(false);
        const n = bottle.current;
        bottle.current = null;
        if (n) setTimeout(() => showBottle(n), 300);
    };

    // ---------------- Phiếu hẹn hò ----------------
    const onBuyVoucher = (id: VoucherId) => {
        playClick();
        setPanel(null);
        const v = VOUCHERS[id];
        setDialog({
            open: true,
            content: {
                title: VOUCHER_TEXT.tab, body: VOUCHER_TEXT.confirm(v.title),
                buttons: [
                    { label: VOUCHER_TEXT.yes, variant: 'pink', onClick: () => {
                        closeDialog();
                        const r = useFarm.getState().claimVoucher(id);
                        if (!r.ok) { fail(r); return; }
                        sfx.levelUp(); confetti(120);
                        setTimeout(() => setVoucher(id), 350);
                    } },
                    { label: VOUCHER_TEXT.no, variant: 'ghost', onClick: () => { closeDialog(); setShopTab('vouchers'); setPanel('shop'); } },
                ],
            },
        });
    };
    const onBuyAnimal = (k: AnimalKind, e: Click) => {
        const r = useFarm.getState().buyAnimal(k);
        if (!r.ok) { fail(r); return; }
        sfx.coin(); ({ chicken: sfx.cluck, cow: sfx.moo, sheep: sfx.baa } as Record<AnimalKind, () => void>)[k]();
        const b = e.currentTarget.getBoundingClientRect();
        floatText(b.left + b.width / 2, b.top, `-${ANIMALS[k].price} ${icoCoin()}`, 'cost');
        toast(SHOP.bought(ANIMALS[k].name));
        setPanel(null);
        sceneRef.current?.focusOn(FOCUS.pen.x, FOCUS.pen.y);
    };
    const onBuyDecor = (d: DecorId, e: Click) => {
        const r = useFarm.getState().buyDecor(d);
        if (!r.ok) { fail(r); return; }
        sfx.coin(); sfx.chime();
        const b = e.currentTarget.getBoundingClientRect();
        const def = DECOR[d];
        floatText(b.left + b.width / 2, b.top, def.hearts ? `-${def.hearts} ${icoHeart()}` : `-${def.price} ${icoCoin()}`, 'cost');
        toast(SHOP.bought(def.name));
        setPanel(null);
        const k = (d in OBJ ? d : d === 'swing' ? 'teaShop' : d === 'lanterns' ? 'house' : 'scarecrow') as ObjKind;
        const o = OBJ[k];
        const sc = sceneRef.current;
        if (sc) {
            sc.focusOn(o.x, o.y - 20);
            setTimeout(() => sc.fxAt({ kind: k }, 'sparks'), 700);
        }
    };
    const onBuyFert = (n: number, e: Click) => {
        const r = useFarm.getState().buyFertilizer(n);
        if (!r.ok) { fail(r); return; }
        sfx.coin();
        const b = e.currentTarget.getBoundingClientRect();
        floatText(b.left + b.width / 2, b.top, `${r.coins} ${icoCoin()}`, 'cost');
    };
    // ---------------- Sổ tay ----------------
    const rewardFx = (r: Result, e: Click) => rewardAt(r, e.currentTarget);
    const rewardAt = (r: Result, el: Element) => {
        if (!r.ok) { fail(r); return; }
        sfx.coin(); sfx.chime();
        const b = el.getBoundingClientRect();
        const x = b.left + b.width / 2, y = b.top;
        if (r.coins) { floatText(x, y, `+${r.coins} ${icoCoin()}`, 'gain'); flyTo(x, y, document.getElementById('fm-coins'), icoCoin(), 0.05); }
        if (r.hearts) { floatText(x + 30, y, `+${r.hearts} ${icoHeart()}`, 'gain', 0.1); flyTo(x, y, document.getElementById('fm-hearts'), icoHeart(), 0.2); }
        if (r.fertilizer) floatText(x - 30, y, `+${r.fertilizer} ${icoTool('fertilizer')}`, 'gain', 0.2);
        if (r.items) (Object.entries(r.items) as [ItemId, number][]).forEach(([id, n], k) => {
            floatText(x + (k % 2 ? 30 : -30), y + 24 + k * 18, `+${n} ${icoItem(id)}`, 'gain', 0.3 + k * 0.08);
            flyTo(x, y, menuBtn('barn'), icoItem(id), 0.4 + k * 0.08);
        });
        const seeds = Object.values(r.seeds ?? {}).reduce((a, n) => a + (n ?? 0), 0);
        if (seeds) floatText(x, y - 24, `+${seeds} ${icoTool('seed')}`, 'gain', 0.25);
        xpFloat(x, y, r.xp, 0.3);
    };
    const onClaimTask = (k: number, e: Click) => rewardFx(useFarm.getState().claimTask(k), e);
    const onRedeem = async (hash: string | null, at: HTMLElement) => {
        const no = (text: string) => { toast(text); sfx.nope(); return false; };
        if (!hash) return no(GIFT_CODE.noCrypto);
        if (useFarm.getState().codes[hash]) return no(GIFT_CODE.used);
        // Mã có sẵn trong game đi trước; không có thì bé hỏi máy chủ (mã anh tạo online)
        let online: RedeemedGift | null = null;
        // Không chặn theo vai trò trong phiên đăng nhập (có thể cũ hơn vai trò vừa gán): máy chủ tự kiểm vai trò mới nhất
        if (!GIFT_CODES[hash] && onlineGiftCodes()) {
            try { online = await redeemGiftCode(hash); }
            catch (err) { return no(isDenied(err) ? GIFT_CODE.bad : GIFT_CODE.offline); }
        }
        const r = useFarm.getState().redeemCode(hash, online?.reward);
        if (!r.ok) return no(r.why === 'claimed' ? GIFT_CODE.used : GIFT_CODE.bad);
        rewardAt(r, at); toast(GIFT_CODE.done); confetti(60);
        const note = online?.note;
        if (note) setTimeout(() => setDialog({ open: true, content: { title: GIFT_CODE.noteTitle, body: note, buttons: [{ label: GIFT_CODE.noteOk, variant: 'pink', onClick: closeDialog }] } }), 900);
        return true;
    };
    const onBonus = (e: Click) => { const r = useFarm.getState().claimDailyBonus(); rewardFx(r, e); if (r.ok) confetti(50); };
    const onClaimSeason = (k: number, e: Click) => { const r = useFarm.getState().claimSeason(k); rewardFx(r, e); if (r.ok) { confetti(90); sfx.levelUp(); } };
    const onClaimMedal = (it: ItemId, e: Click) => rewardFx(useFarm.getState().claimMedal(it), e);

    // nhiệm vụ vừa xong → nhắc mở Sổ tay
    const doneCount = (daily?.tasks ?? []).filter((t) => t.done >= t.n).length;
    const lastDone = useRef<{ day?: string; n: number }>({ n: -1 });
    useEffect(() => {
        const prev = lastDone.current;
        if (prev.day === daily?.day && doneCount > prev.n && prev.n >= 0) { toast(SAY.taskDone); sfx.bell(); }
        lastDone.current = { day: daily?.day, n: doneCount };
    }, [doneCount, daily?.day, toast]);

    const openLetter = (id: LetterId) => {
        if (id === 'tree6') { void bloom(); return; } // thư nở hoa: xem lại cả cảnh cây nở
        useFarm.getState().readLetter(id);
        sfx.heart();
        const l = LETTERS[id];
        setDialog({ open: true, content: { eyebrow: MAIL.from, title: l.title, body: l.body.replace('{date}', date), tone: 'gold', buttons: [{ label: MAIL.button, variant: 'pink', onClick: closeDialog }] } });
    };

    // ---------------- Mở đầu: thư 6 tháng → sổ đỏ → bắt đầu ----------------
    const showIntro = (k: number) => {
        const step = INTRO[k];
        setDialog({
            open: true,
            content: {
                eyebrow: date, title: step.title, body: step.body.replace('{date}', date), tone: 'gold',
                buttons: [{ label: step.button, variant: 'pink', onClick: () => {
                    if (k + 1 < INTRO.length) showIntro(k + 1);
                    else { closeDialog(); setTimeout(() => setDeed('intro'), 350); }
                } }],
            },
        });
    };
    const afterDeed = () => {
        setDeed(null);
        if (useFarm.getState().introSeen) return;
        sfx.chime();
        confetti(60);
        setDialog({
            open: true,
            content: {
                eyebrow: date, title: INTRO_AFTER.title, body: INTRO_AFTER.body, tone: 'gold',
                buttons: [{ label: INTRO_AFTER.button, variant: 'pink', onClick: () => {
                    closeDialog();
                    useFarm.getState().finishIntro();
                    setTutorial(0);
                } }],
            },
        });
    };

    useEffect(() => {
        if (!ready) return;
        const st = useFarm.getState();
        if (!st.introSeen) { setTimeout(() => showIntro(0), 500); return; }
        // thư "Khuya gòi nè": chỉ mở khi khuya thật (22h–4h), không phải mới chập tối
        { const h = hourOfDay(); if (h >= 22 || h < 4) st.unlockLetter('night'); }
        if (away.current > 20 * 60_000) {
            const t = st.now();
            const ripe = st.plots.filter((p) => p.s === 'planted' && t >= (p.ready ?? Infinity)).length;
            const animals = st.animals.filter((a) => animalStatus(a, t).status === 'ready').length;
            const helper = away.current > 60 * 60_000 ? st.helperWater() : 0;
            if (ripe || animals || helper) setWelcome((w) => ({ ...w, ripe, animals, helper }));
        }
    }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

    // ---------------- Lên cấp & thư mới ----------------
    const levelShown = levelUps[0] ?? null;
    const showLevel = levelShown !== null && !dialog.open && !deed && !popup;

    // ---------------- Mùa mới · điểm danh (sau phần hướng dẫn, mỗi lần qua ngày mới) ----------------
    const dayNow = dayKey();
    useEffect(() => {
        if (!ready || !introSeen || tutorial !== -1 || dialog.open || deed || popup || levelUps.length || panel) return;
        const st = useFarm.getState();
        const k = seasonIndex();
        sceneRef.current?.setWeather(SEASONS[k].weather);
        sceneRef.current?.setDayWeather(weatherToday());
        if (k > st.seasonSeen) {
            setPopup({ kind: 'season', k });
            st.setSeasonSeen(k);
            sfx.levelUp();
            confetti(70);
            return;
        }
        // quà ghé thăm: gộp vào thẻ chào (một thẻ duy nhất), không mở bảng riêng
        const c = st.checkIn();
        if (c) { setWelcome((w) => ({ ripe: 0, animals: 0, helper: 0, ...w, gift: c.gift, visits: c.visits })); sfx.chime(); }
    }, [ready, introSeen, tutorial, dialog.open, deed, popup, levelUps.length, panel, dayNow]);
    useEffect(() => {
        if (!showLevel) return;
        sfx.levelUp();
        confetti(80);
        sceneRef.current?.fxLevelUp();
    }, [showLevel, levelShown]);
    useEffect(() => {
        if (!inbox.length) return;
        const id = inbox[0];
        const l = useFarm.getState().letters[id];
        // thư cuối (đủ 6 trái tim) mở thẳng ra luôn sau khi cây nở hoa → khỏi báo "có thư mới"
        if (l && !l.read && id !== 'intro' && id !== 'tree6') { toast(SAY.newLetter); sfx.bell(); }
        useFarm.getState().shiftInbox();
    }, [inbox, toast]);

    // ---------------- Nhạc ----------------
    // Nhạc theo mùa, ban đêm đổi sang bài ru nhỏ; mỗi vòng có quãng lặng. Âm lượng nhẹ hơn trước (0.42 → 0.3).
    const playMusic = () => {
        if (!useFarm.getState().music || bloomPlaying.current) return;
        musicBox.start(isNight() ? 0.24 : 0.3, isNight() ? NIGHT_SONG : FARM_SONGS[seasonIndex()]);
    };
    // Nút loa (lưu ở `music`): tắt là im hẳn cả nhạc lẫn tiếng động (mọi âm đều qua âm lượng tổng của Howler).
    // Rời nông trại thì trả lại tiếng cho các chương khác.
    useEffect(() => {
        Howler.mute(!music);
        if (music) playMusic();
        else musicBox.stop();
    }, [music, night]); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => () => { musicBox.stop(); Howler.mute(false); }, []);

    // ---------------- Công cụ, phím tắt, con trỏ ----------------
    H.current.cancelTool = () => {
        if (tool === 'pointer' && !seedOpen) return;
        playClick();
        setTool('pointer');
        setHintTool(null);
        setSeedOpen(false);
    };
    const chooseTool = (t: ToolId) => {
        playClick();
        setTool(t);
        setHintTool(null);
        if (t === 'seed') setSeedOpen(true);
        else setSeedOpen(false);
        if (t === 'fertilizer' && useFarm.getState().fertilizer <= 0) toast(SAY.noFert);
    };
    useEffect(() => {
        const k = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement) return;
            const n = Number(e.key);
            if (n >= 1 && n <= TOOL_ORDER.length) chooseTool(TOOL_ORDER[n - 1]);
            if (e.key === 'Escape') setSeedOpen(false);
        };
        window.addEventListener('keydown', k);
        return () => window.removeEventListener('keydown', k);
    }); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        const move = (e: PointerEvent) => {
            const el = cursor.current;
            if (!el) return;
            // tay cầm chuột: con trỏ pixel thường của hệ thống; cầm công cụ: hình công cụ đi theo chuột
            const over = e.pointerType === 'mouse' && (e.target as HTMLElement | null)?.tagName === 'CANVAS' && L.current.tool !== 'pointer';
            el.style.display = over ? 'block' : 'none';
            document.body.classList.toggle('fm-hide-cursor', over);
            if (over) el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        };
        const down = () => cursor.current?.classList.add('press');
        const up = () => cursor.current?.classList.remove('press');
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerdown', down);
        window.addEventListener('pointerup', up);
        return () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerdown', down);
            window.removeEventListener('pointerup', up);
            document.body.classList.remove('fm-hide-cursor');
        };
    }, []);

    // ---------------- Ghi chú khi rê chuột / chạm ô ----------------
    const info = tapInfo ?? hover;
    const tip = (() => {
        if (!info || panel || dialog.open || deed || levelUps.length) return null;
        const st = useFarm.getState();
        if (info.plot !== undefined) {
            const p = st.plots[info.plot];
            if (p.s === 'locked') {
                const nx = nextLockedPlot(st.plots);
                return nx && nx.i === info.plot ? { title: PLOT_TEXT.expand, lines: [`${nx.cost.coins} xu · cấp ${nx.cost.level}`] } : null;
            }
            if (p.s === 'wild') return { title: PLOT_TEXT.wild, lines: [] };
            if (p.s === 'tilled') return { title: PLOT_TEXT.tilled, lines: [] };
            if (p.s === 'withered') return { title: PLOT_TEXT.withered, lines: [] };
            if (!p.crop) return null;
            const stage = stageOf(p, now);
            const lines: string[] = [stage === 'ripe' ? PLOT_TEXT.harvest : `${STAGE_NAME[stage]} · còn ${fmtLeft((p.ready ?? now) - now)}`];
            if (p.dry) lines.push(PROBLEM.dry);
            if (p.weeds) lines.push(PROBLEM.weeds);
            if (p.bugs) lines.push(PROBLEM.bugs);
            if ((p.left ?? 1) > 1) lines.push(PLOT_TEXT.harvestsLeft(p.left! - 1));
            return { title: `${CROPS[p.crop].name}${stage === 'ripe' ? ' · ' + STAGE_NAME.ripe : ''}`, lines, warn: !!(p.dry || p.weeds || p.bugs) };
        }
        const t = info.target;
        if (!t) return null;
        if (t.kind === 'animal' && t.id !== undefined) {
            const a = st.animals.find((q) => q.id === t.id);
            if (!a) return null;
            const def = ANIMALS[a.kind];
            const s = animalStatus(a, now);
            return { title: def.name, lines: [s.status === 'hungry' ? `Đói bụng · cần ${def.feed.n} ${ITEMS[def.feed.item].name}` : s.status === 'ready' ? `Có ${ITEMS[def.product].name} nè!` : `Đang làm quà · ${fmtLeft(s.left)}`] };
        }
        const label = (OBJECTS as Record<string, string>)[t.kind];
        if (t.kind === 'tree') return { title: TREE_TEXT.name, lines: [TREE_TEXT.progress(Math.min(st.tree.picked, TREE.total), TREE.total), st.tree.ready ? TREE_TEXT.pick : (FARM_DEV || st.tree.lastDay !== dayKey()) ? TREE_TEXT.water : SAY.today] };
        return label ? { title: label, lines: [] } : null;
    })();

    // ---------------- Bảng "Hôm nay": việc nên làm trong lần ghé này ----------------
    const fs = useFarm.getState();
    const todayKey = dayKey();
    const focusField = (t: ToolId) => { setTool(t); setSeedOpen(t === 'seed'); sceneRef.current?.focusOn(FOCUS.field.x, FOCUS.field.y); };
    const openPanel = (p: MenuId) => { playClick(); setPanel(p); setSeedOpen(false); };
    const plotsNow = fs.plots;
    const ripeN = plotsNow.filter((p) => p.s === 'planted' && now >= (p.ready ?? Infinity)).length;
    const emptyN = plotsNow.filter((p) => p.s === 'tilled' || p.s === 'withered' || p.s === 'wild').length;
    const choreN = plotsNow.filter((p) => p.s === 'planted' && ((p.weeds ?? 0) + (p.bugs ?? 0) > 0 || (p.dry && now < (p.ready ?? 0)))).length;
    const animalReady = fs.animals.filter((a) => animalStatus(a, now).status === 'ready').length;
    const animalHungry = fs.animals.filter((a) => animalStatus(a, now).status === 'hungry').length;
    const tasks = daily?.tasks ?? [];
    const icoS = 'fm-ico';
    const todayItems: TodayItem[] = [
        fs.tree.ready
            ? { key: 'heart', text: TODAY.heart, done: false, icon: <HeartIcon className={icoS} />, go: () => sceneRef.current?.greetTree() }
            : { key: 'tree', text: TODAY.tree, done: !FARM_DEV && fs.tree.lastDay === todayKey, icon: <HeartIcon className={icoS} />, go: () => sceneRef.current?.greetTree() },
        { key: 'tasks', text: TODAY.tasks(tasks.filter((t) => t.claimed).length, tasks.length), done: !!daily?.bonus, icon: <BookIcon className={icoS} />, go: () => { setBookTab('today'); openPanel('book'); } },
        ...(fs.decor.pond ? [{ key: 'fish', text: TODAY.fish(castsLeft(fs)), done: castsLeft(fs) === 0, icon: <ItemIcon id="carp" className={icoS} />, go: openFishing }] : []),
        ...(ripeN ? [{ key: 'ripe', text: TODAY.ripe(ripeN), done: false, icon: <ToolIcon id="hand" className={icoS} />, go: () => focusField('hand') }] : []),
        ...(choreN ? [{ key: 'chores', text: TODAY.chores(choreN), done: false, icon: <ToolIcon id="glove" className={icoS} />, go: () => focusField(plotsNow.some((p) => p.s === 'planted' && ((p.weeds ?? 0) + (p.bugs ?? 0) > 0)) ? 'glove' : 'water') }] : []),
        ...(emptyN ? [{ key: 'empty', text: TODAY.empty(emptyN), done: false, icon: <ToolIcon id="seed" className={icoS} />, go: () => focusField(plotsNow.some((p) => p.s === 'tilled') ? 'seed' : 'hoe') }] : []),
        ...(animalReady ? [{ key: 'animals', text: TODAY.animals(animalReady), done: false, icon: <ItemIcon id="egg" className={icoS} />, go: () => sceneRef.current?.focusOn(FOCUS.pen.x, FOCUS.pen.y) }] : []),
        ...(animalHungry ? [{ key: 'hungry', text: TODAY.hungry(animalHungry), done: false, icon: <ItemIcon id="corn" className={icoS} />, go: () => sceneRef.current?.focusOn(FOCUS.pen.x, FOCUS.pen.y) }] : []),
        ...(ordersReady ? [{ key: 'orders', text: TODAY.orders(ordersReady), done: false, icon: <CoinIcon className={icoS} />, go: () => openPanel('orders') }] : []),
        ...(unread ? [{ key: 'mail', text: TODAY.mail(unread), done: false, icon: <Icon name="envelope" className={icoS} />, go: () => openPanel('mail') }] : []),
    ];
    const deal = marketDeal(fs);
    const nextRipe = Math.min(...plotsNow.filter((p) => p.s === 'planted' && now < (p.ready ?? 0)).map((p) => p.ready!));
    const w = weatherToday();
    const todayNote = [
        `${WEATHER_TEXT[w].tip}`,
        MARKET_TEXT.hint(ITEMS[deal].name),
        ...(Number.isFinite(nextRipe) && !ripeN ? [TODAY.nextVisit(new Date(nextRipe - fs.clockOffset).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }))] : []),
    ].join('\n');

    const tutPulseTool = tutorial >= 0 && TUT_TOOL[tutorial] && TUT_TOOL[tutorial] !== tool ? TUT_TOOL[tutorial]! : null;
    const tutPulseMenu: MenuId | null = tutorial === 4 && panel !== 'orders' ? 'orders' : null;

    // bước 5: đưa camera tới Cây Thương Thương
    useEffect(() => {
        if (tutorial === 5) setTimeout(() => sceneRef.current?.focusOn(FOCUS.tree.x, FOCUS.tree.y), 300);
        if (tutorial === 4 && sceneRef.current) sceneRef.current.focusOn(FOCUS.board.x, FOCUS.board.y);
    }, [tutorial]);

    return (
        <PixelArtMode.Provider value>
        <div className={`screen fm-screen ${ready ? 'ready' : ''}`}>
            {!ready && !loadFail && <div className="fm-loading"><div className="fm-loading-dot" /><RichText text={LOADING.seeding} /></div>}
            {!ready && loadFail && (
                <div className="fm-loading fail" role="alert">
                    <div className="fm-loading-dot" />
                    <div className="fm-loading-title"><RichText text={LOADING.failTitle} /></div>
                    <div className="fm-loading-body"><RichText text={LOADING.failBody} /></div>
                    <div className="fm-loading-actions">
                        <button className="fm-btn big pink" onClick={() => { playClick(); setLoadTry((n) => n + 1); }}>{LOADING.retry}</button>
                        <button className="fm-btn big" onClick={() => { playClick(); onExit(); }}>{LOADING.home}</button>
                    </div>
                </div>
            )}
            <HomeButton onClick={() => { playClick(); onExit(); }} />
            {elsewhere && (
                <div className="fm-elsewhere interactive" role="alertdialog" aria-modal="true" aria-labelledby="fm-elsewhere-title">
                    <div className="fm-elsewhere-card">
                        <Mascot mood="wink" />
                        <b id="fm-elsewhere-title">{ELSEWHERE.title}</b>
                        <p><RichText text={ELSEWHERE.body} /></p>
                        <div className="fm-loading-actions">
                            <button className="fm-btn big pink" autoFocus onClick={() => { playClick(); claim(); }}>{ELSEWHERE.claim}</button>
                            <button className="fm-btn big" onClick={() => { playClick(); onExit(); }}>{LOADING.home}</button>
                        </div>
                    </div>
                </div>
            )}
            {ready && <>
                <TopBar onMusic={() => { playClick(); useFarm.getState().setMusic(!music); }} onZoom={(f) => sceneRef.current?.zoomBy(f)} />
                {seedOpen && tool === 'seed' && <SeedPicker seed={seed} onPick={(c) => { playClick(); setSeed(c); setSeedOpen(false); }} onClose={() => setSeedOpen(false)} />}
                <div className="fm-bottom">
                    <Toolbar tool={tool} seed={seed} fert={fert} pulse={tutPulseTool ?? hintTool} onTool={chooseTool} />
                    <MenuButtons onOpen={(id) => { playClick(); setPanel(id); setSeedOpen(false); }} ordersReady={ordersReady} unread={unread} book={bookBadge} pulse={tutPulseMenu} />
                </div>
                {tutorial < 0 && <TodayPanel items={todayItems} note={todayNote} open={todayOpen && !seedOpen} setOpen={(o) => { playClick(); setTodayOpen(o); }} />}
                {tutorial >= 0 && !dialog.open && !deed && !showLevel && <TutorialBubble step={tutorial} raised={seedOpen && tool === 'seed'} onSkip={() => setTutorial(-1)} onDone={() => setTutorial(-1)} />}
                {welcome && !dialog.open && <WelcomeCard {...welcome} onClose={() => {
                const g = welcome.gift;
                if (g) {
                    sfx.coin();
                    if (g.coins) flyTo(m.W / 2, 120, document.getElementById('fm-coins'), icoCoin(), 0);
                    if (g.hearts) flyTo(m.W / 2, 120, document.getElementById('fm-hearts'), icoHeart(), 0.15);
                }
                setWelcome(null);
            }} />}
                {corgiTreat && (
                    <button type="button" className="fm-btn small pink fm-corgi-treat interactive" style={{ left: corgiTreat.x, top: corgiTreat.y }} onClick={onFeedCorgi}>
                        <ItemIcon id={corgiTreat.item} className="fm-ico-s" />{CORGI_TEXT.feed(ITEMS[corgiTreat.item].name)}
                    </button>
                )}
                {tip && (
                    <div className={`fm-tip ${tip.warn ? 'warn' : ''}`} style={{ left: Math.min(info!.x + 18, m.W - 220), top: Math.max(70, info!.y - 70) }}>
                        <b>{tip.title}</b>
                        {tip.lines.map((l, k) => <span key={k}>{l}</span>)}
                    </div>
                )}
            </>}
            {panel === 'barn' && <BarnPanel onClose={() => setPanel(null)} onSell={onSell} />}
            {panel === 'orders' && <OrdersPanel now={now} onClose={() => setPanel(null)} onDeliver={onDeliver} onNpcPoke={onNpcPoke} onSkip={(k) => { playClick(); useFarm.getState().skipOrder(k); }} />}
            {panel === 'shop' && <ShopPanel tab={shopTab} setTab={setShopTab} onClose={() => setPanel(null)} onBuyAnimal={onBuyAnimal} onBuyDecor={onBuyDecor} onBuyFert={onBuyFert} onBuyVoucher={onBuyVoucher} onShowVoucher={(id) => { playClick(); setVoucher(id); }} />}
            {canCheat && !cheat && <button className="fm-cheat-btn" aria-label="Menu cheat (QA)" title="Menu cheat (QA)" onClick={() => { playClick(); setPanel(null); setCheat(true); }}>🔧</button>}
            {canCheat && cheat && (
                <Suspense fallback={null}>
                    <CheatMenu
                        onClose={() => setCheat(false)}
                        api={{
                            scene: () => sceneRef.current,
                            toast,
                            openStars: () => setStars(true),
                            catTrail: showCatTrail,
                            openOrders: () => setPanel('orders'),
                            showWelcome: (w) => setWelcome(w),
                            showSeason: (k) => setPopup({ kind: 'season', k }),
                            openLetter: (id) => { useFarm.setState((st) => ({ letters: { ...st.letters, [id]: st.letters[id] ?? { at: st.now() } } })); openLetter(id); },
                            replayBloom: () => { void bloom(); },
                            showIntro: () => showIntro(0),
                            showDeed: () => setDeed('view'),
                            setTutorial,
                            loadFail: () => { setReady(false); setLoadFail(true); },
                            elsewhere: fakeElsewhere,
                            toggleFps: () => setFps((v) => !v),
                        }}
                    />
                </Suspense>
            )}
            {stars && <StarSky onClose={() => { playClick(); setStars(false); }} />}
            {fishing && <FishingModal onClose={closeFishing} onCast={onCast} />}
            {voucher && <VoucherModal id={voucher} onClose={() => { playClick(); setVoucher(null); }} onUse={() => { useFarm.getState().useVoucher(voucher); sfx.chime(); }} />}
            {panel === 'mail' && <MailPanel onClose={() => setPanel(null)} onOpen={openLetter} onHeart={(n) => { sfx.heart(); showHeart(n); }} onBottle={(n) => { sfx.heart(); showBottle(n); }} />}
            {panel === 'book' && <BookPanel tab={bookTab} setTab={setBookTab} onClose={() => setPanel(null)} onClaimTask={onClaimTask} onBonus={onBonus} onClaimSeason={onClaimSeason} onClaimMedal={onClaimMedal} onRedeem={onRedeem} toast={toast} />}
            {popup?.kind === 'season' && <SeasonModal k={popup.k} onClose={() => { playClick(); setPopup(null); }} />}
            {showLevel && <LevelUpModal level={levelShown!} onClose={() => { playClick(); useFarm.getState().shiftLevelUp(); }} />}
            {deed && <Deed date={date} onDone={() => { playClick(); if (deed === 'intro') afterDeed(); else setDeed(null); }} />}
            <Dialog open={dialog.open} content={dialog.content} backdrop={4} skin="cream" />
            <div className="fm-toasts">{toasts.map((t) => <div key={t.id} className="fm-toast"><RichText text={t.text} /></div>)}</div>
            <div ref={fxLayer} className="fm-fx" />
            {fps && <FpsMeter />}
            <div ref={cursor} className={`fm-cursor ${panel || dialog.open || deed || showLevel || popup || fishing || voucher || stars || cheat ? 'off' : ''}`}><ToolIcon id={tool} /><span className="fm-cursor-hint">{TOOLS[tool].name}</span></div>
        </div>
        </PixelArtMode.Provider>
    );
}
