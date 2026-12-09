import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { today } from '../../core/dates';
import { QA_ENABLED, qaHas } from '../../core/qa';
import { FARM_DEV, FARM_SPEED, MIN, dayKey } from './clock';
import {
    ANIMALS, ANIMAL_ORDER, BUMPER, CORGI_FEED, CROPS, corgiLikes, NIGHT_BUGS, CROP_ORDER, DAILY_BONUS, DECOR, FERTILIZER, FISHING, GIFT_CODES, FISH_ORDER, FRIEND_BONUS, FRIEND_GIFTS, FRIEND_STEPS, ITEMS,
    LEVEL_HEARTS, MARKET_MULT, MAX_LEVEL, MEDALS, NPCS, SECRETS, ORDER_SLOTS, ORDER_WAIT_MS, PLOT_CELLS, PLOT_COSTS, START_PLOTS, STREAK_GIFTS, TASKS, TASKS_PER_DAY,
    TREE, VOUCHER_HEARTS, WEATHER_CHANCE, WINDMILL_FACTOR, taskReward, xpToNext,
    type AnimalKind, type CropId, type DecorId, type FishId, type ItemId, type NpcId, type ProductId, type NightBugId, type SecretId, type StreakGift, type GiftCodeReward, type TaskKind, type VoucherId,
} from './data';
import { TREE_TEXT } from './dialogue';
import { visitGiftReceipts, type VisitGiftReceipts } from './visitGifts';
import { SEASONS, dayWeather, seasonIndex, seasonOfCrop, seasonOfDecor, seededRand, yearDone, type DayWeather } from './seasons';

// Trạng thái nông trại — tự lưu vào localStorage. Mọi mốc thời gian tính bằng "giờ game" (ms) = Date.now() + clockOffset
// (clockOffset chỉ khác 0 khi thử nghiệm với ?farmdev — thời gian chạy nhanh hơn).
// ?cheat (chỉ dev / build QA) → dùng bản lưu riêng để thử bằng menu cheat, không đụng bản lưu thật
export const QA_SAVE = QA_ENABLED && qaHas('cheat');
export const SAVE_KEY = QA_SAVE ? 'kabigon.farm.qa' : 'kabigon.farm.v1';

// Menu cheat: ép kết quả ngẫu nhiên (chỉ dev / QA; bản phát cho bé luôn rỗng)
//   fish  : lần câu trúng tiếp theo ra đúng thứ này (dùng một lần) · market: món chợ phiên hôm nay
export const qaForce: { fish?: FishId | 'bottle' | 'miss'; market?: ItemId } = {};

// Menu cheat: nạp / xoá bản lưu sau khi tải lại trang (ghi trước khi store đọc bản lưu nên không bị ghi đè lại)
export const QA_PENDING = 'kabigon.qa.pending';
if (QA_ENABLED && typeof sessionStorage !== 'undefined') {
    try {
        const p = sessionStorage.getItem(QA_PENDING);
        if (p !== null) {
            sessionStorage.removeItem(QA_PENDING);
            if (p) localStorage.setItem(SAVE_KEY, p); else localStorage.removeItem(SAVE_KEY);
        }
    } catch { /* bỏ qua */ }
}

// ?farmreset → xoá tiến trình nông trại, chơi lại từ đầu (chỉ dev / build QA — bản phát cho bé không bao giờ xoá save)
if (qaHas('farmreset')) {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* bỏ qua */ }
}

export type PlotState = 'locked' | 'wild' | 'tilled' | 'planted' | 'withered';
export type Plot = {
    s: PlotState;
    crop?: CropId;
    at?: number; // lúc bắt đầu lớn
    ready?: number; // lúc chín
    left?: number; // số vụ còn lại (kể cả vụ đang lớn)
    regrow?: boolean; // đang ra quả lại (cây đã lớn sẵn)
    dry?: boolean;
    weeds?: number;
    bugs?: number;
    next?: number; // lúc phát sinh sự cố tiếp theo (cỏ / sâu / khô đất)
    events?: number; // số sự cố đã phát sinh trong vụ này (tối đa 2)
};
export type Animal = { id: number; kind: AnimalKind; fed?: number };
export type Order = { id: number; npc: NpcId; items: [ItemId, number][]; coins: number; xp: number; hearts: number; line: number };
export type OrderSlot = { order?: Order; wait?: number };
export type LetterId = 'intro' | 'firstHarvest' | 'firstOrder' | 'level3' | 'firstAnimal' | 'level5' | 'night' | 'level7' | 'rose' | 'allPlots' | 'level10' | 'tree6'
    | 'season2' | 'season3' | 'season4' | 'season5' | 'season6' | 'year1' | 'level15' | 'level20' | 'level30' | 'visit30' | 'visit100' | 'collector' | 'tree36';
export const LETTER_ORDER: LetterId[] = [
    'intro', 'firstHarvest', 'firstOrder', 'level3', 'firstAnimal', 'level5', 'night', 'level7', 'rose', 'allPlots', 'level10', 'tree6',
    'season2', 'level15', 'season3', 'visit30', 'season4', 'level20', 'season5', 'collector', 'visit100', 'season6', 'level30', 'tree36', 'year1',
];
// Thư mở theo ngày (mùng 6 mỗi tháng): mùa 2..6, rồi tròn 1 năm
const SEASON_LETTERS: LetterId[] = ['season2', 'season3', 'season4', 'season5', 'season6'];

export type DailyTask = { kind: TaskKind; n: number; done: number; claimed?: boolean };
export type Daily = { day: string; tasks: DailyTask[]; bonus?: boolean };

export type FarmSave = {
    v: 1;
    introSeen: boolean;
    tutorial: number; // bước hướng dẫn hiện tại; -1 = xong / bỏ qua
    coins: number;
    hearts: number;
    xp: number;
    level: number;
    plots: Plot[];
    items: Partial<Record<ItemId, number>>;
    fertilizer: number;
    animals: Animal[];
    decor: Partial<Record<DecorId, boolean>>;
    orders: OrderSlot[];
    tree: { picked: number; ready: boolean; lastDay?: string; drops: number; order?: number[] }; // order: lời nhắn (chỉ số TREE_TEXT.hearts) của từng trái đã hái
    letters: Partial<Record<LetterId, { at: number; read?: boolean }>>;
    stats: { harvests: number; orders: number; butterflies: number; crops: Partial<Record<CropId, number>>; products: Partial<Record<ProductId, number>> };
    daily?: Daily; // nhiệm vụ hôm nay
    login: { last?: string; streak: number; days: number }; // điểm danh: ngày ghé gần nhất, chuỗi ngày liên tiếp, tổng số ngày ghé
    seasonSeen: number; // mùa mới nhất bé đã xem lời chào mùa (-1 = chưa)
    seasonClaimed: number[]; // các mùa đã nhận thưởng mục tiêu
    medals: Partial<Record<ItemId, number>>; // bộ sưu tập: số mốc đã nhận của từng loại
    fishing: { day?: string; casts: number; bottles: number }; // số lần đã câu hôm nay, tổng số chai thư vớt được
    friends: Partial<Record<NpcId, { n: number; lvl: number }>>; // tình thân: số đơn đã giao, mức thân đã nhận quà
    vouchers: Partial<Record<VoucherId, { at: number; used?: number }>>; // phiếu hẹn hò đã đổi (used: lúc đã dùng ngoài đời)
    secrets: { found: Partial<Record<SecretId, number>>; cat: number }; // trứng màu: lúc tìm thấy lần đầu · số đơn có món Mèo Mun thích đã giao
    codes: Record<string, number>; // mã quà đã đổi: hash → lúc đổi
    seeds: Partial<Record<CropId, number>>; // hạt giống được tặng: gieo miễn phí, dùng trước khi trả xu
    visitGifts: VisitGiftReceipts;
    corgi?: { fedOn: string }; // ngày gần nhất bé cho Corgi ăn (dayKey). Không có = chưa cho ăn lần nào; trường tùy chọn để chữ ký bản lưu cũ không đổi
    clockOffset: number;
    lastSeen: number;
    helperDay?: string;
    music: boolean;
    nextId: number;
};

