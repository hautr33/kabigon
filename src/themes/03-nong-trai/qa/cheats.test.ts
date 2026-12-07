import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANIMALS, DECOR_ORDER, ITEM_ORDER, SECRETS, TREE, VOUCHER_ORDER } from '../data';
import { LETTER_ORDER, animalStatus, heartMessageOf, marketDeal, medalReady, qaForce, useFarm } from '../store';
import { SEASONS } from '../seasons';
import * as C from './cheats';

const fresh = useFarm.getState();
const g = useFarm.getState;

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-07T10:00:00'));
    useFarm.setState(fresh, true);
});
afterEach(() => vi.useRealTimers());

describe('menu cheat', () => {
    it('mở khoá: ô đất, đồ trang trí, vật nuôi, kho, thư, phiếu', () => {
        C.unlockPlots(); C.buyAllDecor(); C.fillAnimals(); C.fillBarn(5); C.unlockLetters(false); C.claimAllVouchers(); C.maxFriends();
        const s = g();
        expect(s.plots.every((p) => p.s !== 'locked')).toBe(true);
        expect(DECOR_ORDER.every((d) => s.decor[d])).toBe(true);
        expect(s.animals.filter((a) => a.kind === 'chicken').length).toBe(ANIMALS.chicken.max);
        expect(ITEM_ORDER.every((i) => (s.items[i] ?? 0) >= 5)).toBe(true);
        expect(LETTER_ORDER.every((l) => s.letters[l] && !s.letters[l]!.read)).toBe(true);
        expect(VOUCHER_ORDER.every((v) => s.vouchers[v])).toBe(true);
    });

    it('vật nuôi ra sản phẩm ngay · cây chín ngay', () => {
        C.fillAnimals(); C.animalsReady();
        expect(g().animals.every((a) => animalStatus(a, g().now()).status === 'ready')).toBe(true);
        C.ripenAll();
        const p = g().plots.find((q) => q.s === 'planted')!;
        expect(g().harvest(g().plots.indexOf(p)).ok).toBe(true);
    });

    it('đặt số trái tim kèm lời nhắn khác nhau, hái tiếp được', () => {
        C.setTreeHearts(TREE.hearts - 1, true);
        const t = g().tree;
        expect(t.picked).toBe(TREE.hearts - 1);
        expect(new Set(t.order).size).toBe(TREE.hearts - 1);
        expect(heartMessageOf(t, 1).title).toBeTruthy();
        expect(g().pickHeart().ok).toBe(true);
        expect(g().tree.picked).toBe(TREE.hearts);
    });

    it('lên cấp có màn chúc mừng · trứng màu bật / tắt / Mèo Mun sẵn quà', () => {
        C.levelUp(1);
        expect(g().level).toBe(2);
        expect(g().levelUps).toContain(2);
        C.setSecretFound('koi', true);
        expect(g().secrets.found.koi).toBeTruthy();
        C.setSecretFound('koi', false);
        expect(g().secrets.found.koi).toBeUndefined();
        C.catReady();
        expect(g().secrets.cat).toBe(SECRETS.catTreats);
        expect(g().openCatStash().ok).toBe(true);
    });

    it('kịch bản dựng sẵn chạy không lỗi', () => {
        for (const sc of C.SCENARIOS) { useFarm.setState(fresh, true); expect(() => sc.apply()).not.toThrow(); }
    });

    it('ép sự kiện: sự cố ruộng, câu cá, chợ phiên, mục tiêu mùa, huy hiệu', () => {
        C.plotProblems('bugs');
        expect(g().plots.filter((p) => p.s === 'planted').every((p) => p.bugs === 2)).toBe(true);
        C.ownDecor('pond');
        qaForce.fish = 'bottle';
        const r = g().cast('good');
        expect(r.ok && r.bottle).toBe(1);
        expect(qaForce.fish).toBeUndefined();
        qaForce.market = 'carrot';
        expect(marketDeal(g())).toBe('carrot');
        delete qaForce.market;
        C.seasonGoalsDone(0);
        expect(g().claimSeason(0).ok).toBe(true);
        C.medalsReady();
        expect(medalReady(g(), 'radish')).toBe(true);
        expect(SEASONS.length).toBeGreaterThan(0);
    });
});
