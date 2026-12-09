import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CROPS, GIFT_CODES } from './data';
import { hashCode, normalizeCode, randomCode, sanitizeGiftReward } from './giftCode';
import { useFarm } from './store';

// Mã quà: chuẩn hoá, băm khớp script, đổi đúng một lần, bản lưu cũ vẫn nạp được
const fresh = useFarm.getState();
const TEST = 'QA-TEST-CODE';
let hash = '';

beforeEach(async () => {
    useFarm.setState(fresh, true);
    hash = (await hashCode(TEST))!;
    GIFT_CODES[hash] = { coins: 100, hearts: 2, fertilizer: 3, items: { strawberry: 10, egg: 2 }, seeds: { radish: 2 } };
});
afterEach(() => { delete GIFT_CODES[hash]; });

describe('mã quà', () => {
    it('chuẩn hoá: bỏ dấu, khoảng trắng, gạch; viết hoa', () => {
        expect(normalizeCode('  Trăm iu - 2026 ')).toBe('TRAMIU2026');
        expect(normalizeCode('đẹp đôi')).toBe('DEPDOI');
        expect(normalizeCode(' -- ')).toBe('');
    });

    it('hash khớp cách băm của scripts/giftcode.mjs, gõ kiểu nào cũng ra một mã', async () => {
        const node = '2d93be95b8706abe10cf93328c1447c23df9fa55832523343a022ee02fe87e79'; // npm run giftcode -- QATESTCODE coins=1
        expect(hash).toBe(node);
        expect(await hashCode('qa test code')).toBe(node);
        expect(await hashCode('   ')).toBeNull();
    });

    it('đổi một lần: cộng xu, tim, phân bón; lần hai báo đã nhận', () => {
        const g = useFarm.getState;
        const before = g();
        const r = g().redeemCode(hash);
        expect(r).toMatchObject({ ok: true, coins: 100, hearts: 2, fertilizer: 3 });
        expect(g().coins).toBe(before.coins + 100);
        expect(g().hearts).toBe(before.hearts + 2);
        expect(g().fertilizer).toBe(before.fertilizer + 3);
        expect(g().items.strawberry).toBe((before.items.strawberry ?? 0) + 10);
        expect(g().items.egg).toBe((before.items.egg ?? 0) + 2);
        expect(g().seeds.radish).toBe(2);
        expect(g().redeemCode(hash)).toEqual({ ok: false, why: 'claimed' });
        expect(g().coins).toBe(before.coins + 100);
    });

    it('hạt được tặng: gieo miễn phí trước, hết thì trả xu', () => {
        const g = useFarm.getState;
        g().redeemCode(hash);
        useFarm.setState({ plots: g().plots.map((p) => (p.s === 'locked' ? p : { s: 'tilled' as const })) });
        const open = g().plots.map((p, i) => (p.s === 'tilled' ? i : -1)).filter((i) => i >= 0);
        const coins = g().coins;
        expect(g().plant(open[0], 'radish')).toMatchObject({ ok: true, free: true });
        expect(g().plant(open[1], 'radish')).toMatchObject({ ok: true, free: true });
        expect(g().coins).toBe(coins);
        expect(g().seeds.radish).toBe(0);
        expect(g().plant(open[2], 'radish')).toMatchObject({ ok: true, coins: -CROPS.radish.seed });
        expect(g().coins).toBe(coins - CROPS.radish.seed);
    });

    it('mã sai không đổi gì', () => {
        const coins = useFarm.getState().coins;
        expect(useFarm.getState().redeemCode('deadbeef')).toEqual({ ok: false, why: 'badCode' });
        expect(useFarm.getState().coins).toBe(coins);
    });

    it('bản lưu cũ không có codes vẫn nạp được', async () => {
        const { codes: _drop, ...old } = useFarm.getState() as unknown as Record<string, unknown>;
        void _drop;
        localStorage.setItem('kabigon.farm.v1', JSON.stringify({ state: { ...old, coins: 555 }, version: 1 }));
        await useFarm.persist.rehydrate();
        expect(useFarm.getState().coins).toBe(555);
        expect(useFarm.getState().codes).toEqual({});
    });

    it('mã online: lọc quà từ máy chủ, chỉ giữ khoá biết trước và số trong trần', () => {
        expect(sanitizeGiftReward({ coins: 200, hearts: 0, fertilizer: 2.5, seeds: { radish: 5, fake: 3, carrot: 999 }, items: { egg: 2 }, hack: 1 }))
            .toEqual({ coins: 200, seeds: { radish: 5 }, items: { egg: 2 } });
        expect(sanitizeGiftReward({ coins: 999999 })).toBeNull();
        expect(sanitizeGiftReward({})).toBeNull();
        expect(sanitizeGiftReward(null)).toBeNull();
        expect(sanitizeGiftReward([1])).toBeNull();
    });

    it('mã online: đổi một lần, máy chủ trả lại quà lần hai cũng không cộng thêm', async () => {
        const h = (await hashCode('ONLINE-ONLY'))!;
        expect(GIFT_CODES[h]).toBeUndefined();
        const gift = sanitizeGiftReward({ coins: 50, seeds: { carrot: 4 } })!;
        const before = useFarm.getState();
        expect(useFarm.getState().redeemCode(h, gift).ok).toBe(true);
        expect(useFarm.getState().coins).toBe(before.coins + 50);
        expect(useFarm.getState().seeds.carrot).toBe((before.seeds.carrot ?? 0) + 4);
        expect(useFarm.getState().redeemCode(h, gift)).toEqual({ ok: false, why: 'claimed' });
        expect(useFarm.getState().coins).toBe(before.coins + 50);
        expect(useFarm.getState().redeemCode((await hashCode('KHONG-CO'))!)).toEqual({ ok: false, why: 'badCode' });
    });

    it('mã ngẫu nhiên: 8 ký tự, không có chữ dễ nhầm', () => {
        for (let i = 0; i < 50; i++) expect(randomCode()).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
    });
});