type Saved = FarmSave;

type Transient = {
    levelUps: number[]; // các cấp vừa lên — giao diện lần lượt chúc mừng
    inbox: LetterId[]; // thư mới tới — giao diện báo "có thư mới"
};

export type Fail = 'coins' | 'hearts' | 'level' | 'busy' | 'locked' | 'untilled' | 'wet' | 'nothing' | 'notRipe' | 'ripe' | 'noFert'
    | 'feed' | 'max' | 'owned' | 'today' | 'treeReady' | 'items' | 'hungry' | 'notReady' | 'season' | 'claimed' | 'notDone' | 'noPond' | 'noCasts' | 'badCode';
export type Result = {
    ok: true; xp?: number; coins?: number; hearts?: number; item?: [ItemId, number]; lost?: number; drops?: number; fertilizer?: number;
    friend?: { npc: NpcId; lvl: number }; // vừa lên mức thân với khách này
    catTrail?: boolean; // vừa đủ số đơn Mèo Mun thích → mèo dẫn bé tới chỗ giấu quà
    bottle?: number; // vớt được chai thư (số thứ tự lời nhắn)
    items?: Partial<Record<ItemId, number>>; // nông sản nhận được (mã quà)
    seeds?: Partial<Record<CropId, number>>; // hạt giống nhận được (mã quà)
    free?: boolean; // vừa gieo bằng hạt được tặng (không mất xu)
    double?: boolean; // hái được mùa: nông sản ×BUMPER.factor
}
    | { ok: false; why: Fail; left?: number; need?: [ItemId, number] };

type Actions = {
    now: () => number;
    tick: (realDtMs: number) => void;
    till: (i: number) => Result;
    plant: (i: number, crop: CropId) => Result;
    water: (i: number) => Result;
    clean: (i: number) => Result;
    fertilize: (i: number) => Result;
    harvest: (i: number) => Result;
    unlockPlot: (i: number) => Result;
    sell: (item: ItemId, n: number) => Result;
    buyFertilizer: (n: number) => Result;
    buyAnimal: (kind: AnimalKind) => Result;
    feedAnimal: (id: number) => Result;
    collectAnimal: (id: number) => Result;
    buyDecor: (id: DecorId) => Result;
    fulfillOrder: (slot: number) => Result;
    skipOrder: (slot: number) => void;
    waterTree: () => Result;
    pickHeart: () => Result;
    catchButterfly: (gold: boolean) => Result;
    catchNightBug: (kind: NightBugId) => Result;
    helperWater: () => number;
    checkIn: () => { visits: number; gift: StreakGift } | null;
    claimTask: (k: number) => Result;
    claimDailyBonus: () => Result;
    claimSeason: (k: number) => Result;
    claimMedal: (item: ItemId) => Result;
    setSeasonSeen: (k: number) => void;
    cast: (quality: 'perfect' | 'good' | 'miss') => Result;
    claimVoucher: (id: VoucherId) => Result;
    useVoucher: (id: VoucherId) => void;
    findSecret: (id: SecretId) => boolean; // true = lần đầu tìm thấy
    openCatStash: () => Result;
    feedCorgi: (item: ItemId) => Result; // mỗi ngày một lần, món Corgi thích lấy từ Kho → 1 tim
    redeemCode: (hash: string, online?: GiftCodeReward) => Result; // hash từ giftCode.hashCode; online = quà anh tạo trên máy chủ (đã lọc)
    finishIntro: () => void;
    setTutorial: (step: number) => void;
    unlockLetter: (id: LetterId) => void;
    readLetter: (id: LetterId) => void;
    shiftLevelUp: () => void;
    shiftInbox: () => void;
    setMusic: (on: boolean) => void;
};

export type FarmState = Saved & Transient & Actions;

const ok = (r: Omit<Extract<Result, { ok: true }>, 'ok'> = {}): Result => ({ ok: true, ...r });
const addItems = <K extends ItemId>(have: Partial<Record<K, number>>, add: Partial<Record<K, number>>): Partial<Record<K, number>> => {
    const out = { ...have };
    for (const [id, n] of Object.entries(add) as [K, number][]) if (n > 0) out[id] = (out[id] ?? 0) + n;
    return out;
};
const fail = (why: Fail, extra: { left?: number; need?: [ItemId, number] } = {}): Result => ({ ok: false, why, ...extra });
const rand = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

// Khoảng cách tới sự cố tiếp theo (cỏ / sâu / khô đất) — tính theo thời gian lớn của cây
const eventGap = (growMs: number) => growMs * (0.25 + Math.random() * 0.35) + 10_000;

// Phát sinh sự cố tới thời điểm t (chạy bù cả lúc bé thoát game). Chỉ khi cây đang lớn, tối đa 2 sự cố / vụ.
function spawnEvents(q: Plot, t: number, scarecrow: boolean, rain = false) {
    while (q.next !== undefined && q.next <= t) {
        if (q.ready === undefined || q.at === undefined || q.next >= q.ready || (q.events ?? 0) >= 2) { q.next = undefined; break; }
        const grow = q.ready - q.at;
        const frac = (q.next - q.at) / grow;
        const opts: ('weed' | 'bug' | 'dry')[] = [];
        if ((q.weeds ?? 0) < 2) opts.push('weed', 'weed');
        // sâu chỉ bò lên khi cây đã có lá; có bù nhìn thì sâu ít ghé hẳn
        if ((q.bugs ?? 0) < 2 && (frac > 0.4 || q.regrow) && !(scarecrow && Math.random() < 0.65)) opts.push('bug');
        if (!q.dry && !rain) opts.push('dry');
        if (opts.length) {
            const k = pick(opts);
            if (k === 'weed') q.weeds = (q.weeds ?? 0) + 1;
            else if (k === 'bug') q.bugs = (q.bugs ?? 0) + 1;
            else q.dry = true;
            q.events = (q.events ?? 0) + 1;
        }
        q.next = q.next + eventGap(grow);
    }
}

// ---------------- Đơn hàng ----------------
// Cây đã gieo được chưa: đủ cấp và đã tới mùa của nó
export function cropOpen(c: CropId, level: number, season = seasonIndex()) {
    return CROPS[c].level <= level && (seasonOfCrop(c) ?? 0) <= season;
}
export const decorOpen = (d: DecorId, level: number, season = seasonIndex()) => DECOR[d].level <= level && (seasonOfDecor(d) ?? 0) <= season;

function availableItems(s: Pick<Saved, 'level' | 'animals'> & { decor?: Saved['decor'] }): ItemId[] {
    const list: ItemId[] = CROP_ORDER.filter((c) => cropOpen(c, s.level));
    for (const a of ANIMAL_ORDER) if (s.animals.some((x) => x.kind === a)) list.push(ANIMALS[a].product);
    if (s.decor?.pond) list.push('perch', 'carp');
    return list;
}

