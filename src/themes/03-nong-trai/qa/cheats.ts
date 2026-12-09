// Menu cheat (chỉ dev / build QA — không bao giờ vào bản phát cho bé, xem core/qa.ts).
// Các thao tác sửa thẳng trạng thái nông trại để thử nhanh mọi tính năng. Chữ ở đây là công cụ của người làm game,
// không phải chữ người chơi thấy, nên không nằm trong dialogue.ts.
import { MIN } from '../clock';
import {
    ANIMALS, ANIMAL_ORDER, CROP_ORDER, DECOR_ORDER, FRIEND_STEPS, ITEM_ORDER, MAX_LEVEL, MEDALS, NPC_ORDER, ORDER_SLOTS, SECRETS, TREE, VOUCHER_ORDER,
    type AnimalKind, type NpcId, type SecretId,
} from '../data';
import { SEASONS } from '../seasons';
import { LETTER_ORDER, makeOrder, nextHeartMessage, useFarm, type Animal } from '../store';

const g = useFarm.getState;
const set = useFarm.setState;
const now = () => g().now();

// ---------------- Tài nguyên ----------------
export const addCoins = (n: number) => set({ coins: g().coins + n });
export const addHearts = (n: number) => set({ hearts: g().hearts + n });
export const addFertilizer = (n: number) => set({ fertilizer: g().fertilizer + n });
export function levelUp(n = 1) {
    const s = g();
    const to = Math.min(MAX_LEVEL, s.level + n);
    if (to === s.level) return;
    set({ level: to, xp: 0, levelUps: [...s.levelUps, to] });
}
export function setLevel(level: number) {
    set({ level: Math.max(1, Math.min(MAX_LEVEL, Math.round(level))), xp: 0 });
}
export function fillBarn(n = 20) {
    const items = { ...g().items };
    for (const i of ITEM_ORDER) items[i] = Math.max(items[i] ?? 0, n);
    set({ items });
}

// ---------------- Nông trại ----------------
export function unlockPlots() {
    set({ plots: g().plots.map((p) => (p.s === 'locked' ? { s: 'wild' } : p)) });
}
export function ripenAll() {
    const t = now();
    set({ plots: g().plots.map((p) => (p.s === 'planted' ? { ...p, at: Math.min(p.at ?? t, t - 2), ready: t - 1, next: undefined, dry: false } : p)) });
}
export function animalsReady() {
    const t = now();
    set({ animals: g().animals.map((a) => ({ ...a, fed: t - ANIMALS[a.kind].produceMin * MIN - 1 })) });
}
export function fillAnimals() {
    const s = g();
    let id = s.nextId;
    const animals: Animal[] = [...s.animals];
    for (const kind of ANIMAL_ORDER as AnimalKind[]) {
        const have = animals.filter((a) => a.kind === kind).length;
        for (let k = have; k < ANIMALS[kind].max; k++) animals.push({ id: id++, kind });
    }
    set({ animals, nextId: id, level: Math.max(s.level, ...ANIMAL_ORDER.map((k) => ANIMALS[k].level)) });
}
export function buyAllDecor() {
    const decor = { ...g().decor };
    for (const d of DECOR_ORDER) decor[d] = true;
    set({ decor });
}
export function newOrders(npc?: NpcId) {
    const s = g();
    let id = s.nextId;
    const orders = Array.from({ length: ORDER_SLOTS }, (_, k) => {
        const o = makeOrder(s, id++);
        return { order: npc && k === 0 ? { ...o, npc } : o };
    });
    set({ orders, nextId: id });
}
export function finishDaily() {
    const d = g().daily;
    if (d) set({ daily: { ...d, tasks: d.tasks.map((t) => ({ ...t, done: t.n })) } });
}
export const resetFishing = () => set({ fishing: { ...g().fishing, casts: 0, day: undefined } });

// ---------------- Cây, thư, phiếu, hàng xóm ----------------
/** Đặt số trái tim đã hái (0..36), kèm lời nhắn cho từng trái; ready: có trái chín sẵn để hái tiếp */
export function setTreeHearts(picked: number, ready = false) {
    const n = Math.max(0, Math.min(TREE.total, Math.round(picked)));
    const order: number[] = [];
    for (let k = 0; k < n; k++) order.push(nextHeartMessage(order, k, '9999-12-31'));
    set({ tree: { ...g().tree, picked: n, order, ready: ready && n < TREE.total, lastDay: undefined } });
}
export function unlockLetters(read: boolean) {
    const t = now();
    const letters = { ...g().letters };
    for (const id of LETTER_ORDER) letters[id] = { at: letters[id]?.at ?? t, read };
    set({ letters });
}
export function claimAllVouchers() {
    const t = now();
    const vouchers = { ...g().vouchers };
    for (const id of VOUCHER_ORDER) vouchers[id] ??= { at: t };
    set({ vouchers });
}
export function maxFriends() {
    const friends = { ...g().friends };
    for (const npc of NPC_ORDER) friends[npc] = { n: FRIEND_STEPS[FRIEND_STEPS.length - 1], lvl: FRIEND_STEPS.length };
    set({ friends });
}

