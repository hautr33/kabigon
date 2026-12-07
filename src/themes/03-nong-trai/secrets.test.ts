import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NPCS, SECRETS, SECRET_ORDER } from './data';
import { SECRET_TEXT } from './dialogue';
import { tetDay } from './seasons';
import { useFarm, type Order } from './store';

// Trứng màu: lưu đúng, không phá bản lưu cũ, Mèo Mun mở quà đúng một lần
const fresh = useFarm.getState();
const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 21);

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-07T10:00:00'));
    useFarm.setState(fresh, true);
});
afterEach(() => vi.useRealTimers());

const catOrder = (id: number, liked: boolean): Order => ({
    id, npc: 'cat', items: [[liked ? NPCS.cat.likes[0] : 'carrot', 1]], coins: 10, xp: 1, hearts: 0, line: 0,
});
const deliver = (o: Order) => {
    const s = useFarm.getState();
    useFarm.setState({ orders: s.orders.map((x, j) => (j === 0 ? { order: o } : x)), items: { ...s.items, [o.items[0][0]]: 9 } });
    return useFarm.getState().fulfillOrder(0);
};

describe('trứng màu', () => {
    it('findSecret: lần đầu true, lần sau false', () => {
        const g = useFarm.getState;
        expect(g().findSecret('koi')).toBe(true);
        expect(g().findSecret('koi')).toBe(false);
        expect(g().secrets.found.koi).toBeGreaterThan(0);
    });

    it('bản lưu cũ không có secrets vẫn nạp được', async () => {
        const { secrets: _drop, ...old } = useFarm.getState() as unknown as Record<string, unknown>;
        void _drop;
        localStorage.setItem('kabigon.farm.v1', JSON.stringify({ state: { ...old, coins: 777 }, version: 1 }));
        await useFarm.persist.rehydrate();
        expect(useFarm.getState().coins).toBe(777);
        expect(useFarm.getState().secrets).toEqual({ found: {}, cat: 0 });
    });

    it('Mèo Mun: đơn có món mèo thích mới tính; đủ số thì dẫn đường một lần, mở quà một lần', () => {
        const g = useFarm.getState;
        expect(deliver(catOrder(901, false))).toMatchObject({ ok: true });
        expect(g().secrets.cat).toBe(0);
        expect(g().openCatStash().ok).toBe(false);
        let trail = false;
        for (let k = 0; k < SECRETS.catTreats; k++) { const r = deliver(catOrder(910 + k, true)); trail = r.ok && !!r.catTrail; }
        expect(trail).toBe(true);
        const hearts = g().hearts;
        const r = g().openCatStash();
        expect(r).toMatchObject({ ok: true, hearts: SECRETS.catGift.hearts });
        expect(g().hearts).toBe(hearts + SECRETS.catGift.hearts);
        expect(g().openCatStash().ok).toBe(false);
        const again = deliver(catOrder(990, true));
        expect(again.ok && again.catTrail).toBeFalsy();
    });

    it('Tết: giao thừa 05/02/2027 tới hết mùng 3', () => {
        expect(tetDay(d(2027, 2, 4))).toBe(-1);
        expect(tetDay(d(2027, 2, 5))).toBe(0);
        expect(tetDay(d(2027, 2, 8))).toBe(3);
        expect(tetDay(d(2027, 2, 9))).toBe(-1);
    });

    it('mỗi trứng màu có lời thoại', () => {
        for (const id of SECRET_ORDER) expect(SECRET_TEXT).toHaveProperty(id);
        expect(SECRET_TEXT.duck.length).toBeGreaterThan(0);
    });
});