function qtyFor(item: ItemId, big: boolean) {
    if ((FISH_ORDER as ItemId[]).includes(item)) return big ? 2 : 1; // cá mỗi ngày câu được ít
    const p = ITEMS[item].price;
    const n = p <= 10 ? rand(3, 6) : p <= 30 ? rand(2, 4) : p <= 80 ? rand(1, 3) : rand(1, 2);
    return big ? n * 2 : n;
}

// avoid: khách đang có đơn ở các ô khác (tránh 2 đơn cùng một khách)
export function makeOrder(s: Pick<Saved, 'level' | 'animals'> & { decor?: Saved['decor']; friends?: Saved['friends'] }, id: number, avoid: NpcId[] = []): Order {
    const avail = availableItems(s);
    const types = s.level <= 2 ? 1 : s.level <= 5 ? rand(1, 2) : rand(1, 3);
    const r = Math.random();
    const corgiLikes = NPCS.corgi.likes.filter((i) => avail.includes(i));
    const regulars = (['bear', 'rabbit', 'cat', 'duck'] as const).filter((n) => !avoid.includes(n));
    const npc: NpcId = s.level >= 3 && r < 0.1 && !avoid.includes('kabigon') ? 'kabigon'
        : corgiLikes.length && r < 0.25 && !avoid.includes('corgi') ? 'corgi'
            : pick(regulars.length ? regulars : (['bear', 'rabbit', 'cat', 'duck'] as const));
    const sc = SEASONS[seasonIndex()].crop;
    const likes = [...NPCS[npc].likes, sc].filter((i) => avail.includes(i)); // khách nào cũng thích cây của mùa
    const chosen: ItemId[] = [];
    while (chosen.length < Math.min(npc === 'kabigon' ? Math.min(types, 2) : types, avail.length)) {
        const fresh = (arr: ItemId[]) => arr.filter((i) => !chosen.includes(i));
        const pool = likes.length && Math.random() < 0.75 && fresh(likes).length ? fresh(likes) : fresh(avail);
        chosen.push(pick(pool));
    }
    const big = npc === 'kabigon';
    const items = chosen.map((i): [ItemId, number] => [i, qtyFor(i, big)]);
    const value = items.reduce((v, [i, n]) => v + n * ITEMS[i].price, 0);
    const xp = items.reduce((v, [i, n]) => v + n * ITEMS[i].xp, 0);
    return {
        id, npc, items,
        coins: Math.round((value * (big ? 1.8 : 1.5) * (1 + (s.friends?.[npc]?.lvl ?? 0) * FRIEND_BONUS) + 10) / 5) * 5,
        xp: Math.round(xp * 1.2) + 4,
        hearts: npc === 'kabigon' ? 2 : npc === 'corgi' ? 1 : Math.random() < 0.12 ? 1 : 0,
        line: rand(0, 2),
    };
}

// Đơn đầu tiên trong phần hướng dẫn: Bác Gấu cần đúng 3 củ cải bé vừa thu hoạch
const FIRST_ORDER: Order = { id: 0, npc: 'bear', items: [['radish', 3]], coins: 30, xp: 6, hearts: 1, line: 0 };

// ---------------- Trạng thái ban đầu ----------------
function initial(now: number): Saved {
    const plots: Plot[] = PLOT_CELLS.map((_, i) => ({ s: i < START_PLOTS ? 'wild' : 'locked' }));
    // ô giữa có sẵn củ cải chín (để thu hoạch ngay), hai ô đã xới
    plots[1] = { s: 'planted', crop: 'radish', at: now - 2 * MIN, ready: now - MIN, left: 1, dry: false, weeds: 0, bugs: 0, events: 2 };
    plots[2] = { s: 'tilled' };
    plots[4] = { s: 'tilled' };
    const base = { level: 1, animals: [] as Animal[] };
    const o1 = makeOrder(base, 1, ['bear']);
    const o2 = makeOrder(base, 2, ['bear', o1.npc]);
    return {
        v: 1, introSeen: false, tutorial: 0,
        coins: 120, hearts: 0, xp: 0, level: 1,
        plots, items: {}, fertilizer: FERTILIZER.start, animals: [], decor: {},
        orders: [{ order: FIRST_ORDER }, { order: o1 }, { order: o2 }],
        tree: { picked: 0, ready: false, drops: 0 },
        letters: {},
        stats: { harvests: 0, orders: 0, butterflies: 0, crops: {}, products: {} },
        login: { streak: 0, days: 0 }, seasonSeen: -1, seasonClaimed: [], medals: {},
        fishing: { casts: 0, bottles: 0 }, friends: {}, vouchers: {}, secrets: { found: {}, cat: 0 }, codes: {}, seeds: {}, visitGifts: {},
        clockOffset: 0, lastSeen: now, music: true, nextId: 3,
    };
}

// Dữ liệu cũ / thiếu trường → bổ sung cho đủ (để sau này thêm tính năng không làm hỏng tiến trình cũ)
function sanitize(s: Saved): Saved {
    const plots = PLOT_CELLS.map((_, i) => s.plots?.[i] ?? { s: (i < START_PLOTS ? 'wild' : 'locked') as PlotState });
    const orders = Array.from({ length: ORDER_SLOTS }, (_, i) => s.orders?.[i] ?? { wait: 0 });
    return {
        ...s,
        plots,
        orders,
        items: s.items ?? {},
        animals: s.animals ?? [],
        decor: s.decor ?? {},
        tree: { picked: 0, ready: false, drops: 0, ...(s.tree as Partial<Saved['tree']> | undefined) },
        letters: s.letters ?? {},
        stats: { harvests: 0, orders: 0, butterflies: 0, crops: {}, products: {}, ...(s.stats as Partial<Saved['stats']> | undefined) },
        login: { streak: 0, days: 0, ...(s.login as Partial<Saved['login']> | undefined) },
        seasonSeen: s.seasonSeen ?? -1,
        seasonClaimed: s.seasonClaimed ?? [],
        medals: s.medals ?? {},
        fishing: { casts: 0, bottles: 0, ...(s.fishing as Partial<Saved['fishing']> | undefined) },
        friends: s.friends ?? {},
        vouchers: s.vouchers ?? {},
        secrets: { found: {}, cat: 0, ...(s.secrets as Partial<Saved['secrets']> | undefined) },
        codes: s.codes ?? {},
        seeds: s.seeds ?? {},
        visitGifts: visitGiftReceipts(s.visitGifts),
        corgi: typeof s.corgi?.fedOn === 'string' ? { fedOn: s.corgi.fedOn } : undefined,
        clockOffset: s.clockOffset ?? 0,
    };
}

// Thư mới mở theo cột mốc
function lettersDue(s: Saved): LetterId[] {
    const due: [LetterId, boolean][] = [
        ['firstHarvest', s.stats.harvests >= 1],
        ['firstOrder', s.stats.orders >= 1],
        ['level3', s.level >= 3],
        ['firstAnimal', s.animals.length >= 1],
        ['level5', s.level >= 5],
        ['level7', s.level >= 7],
        ['rose', (s.stats.crops.rose ?? 0) >= 1],
        ['allPlots', s.plots.every((p) => p.s !== 'locked')],
        ['level10', s.level >= 10],
        ['tree6', s.tree.picked >= TREE.hearts],
        ['level15', s.level >= 15],
        ['level20', s.level >= 20],
        ['level30', s.level >= 30],
        ['visit30', s.login.days >= 30],
        ['visit100', s.login.days >= 100],
        ['collector', CROP_ORDER.every((c) => (s.stats.crops[c] ?? 0) > 0)],
        ['tree36', s.tree.picked >= TREE.total],
        ...SEASON_LETTERS.map((id, k): [LetterId, boolean] => [id, seasonIndex() >= k + 1]),
        ['year1', yearDone()],
    ];
    return due.filter(([id, cond]) => cond && !s.letters[id]).map(([id]) => id);
}