// ---------------- Trứng màu ----------------
export function resetSecrets() { set({ secrets: { found: {}, cat: 0 } }); }
export function setSecretFound(id: SecretId, on: boolean) {
    const s = g().secrets;
    const found = { ...s.found };
    if (on) found[id] = now(); else delete found[id];
    set({ secrets: { ...s, found } });
}
/** Mèo Mun: đủ số đơn, chưa mở quà → hộp quà hiện ở góc bí mật */
export function catReady() { set({ secrets: { ...g().secrets, cat: SECRETS.catTreats, found: { ...g().secrets.found, cat: undefined } } }); }
export const ownDecor = (...ids: (typeof DECOR_ORDER)[number][]) => set({ decor: { ...g().decor, ...Object.fromEntries(ids.map((d) => [d, true])) } });
export const resetCorgiFeed = () => set({ corgi: undefined });

// ---------------- Kịch bản dựng sẵn ----------------
// date: ngày giả (?date=) để lịch mùa / thư theo mùa khớp; null = giữ ngày thật
export type Scenario = { id: string; name: string; date: string | null; apply: () => void };
const skipIntro = () => set({ introSeen: true, tutorial: -1 });
export const SCENARIOS: Scenario[] = [
    { id: 'fresh', name: 'Ngày đầu (bản lưu mới)', date: null, apply: () => { /* xoá bản lưu: làm ở menu */ } },
    {
        id: 'tutorial', name: 'Xong hướng dẫn', date: '2026-12-07',
        apply: () => { skipIntro(); setLevel(3); set({ coins: 400 }); },
    },
    {
        id: 'mid', name: 'Giữa mùa 3', date: '2027-02-20',
        apply: () => { skipIntro(); setLevel(15); set({ coins: 6000, hearts: 30 }); unlockPlots(); fillAnimals(); buyAllDecor(); setTreeHearts(14); fillBarn(10); },
    },
    {
        id: 'bloom', name: 'Sắp nở hoa (trái tim thứ 6 chín sẵn)', date: '2026-12-12',
        apply: () => { skipIntro(); setLevel(6); setTreeHearts(5, true); },
    },
    {
        id: 'year', name: 'Tròn 1 năm (trái tim thứ 36 chín sẵn)', date: '2027-06-06',
        apply: () => { skipIntro(); setLevel(30); set({ coins: 30000, hearts: 100 }); unlockPlots(); fillAnimals(); buyAllDecor(); setTreeHearts(35, true); fillBarn(30); maxFriends(); },
    },
];

// ---------------- Ép sự kiện ----------------
/** Rắc sự cố lên mọi ô đang trồng: cỏ / sâu / đất khô */
export function plotProblems(kind: 'weeds' | 'bugs' | 'dry') {
    set({
        plots: g().plots.map((p) => {
            if (p.s !== 'planted') return p;
            if (kind === 'dry') return { ...p, dry: true };
            return { ...p, [kind]: 2 };
        }),
    });
}
/** Đủ mục tiêu của mọi mùa đã mở (để thử nhận thưởng mùa) */
export function seasonGoalsDone(upTo: number) {
    const s = g();
    const crops = { ...s.stats.crops };
    SEASONS.slice(0, upTo + 1).forEach((d) => { crops[d.crop] = Math.max(crops[d.crop] ?? 0, d.goal); });
    set({ stats: { ...s.stats, crops }, seasonClaimed: s.seasonClaimed.filter((k) => k > upTo) });
}
/** Đủ số lượng cho mọi huy hiệu bộ sưu tập (mốc cao nhất) */
export function medalsReady() {
    const s = g();
    const top = MEDALS[MEDALS.length - 1].n;
    const crops = { ...s.stats.crops }, products = { ...s.stats.products } as Record<string, number>;
    for (const c of CROP_ORDER) crops[c] = Math.max(crops[c] ?? 0, top);
    for (const i of ITEM_ORDER) if (!(CROP_ORDER as string[]).includes(i)) products[i] = Math.max(products[i] ?? 0, top);
    set({ stats: { ...s.stats, crops, products }, medals: {} });
}