// ---------------- Nhiệm vụ hằng ngày ----------------
export function makeDaily(day: string, s: Pick<Saved, 'level' | 'animals'> & { decor?: Saved['decor'] }): Daily {
    const r = seededRand(day);
    const sc = SEASONS[seasonIndex()].crop;
    const kinds = (Object.keys(TASKS) as TaskKind[]).filter((k) => {
        if (TASKS[k].needs === 'animals' && !s.animals.length) return false;
        if (TASKS[k].needs === 'pond' && !s.decor?.pond) return false;
        if (k === 'season' && !cropOpen(sc, s.level)) return false;
        if (k === 'order' && s.level < 2) return false;
        return true;
    });
    const tasks: DailyTask[] = [];
    while (tasks.length < TASKS_PER_DAY && kinds.length) {
        const kind = kinds.splice(Math.floor(r() * kinds.length), 1)[0];
        const [a, b] = TASKS[kind].n;
        tasks.push({ kind, n: a + Math.floor(r() * (b - a + 1)), done: 0 });
    }
    return { day, tasks };
}

// Nhiệm vụ của hôm nay (tạo mới nếu đã qua ngày)
const dailyOf = (s: Saved): Daily => (s.daily && s.daily.day === dayKey() ? s.daily : makeDaily(dayKey(), s));

// Cộng tiến độ nhiệm vụ: trả về daily mới (để gộp vào patch)
function bump(s: Saved, kind: TaskKind, by = 1): Daily {
    const d = dailyOf(s);
    if (!d.tasks.some((t) => t.kind === kind)) return d;
    return { ...d, tasks: d.tasks.map((t) => (t.kind === kind ? { ...t, done: Math.min(t.n, t.done + by) } : t)) };
}

// Thời tiết hôm nay
export const weatherToday = (): DayWeather => dayWeather(dayKey(), seasonIndex(), WEATHER_CHANCE);

// Chợ phiên: món bán giá gấp đôi hôm nay (chọn trong các món bé làm ra được)
export function marketDeal(s: Pick<Saved, 'level' | 'animals' | 'decor'>): ItemId {
    if (QA_ENABLED && qaForce.market) return qaForce.market;
    const list = availableItems(s).filter((i) => i !== 'radish');
    return list[Math.floor(seededRand(`market-${dayKey()}`)() * list.length)] ?? 'carrot';
}
export const sellPrice = (s: Pick<Saved, 'level' | 'animals' | 'decor'>, item: ItemId) => ITEMS[item].price * (marketDeal(s) === item ? MARKET_MULT : 1);

// Câu cá: số lần còn lại hôm nay
export const castsLeft = (s: Pick<Saved, 'fishing'>) => (s.fishing.day === dayKey() ? Math.max(0, FISHING.casts - s.fishing.casts) : FISHING.casts);

// Mức thân với một khách theo số đơn đã giao
export const friendLevel = (n: number) => FRIEND_STEPS.filter((k) => n >= k).length;

// Số trái tim Cây Thương Thương cho phép tới mùa hiện tại (mùa 1: 6, mỗi mùa sau thêm 6)
export const treeCap = (season = seasonIndex()) => Math.min(TREE.total, TREE.perSeason * (season + 1));

// ---------------- Lời nhắn trong trái tim ----------------
// Bản lưu cũ chưa có order: trái thứ k mang lời nhắn thứ k
export const heartOrder = (t: Pick<Saved['tree'], 'picked' | 'order'>) => Array.from({ length: t.picked }, (_, k) => t.order?.[k] ?? k);
/** Lời nhắn cho trái tim kế tiếp: lời nhắn đầu tiên chưa đọc trong 6 lời của mùa đó mà đã tới ngày (lời gắn ngày như Valentine, 8/3 đợi đúng ngày) */
export function nextHeartMessage(order: number[], picked: number, day = dayKey()): number {
    const block = Math.floor(picked / TREE.perSeason) * TREE.perSeason;
    const all = TREE_TEXT.hearts;
    const free = (k: number) => k < all.length && !order.includes(k);
    for (let k = block; k < block + TREE.perSeason; k++) {
        const from = (all[k] as { from?: string } | undefined)?.from;
        if (free(k) && (!from || from <= day)) return k;
    }
    for (let k = block; k < block + TREE.perSeason; k++) if (free(k)) return k; // còn toàn lời gắn ngày chưa tới: lấy lời sớm nhất
    for (let k = 0; k < all.length; k++) if (free(k)) return k;
    return Math.min(picked, all.length - 1);
}
/** Lời nhắn của trái tim thứ n (1..) bé đã hái */
export const heartMessageOf = (t: Pick<Saved['tree'], 'picked' | 'order'>, n: number) => TREE_TEXT.hearts[t.order?.[n - 1] ?? n - 1] ?? TREE_TEXT.hearts[TREE_TEXT.hearts.length - 1];

// Số mốc bộ sưu tập đang chờ nhận của một loại
export function medalReady(s: Pick<Saved, 'stats' | 'medals'>, item: ItemId) {
    const have = (s.stats.crops as Record<string, number>)[item] ?? (s.stats.products as Record<string, number>)[item] ?? 0;
    const tier = s.medals[item] ?? 0;
    return tier < MEDALS.length && have >= MEDALS[tier].n;
}

export const useFarm = create<FarmState>()(
    persist(
        (set, get) => {
            const now = () => Date.now() + get().clockOffset;

            // Áp dụng thay đổi + kinh nghiệm (lên cấp nếu đủ) + mở thư theo cột mốc
            const commit = (patch: Partial<FarmState>, xp = 0) => {
                const s = { ...get(), ...patch };
                if (xp > 0) {
                    let { level, xp: total, hearts } = s;
                    total += xp;
                    const ups = [...s.levelUps];
                    while (level < MAX_LEVEL && total >= xpToNext(level)) {
                        total -= xpToNext(level);
                        level++;
                        hearts += LEVEL_HEARTS;
                        ups.push(level);
                    }
                    if (level >= MAX_LEVEL) total = Math.min(total, xpToNext(level) - 1);
                    Object.assign(patch, { level, xp: total, hearts, levelUps: ups });
                    Object.assign(s, patch);
                }
                const due = lettersDue(s);
                if (due.length) {
                    const t = now();
                    const letters = { ...s.letters };
                    due.forEach((id) => { letters[id] = { at: t }; });
                    Object.assign(patch, { letters, inbox: [...s.inbox, ...due] });
                }
                set(patch);
            };

            const setPlot = (i: number, p: Plot) => get().plots.map((q, j) => (j === i ? p : q));

            return {
                ...initial(Date.now()),
                levelUps: [],
                inbox: [],
                now,

                tick: (realDt) => {
                    const s = get();
                    const patch: Partial<FarmState> = {};
                    if (FARM_SPEED > 1) patch.clockOffset = s.clockOffset + realDt * (FARM_SPEED - 1);
                    const t = Date.now() + (patch.clockOffset ?? s.clockOffset);
                    let changed = false;
                    const rain = weatherToday() === 'rain';
                    const plots = s.plots.map((p) => {
                        if (p.s !== 'planted') return p;
                        if (rain && p.dry) { changed = true; return { ...p, dry: false }; } // trời mưa tự tưới
                        if (p.next === undefined || p.next > t) return p;
                        const q = { ...p };
                        // lúc bé đi vắng: chỉ phát sinh tối đa 1 việc nhỏ mỗi ô (khỏi bị phạt vì không vào game)
                        if (t - p.next > 60_000) { q.events = Math.max(q.events ?? 0, 1); }
                        spawnEvents(q, t, !!s.decor.scarecrow, rain);
                        changed = true;
                        return q;
                    });
                    if (changed) patch.plots = plots;
                    if (s.orders.some((o) => !o.order && (o.wait ?? 0) <= t)) {
                        let id = s.nextId;
                        const orders = [...s.orders];
                        orders.forEach((o, k) => {
                            if (o.order || (o.wait ?? 0) > t) return;
                            const avoid = orders.flatMap((x) => (x.order ? [x.order.npc] : []));
                            orders[k] = { order: makeOrder(s, id++, avoid) };
                        });
                        patch.orders = orders;
                        patch.nextId = id;
                    }
                    if (!s.daily || s.daily.day !== dayKey()) patch.daily = makeDaily(dayKey(), s);
                    if (t - s.lastSeen > 15_000 || t < s.lastSeen) patch.lastSeen = t;
                    if (Object.keys(patch).length) set(patch);
                },

                till: (i) => {
                    const p = get().plots[i];
                    if (p.s !== 'wild' && p.s !== 'withered') return fail(p.s === 'planted' ? 'busy' : p.s === 'locked' ? 'locked' : 'nothing');
                    commit({ plots: setPlot(i, { s: 'tilled' }) }, 1);
                    return ok({ xp: 1 });
                },

                plant: (i, crop) => {
                    const s = get(), p = s.plots[i], c = CROPS[crop];
                    if (p.s === 'locked') return fail('locked');
                    if (p.s === 'planted') return fail('busy');
                    if (p.s !== 'tilled') return fail('untilled');
                    if (s.level < c.level) return fail('level');
                    if (!cropOpen(crop, s.level)) return fail('season');
                    const free = (s.seeds[crop] ?? 0) > 0; // hạt được tặng dùng trước
                    if (!free && s.coins < c.seed) return fail('coins');
                    const t = now();
                    const grow = growMinutes(crop, !!s.decor.windmill) * MIN;
                    commit({
                        plots: setPlot(i, { s: 'planted', crop, at: t, ready: t + grow, left: c.harvests, dry: true, weeds: 0, bugs: 0, events: 0, next: t + eventGap(grow) }),
                        ...(free ? { seeds: { ...s.seeds, [crop]: s.seeds[crop]! - 1 } } : { coins: s.coins - c.seed }),
                        daily: bump(s, 'plant'),
                    }, 1);
                    return free ? ok({ xp: 1, free: true }) : ok({ xp: 1, coins: -c.seed });
                },

                water: (i) => {
                    const p = get().plots[i];
                    if (p.s !== 'planted' || p.ready === undefined) return fail('nothing');
                    if (!p.dry) return fail('wet');
                    // tưới không rút thời gian (thời gian ghi trên thẻ hạt là thời gian thật); để khô tới lúc hái thì hụt 1 nông sản
                    commit({ plots: setPlot(i, { ...p, dry: false }), daily: bump(get(), 'water') }, 1);
                    return ok({ xp: 1 });
                },

                clean: (i) => {
                    const p = get().plots[i];
                    const n = (p.weeds ?? 0) + (p.bugs ?? 0);
                    if (p.s !== 'planted' || n === 0) return fail('nothing');
                    commit({ plots: setPlot(i, { ...p, weeds: 0, bugs: 0 }), daily: bump(get(), 'clean', n) }, 2 * n);
                    return ok({ xp: 2 * n });
                },

                fertilize: (i) => {
                    const s = get(), p = s.plots[i];
                    if (p.s !== 'planted' || p.ready === undefined) return fail('nothing');
                    if (s.fertilizer <= 0) return fail('noFert');
                    const t = now();
                    if (t >= p.ready) return fail('ripe');
                    const ready = t + (p.ready - t) * FERTILIZER.factor;
                    commit({ plots: setPlot(i, { ...p, ready, next: p.next !== undefined && p.next < ready ? p.next : undefined }), fertilizer: s.fertilizer - 1 }, 1);
                    return ok({ xp: 1 });
                },

                harvest: (i) => {
                    const s = get(), p = s.plots[i];
                    if (p.s !== 'planted' || !p.crop || p.ready === undefined) return fail('nothing');
                    const t = now();
                    if (t < p.ready) return fail('notRipe', { left: p.ready - t });
                    const c = CROPS[p.crop];
                    const penalty = (p.weeds ?? 0) + (p.bugs ?? 0) + (p.dry ? 1 : 0);
                    const kept = Math.max(Math.ceil(c.yield * 0.8), c.yield - penalty);
                    const double = Math.random() < BUMPER.chance; // được mùa
                    const n = double ? kept * BUMPER.factor : kept;
                    const left = (p.left ?? 1) - 1;
                    let next: Plot;
                    if (left > 0 && c.regrowMin) {
                        const grow = growMinutes(p.crop, !!s.decor.windmill, true) * MIN;
                        next = { s: 'planted', crop: p.crop, at: t, ready: t + grow, left, regrow: true, dry: false, weeds: 0, bugs: 0, events: 0, next: t + eventGap(grow) };
                    } else next = { s: 'withered', crop: p.crop };
                    commit({
                        plots: setPlot(i, next),
                        items: { ...s.items, [p.crop]: (s.items[p.crop] ?? 0) + n },
                        stats: { ...s.stats, harvests: s.stats.harvests + 1, crops: { ...s.stats.crops, [p.crop]: (s.stats.crops[p.crop] ?? 0) + n } },
                        daily: (() => { const d = bump(s, 'harvest'); return p.crop === SEASONS[seasonIndex()].crop ? bump({ ...s, daily: d }, 'season') : d; })(),
                    }, c.xp);
                    return ok({ xp: c.xp, item: [p.crop, n], lost: c.yield - kept, ...(double ? { double: true } : {}) });
                },

                unlockPlot: (i) => {
                    const s = get();
                    const first = s.plots.findIndex((p) => p.s === 'locked');
                    if (first < 0 || i !== first) return fail('locked');
                    const cost = PLOT_COSTS[i - START_PLOTS];
                    if (s.level < cost.level) return fail('level');
                    if (s.coins < cost.coins) return fail('coins');
                    commit({ plots: setPlot(i, { s: 'wild' }), coins: s.coins - cost.coins }, 5);
                    return ok({ xp: 5, coins: -cost.coins });
                },

                sell: (item, n) => {
                    const s = get();
                    const have = s.items[item] ?? 0;
                    const k = Math.min(n, have);
                    if (k <= 0) return fail('items');
                    const coins = k * sellPrice(s, item);
                    commit({ items: { ...s.items, [item]: have - k }, coins: s.coins + coins });
                    return ok({ coins });
                },

                buyFertilizer: (n) => {
                    const s = get();
                    if (s.level < FERTILIZER.level) return fail('level');
                    const cost = n * FERTILIZER.price;
                    if (s.coins < cost) return fail('coins');
                    commit({ fertilizer: s.fertilizer + n, coins: s.coins - cost });
                    return ok({ coins: -cost });
                },

                buyAnimal: (kind) => {
                    const s = get(), a = ANIMALS[kind];
                    if (s.level < a.level) return fail('level');
                    if (s.animals.filter((x) => x.kind === kind).length >= a.max) return fail('max');
                    if (s.coins < a.price) return fail('coins');
                    commit({ animals: [...s.animals, { id: s.nextId, kind }], nextId: s.nextId + 1, coins: s.coins - a.price }, 5);
                    return ok({ xp: 5, coins: -a.price });
                },

                feedAnimal: (id) => {
                    const s = get();
                    const a = s.animals.find((x) => x.id === id);
                    if (!a) return fail('nothing');
                    if (a.fed !== undefined) return fail('busy');
                    const { item, n } = ANIMALS[a.kind].feed;
                    if ((s.items[item] ?? 0) < n) return fail('feed', { need: [item, n] });
                    commit({
                        items: { ...s.items, [item]: (s.items[item] ?? 0) - n },
                        animals: s.animals.map((x) => (x.id === id ? { ...x, fed: now() } : x)),
                        daily: bump(s, 'feed'),
                    }, 1);
                    return ok({ xp: 1 });
                },

                collectAnimal: (id) => {
                    const s = get();
                    const a = s.animals.find((x) => x.id === id);
                    if (!a) return fail('nothing');
                    if (a.fed === undefined) return fail('hungry');
                    const def = ANIMALS[a.kind];
                    const left = a.fed + def.produceMin * MIN - now();
                    if (left > 0) return fail('notReady', { left });
                    commit({
                        items: { ...s.items, [def.product]: (s.items[def.product] ?? 0) + 1 },
                        animals: s.animals.map((x) => (x.id === id ? { id: x.id, kind: x.kind } : x)),
                        stats: { ...s.stats, products: { ...s.stats.products, [def.product]: (s.stats.products[def.product] ?? 0) + 1 } },
                    }, def.xp);
                    return ok({ xp: def.xp, item: [def.product, 1] });
                },

                buyDecor: (id) => {
                    const s = get(), d = DECOR[id];
                    if (s.decor[id]) return fail('owned');
                    if (s.level < d.level) return fail('level');
                    if (!decorOpen(id, s.level)) return fail('season');
                    if (d.price && s.coins < d.price) return fail('coins');
                    if (d.hearts && s.hearts < d.hearts) return fail('hearts');
                    commit({ decor: { ...s.decor, [id]: true }, coins: s.coins - (d.price ?? 0), hearts: s.hearts - (d.hearts ?? 0) }, 5);
                    return ok({ xp: 5 });
                },

                fulfillOrder: (slot) => {
                    const s = get(), o = s.orders[slot]?.order;
                    if (!o) return fail('nothing');
                    const missing = o.items.find(([i, n]) => (s.items[i] ?? 0) < n);
                    if (missing) return fail('items', { need: missing });
                    const items = { ...s.items };
                    o.items.forEach(([i, n]) => { items[i] = (items[i] ?? 0) - n; });
                    const fr = s.friends[o.npc] ?? { n: 0, lvl: 0 };
                    const lvl = friendLevel(fr.n + 1);
                    const up = lvl > fr.lvl ? FRIEND_GIFTS[lvl - 1] : null;
                    // trứng màu: đơn của Mèo Mun có món mèo thích
                    const treat = o.npc === 'cat' && o.items.some(([i]) => NPCS.cat.likes.includes(i));
                    const cat = s.secrets.cat + (treat ? 1 : 0);
                    commit({
                        items,
                        friends: { ...s.friends, [o.npc]: { n: fr.n + 1, lvl } },
                        fertilizer: s.fertilizer + (up?.fertilizer ?? 0),
                        coins: s.coins + o.coins + (up?.coins ?? 0),
                        hearts: s.hearts + o.hearts + (up?.hearts ?? 0),
                        orders: s.orders.map((x, j) => (j === slot ? { wait: now() + ORDER_WAIT_MS } : x)),
                        stats: { ...s.stats, orders: s.stats.orders + 1 },
                        daily: bump(s, 'order'),
                        secrets: { ...s.secrets, cat },
                    }, o.xp);
                    return ok({
                        xp: o.xp, coins: o.coins, hearts: o.hearts, ...(up ? { friend: { npc: o.npc, lvl } } : {}),
                        ...(treat && cat === SECRETS.catTreats && !s.secrets.found.cat ? { catTrail: true } : {}),
                    });
                },

                skipOrder: (slot) => {
                    set({ orders: get().orders.map((x, j) => (j === slot ? { wait: now() + ORDER_WAIT_MS } : x)) });
                },

                waterTree: () => {
                    const s = get();
                    const day = dayKey();
                    if (s.tree.ready) return fail('treeReady');
                    if (!FARM_DEV && s.tree.lastDay === day) return fail('today');
                    const daily = bump(s, 'water');
                    // 6 trái tim đầu: mỗi ngày tưới là ra một trái
                    if (s.tree.picked < TREE.hearts) {
                        commit({ tree: { ...s.tree, lastDay: day, ready: true }, daily }, TREE.waterXp);
                        return ok({ xp: TREE.waterXp, hearts: 0 });
                    }
                    // từ mùa 2: tưới đủ TREE.drops ngày thì ra trái tim mới (tối đa 6 trái mỗi mùa)
                    if (s.tree.picked < treeCap()) {
                        const drops = s.tree.drops + 1;
                        const ready = drops >= TREE.drops;
                        commit({ tree: { ...s.tree, lastDay: day, ready, drops: ready ? 0 : drops }, daily }, TREE.waterXp);
                        return ok({ xp: TREE.waterXp, hearts: 0, drops: ready ? 0 : drops });
                    }
                    // đã hái hết trái tim của mùa này: mỗi lần tưới được thưởng 1 tim
                    commit({ tree: { ...s.tree, lastDay: day }, hearts: s.hearts + 1, daily }, TREE.waterXp);
                    return ok({ xp: TREE.waterXp, hearts: 1 });
                },

                pickHeart: () => {
                    const s = get();
                    if (!s.tree.ready) return fail('nothing');
                    const order = heartOrder(s.tree);
                    order.push(nextHeartMessage(order, s.tree.picked));
                    commit({ tree: { ...s.tree, ready: false, picked: s.tree.picked + 1, order }, hearts: s.hearts + 1 });
                    return ok({ hearts: 1 });
                },

                // Bướm vàng: hay cho tim, xu nhiều hơn · bướm thường: ít xu
                catchButterfly: (gold) => {
                    const s = get();
                    const stats = { ...s.stats, butterflies: s.stats.butterflies + 1 };
                    const daily = bump(s, 'butterfly');
                    if (Math.random() < (gold ? 0.35 : 0.08)) { commit({ hearts: s.hearts + 1, stats, daily }, 2); return ok({ hearts: 1, xp: 2 }); }
                    const coins = gold ? rand(15, 25 + s.level * 5) : rand(6, 12 + s.level * 2);
                    commit({ coins: s.coins + coins, stats, daily }, gold ? 3 : 1);
                    return ok({ coins, xp: gold ? 3 : 1 });
                },

                // Côn trùng đêm: xu theo loại (+ cấp), bướm sao có khi cho tim · tính vào nhiệm vụ bắt bướm
                catchNightBug: (kind) => {
                    const s = get(), b = NIGHT_BUGS[kind];
                    const daily = bump(s, 'butterfly');
                    if (b.heart && Math.random() < b.heart) { commit({ hearts: s.hearts + 1, daily }, b.xp); return ok({ hearts: 1, xp: b.xp }); }
                    const coins = rand(b.coins[0], b.coins[1] + s.level);
                    commit({ coins: s.coins + coins, daily }, b.xp);
                    return ok({ coins, xp: b.xp });
                },

                // Lúc bé đi vắng lâu: anh "ghé" tưới giùm những ô đang khô (mỗi ngày một lần)
                helperWater: () => {
                    const s = get();
                    const day = dayKey();
                    if (s.helperDay === day) return 0;
                    let n = 0;
                    const plots = s.plots.map((p) => (p.s === 'planted' && p.dry ? (n++, { ...p, dry: false }) : p));
                    if (n) set({ plots, helperDay: day });
                    return n;
                },

                // Quà ghé thăm: lần đầu mở game trong ngày → quà theo TỔNG số ngày đã ghé (vòng 7 lần ghé).
                // Không tính "liên tiếp": bỏ vài ngày cũng không mất gì (null nếu hôm nay đã nhận).
                // login.streak vẫn ghi lại cho tương thích với bản lưu cũ, giao diện không dùng nữa.
                checkIn: () => {
                    const s = get();
                    const day = dayKey();
                    if (s.login.last === day) return null;
                    const t = today();
                    const yesterday = dayKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1));
                    const streak = s.login.last === yesterday ? s.login.streak + 1 : 1;
                    const visits = s.login.days + 1;
                    const gift = STREAK_GIFTS[(visits - 1) % STREAK_GIFTS.length];
                    commit({
                        login: { last: day, streak, days: visits },
                        coins: s.coins + (gift.coins ?? 0),
                        hearts: s.hearts + (gift.hearts ?? 0),
                        fertilizer: s.fertilizer + (gift.fertilizer ?? 0),
                    });
                    return { visits, gift };
                },

                claimTask: (k) => {
                    const s = get();
                    const d = dailyOf(s);
                    const task = d.tasks[k];
                    if (!task) return fail('nothing');
                    if (task.claimed) return fail('claimed');
                    if (task.done < task.n) return fail('notDone');
                    const r = taskReward(s.level);
                    commit({ daily: { ...d, tasks: d.tasks.map((x, j) => (j === k ? { ...x, claimed: true } : x)) }, coins: s.coins + r.coins }, r.xp);
                    return ok({ coins: r.coins, xp: r.xp });
                },

                claimDailyBonus: () => {
                    const s = get();
                    const d = dailyOf(s);
                    if (d.bonus) return fail('claimed');
                    if (!d.tasks.every((t) => t.claimed)) return fail('notDone');
                    commit({ daily: { ...d, bonus: true }, hearts: s.hearts + DAILY_BONUS.hearts, fertilizer: s.fertilizer + DAILY_BONUS.fertilizer });
                    return ok({ hearts: DAILY_BONUS.hearts, fertilizer: DAILY_BONUS.fertilizer });
                },

                // Mục tiêu mùa: thu hoạch đủ cây của mùa đó (nhận lúc nào cũng được, kể cả khi đã qua mùa)
                claimSeason: (k) => {
                    const s = get();
                    const def = SEASONS[k];
                    if (!def || k > seasonIndex()) return fail('season');
                    if (s.seasonClaimed.includes(k)) return fail('claimed');
                    if ((s.stats.crops[def.crop] ?? 0) < def.goal) return fail('notDone');
                    commit({ seasonClaimed: [...s.seasonClaimed, k], coins: s.coins + def.reward.coins, hearts: s.hearts + def.reward.hearts }, 20);
                    return ok({ coins: def.reward.coins, hearts: def.reward.hearts, xp: 20 });
                },

                claimMedal: (item) => {
                    const s = get();
                    if (!medalReady(s, item)) return fail('notDone');
                    const tier = s.medals[item] ?? 0;
                    commit({ medals: { ...s.medals, [item]: tier + 1 }, hearts: s.hearts + MEDALS[tier].hearts });
                    return ok({ hearts: MEDALS[tier].hearts });
                },

                setSeasonSeen: (k) => set({ seasonSeen: Math.max(get().seasonSeen, k) }),

                // Câu cá: quality = độ chuẩn của cú giật cần trong mini game
                cast: (quality) => {
                    const s = get();
                    if (!s.decor.pond) return fail('noPond');
                    if (castsLeft(s) <= 0) return fail('noCasts');
                    const day = dayKey();
                    const fishing = { ...s.fishing, day, casts: (s.fishing.day === day ? s.fishing.casts : 0) + 1 };
                    const daily = bump(s, 'fish');
                    if (quality === 'miss') { commit({ fishing, daily }, 1); return ok({ xp: 1 }); }
                    const table = FISHING[quality];
                    let r = Math.random(), got: FishId | 'bottle' | null = null;
                    for (const [k, p] of Object.entries(table) as [FishId | 'bottle', number][]) { if (r < p) { got = k; break; } r -= p; }
                    if (QA_ENABLED && qaForce.fish) { got = qaForce.fish === 'miss' ? null : qaForce.fish; delete qaForce.fish; }
                    if (!got) { commit({ fishing, daily }, 1); return ok({ xp: 1 }); }
                    if (got === 'bottle') {
                        const bottles = s.fishing.bottles + 1;
                        commit({ fishing: { ...fishing, bottles }, daily, hearts: s.hearts + 2 }, FISHING.xp);
                        return ok({ xp: FISHING.xp, hearts: 2, bottle: bottles });
                    }
                    const xp = FISHING.xp + ITEMS[got].xp;
                    commit({
                        fishing, daily,
                        items: { ...s.items, [got]: (s.items[got] ?? 0) + 1 },
                        stats: { ...s.stats, products: { ...s.stats.products, [got]: ((s.stats.products as Record<string, number>)[got] ?? 0) + 1 } },
                    }, xp);
                    return ok({ xp, item: [got, 1] });
                },

                // Nhận phiếu hẹn hò: đủ số trái tim đã hái trên Cây Thương Thương là nhận được, không tốn gì
                claimVoucher: (id) => {
                    const s = get();
                    if (s.vouchers[id]) return fail('owned');
                    if (s.tree.picked < VOUCHER_HEARTS[id]) return fail('locked');
                    commit({ vouchers: { ...s.vouchers, [id]: { at: now() } } }, 10);
                    return ok({ xp: 10 });
                },

                feedCorgi: (item) => {
                    const s = get();
                    if (!s.decor.doghouse) return fail('locked');
                    if (!corgiLikes(item)) return fail('items');
                    if (s.corgi?.fedOn === dayKey()) return fail('today');
                    if ((s.items[item] ?? 0) < 1) return fail('items', { need: [item, 1] });
                    commit({ corgi: { fedOn: dayKey() }, items: { ...s.items, [item]: (s.items[item] ?? 0) - 1 }, hearts: s.hearts + CORGI_FEED.hearts });
                    return ok({ hearts: CORGI_FEED.hearts });
                },

                redeemCode: (hash, online) => {
                    const s = get(), gift = GIFT_CODES[hash] ?? online;
                    if (!gift) return fail('badCode');
                    if (s.codes[hash]) return fail('claimed');
                    commit({
                        codes: { ...s.codes, [hash]: now() },
                        coins: s.coins + (gift.coins ?? 0),
                        hearts: s.hearts + (gift.hearts ?? 0),
                        fertilizer: s.fertilizer + (gift.fertilizer ?? 0),
                        items: addItems(s.items, gift.items ?? {}),
                        seeds: addItems(s.seeds, gift.seeds ?? {}),
                    });
                    return ok({ coins: gift.coins, hearts: gift.hearts, fertilizer: gift.fertilizer, items: gift.items, seeds: gift.seeds });
                },

                useVoucher: (id) => {
                    const s = get(), v = s.vouchers[id];
                    if (v && !v.used) set({ vouchers: { ...s.vouchers, [id]: { ...v, used: now() } } });
                },

                findSecret: (id) => {
                    const s = get();
                    if (s.secrets.found[id]) return false;
                    set({ secrets: { ...s.secrets, found: { ...s.secrets.found, [id]: now() } } });
                    return true;
                },

                // Quà Mèo Mun giấu: mở một lần (đủ số đơn mèo thích), tặng vài trái tim
                openCatStash: () => {
                    const s = get();
                    if (s.secrets.found.cat) return fail('owned');
                    if (s.secrets.cat < SECRETS.catTreats) return fail('locked');
                    const hearts = SECRETS.catGift.hearts;
                    set({ hearts: s.hearts + hearts, secrets: { ...s.secrets, found: { ...s.secrets.found, cat: now() } } });
                    return ok({ hearts });
                },

                finishIntro: () => {
                    const s = get();
                    set({ introSeen: true, letters: { ...s.letters, intro: { at: now(), read: true } } });
                },

                setTutorial: (step) => set({ tutorial: step }),

                unlockLetter: (id) => {
                    const s = get();
                    if (s.letters[id]) return;
                    set({ letters: { ...s.letters, [id]: { at: now() } }, inbox: [...s.inbox, id] });
                },

                readLetter: (id) => {
                    const s = get();
                    const l = s.letters[id];
                    if (l && !l.read) set({ letters: { ...s.letters, [id]: { ...l, read: true } } });
                },

                shiftLevelUp: () => set({ levelUps: get().levelUps.slice(1) }),
                shiftInbox: () => set({ inbox: get().inbox.slice(1) }),
                setMusic: (on) => set({ music: on }),
            };
        },
        {
            name: SAVE_KEY,
            version: 1,
            partialize: (s: FarmState) => farmSaveSnapshot(s),
            merge: (persisted, current) => ({ ...current, ...sanitize({ ...(current as Saved), ...(persisted as Partial<Saved>) }) }),
        },
    ),
);

export function farmSaveSnapshot(s: Saved): Saved {
    return {
        v: s.v, introSeen: s.introSeen, tutorial: s.tutorial, coins: s.coins, hearts: s.hearts, xp: s.xp, level: s.level,
        plots: s.plots, items: s.items, fertilizer: s.fertilizer, animals: s.animals, decor: s.decor, orders: s.orders,
        tree: s.tree, letters: s.letters, stats: s.stats, clockOffset: s.clockOffset, lastSeen: s.lastSeen,
        helperDay: s.helperDay, music: s.music, nextId: s.nextId,
        daily: s.daily, login: s.login, seasonSeen: s.seasonSeen, seasonClaimed: s.seasonClaimed, medals: s.medals,
        fishing: s.fishing, friends: s.friends, vouchers: s.vouchers, secrets: s.secrets, codes: s.codes, seeds: s.seeds,
        visitGifts: s.visitGifts,
        ...(s.corgi ? { corgi: s.corgi } : {}),
    };
}

export const freshFarmSave = () => initial(Date.now());

export function normalizeFarmSave(value: unknown, allowLegacy = false): FarmSave {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid farm save');
    const save = value as Partial<Saved>;
    const lastSeen = typeof save.lastSeen === 'number' && Number.isFinite(save.lastSeen) ? save.lastSeen : Date.now();
    // Zustand từng hỗ trợ bản cũ thiếu trường. Chỉ áp dụng cách đọc đó khi nhập bản lưu trên máy.
    const hasLegacyProgress = Number.isFinite(save.coins) || Number.isFinite(save.level) || Array.isArray(save.plots);
    const normalized = allowLegacy && (save.v === 1 || (save.v === undefined && hasLegacyProgress))
        ? { ...initial(lastSeen), ...save }
        : save;
    if (normalized.v !== 1 || !Array.isArray(normalized.plots) || !Array.isArray(normalized.animals) || !Array.isArray(normalized.orders)
        || !Number.isFinite(normalized.coins) || !Number.isFinite(normalized.level) || !Number.isFinite(normalized.lastSeen)) {
        throw new Error('Invalid farm save');
    }
    return farmSaveSnapshot(sanitize({ ...initial(lastSeen), ...normalized }));
}

export const activeFarmSaveKey = () => useFarm.persist.getOptions().name ?? SAVE_KEY;

export function activateFarmSave(key: string, save: FarmSave, write = true) {
    const storage = useFarm.persist.getOptions().storage;
    // Đổi bản lưu đang hiển thị. Khi về chế độ khách, giữ nguyên tệp save gốc trên máy.
    if (!write) useFarm.persist.setOptions({ storage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } });
    useFarm.persist.setOptions({ name: key });
    try { useFarm.setState({ ...farmSaveSnapshot(save), levelUps: [], inbox: [] }); }
    finally { if (!write) useFarm.persist.setOptions({ storage }); }
}

// Giờ game hiện tại (dùng ngoài store)
export const gameNow = () => useFarm.getState().now();

// ---------------- Tính toán hiển thị ----------------
export type Stage = 'seed' | 'sprout' | 'young' | 'mature' | 'ripe';

// Thời gian lớn thật của một cây (phút), kể cả cối xay gió
export const growMinutes = (c: CropId, windmill: boolean, regrow = false) => (regrow ? CROPS[c].regrowMin ?? CROPS[c].growMin : CROPS[c].growMin) * (windmill ? WINDMILL_FACTOR : 1);

export function stageOf(p: Plot, t: number): Stage {
    if (p.ready === undefined || p.at === undefined) return 'seed';
    if (t >= p.ready) return 'ripe';
    if (p.regrow) return 'mature';
    const f = (t - p.at) / (p.ready - p.at || 1);
    return f < 0.14 ? 'seed' : f < 0.38 ? 'sprout' : f < 0.72 ? 'young' : 'mature';
}

export type AnimalStatus = 'hungry' | 'growing' | 'ready';
export function animalStatus(a: Animal, t: number): { status: AnimalStatus; left: number } {
    if (a.fed === undefined) return { status: 'hungry', left: 0 };
    const left = a.fed + ANIMALS[a.kind].produceMin * MIN - t;
    return left > 0 ? { status: 'growing', left } : { status: 'ready', left: 0 };
}

// Ô đất kế tiếp có thể mở rộng (null nếu đã mở hết)
export function nextLockedPlot(plots: Plot[]) {
    const i = plots.findIndex((p) => p.s === 'locked');
    return i < 0 ? null : { i, cost: PLOT_COSTS[i - START_PLOTS] };
}

// Để thử nghiệm trong DevTools: window.__farm.getState()
if (import.meta.env.DEV) (window as unknown as { __farm: typeof useFarm }).__farm = useFarm;

// Tab khác vừa lưu (vd: bé hái tim ở cửa sổ kia) → nạp lại để tab này không giữ bản cũ rồi ghi đè lên (KBG-004).
// Ghi lại đúng nội dung đó không phát thêm sự kiện `storage` nên không lặp vô hạn.
if (typeof window.addEventListener === 'function') {
    window.addEventListener('storage', (e) => { if (e.key === activeFarmSaveKey()) void useFarm.persist.rehydrate(); });
}
