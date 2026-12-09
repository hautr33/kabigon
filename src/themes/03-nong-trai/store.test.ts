import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BUMPER, CROPS, NIGHT_BUGS, TREE, VOUCHER_HEARTS } from './data';
import { TREE_TEXT } from './dialogue';
import { heartMessageOf, nextHeartMessage, useFarm } from './store';

// Mỗi test bắt đầu từ bản lưu mới (store trong bộ nhớ, localStorage giả ở src/test/setup.ts)
const fresh = useFarm.getState();
const at = (iso: string) => vi.setSystemTime(new Date(iso));

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    at('2026-12-06T10:00:00');
    useFarm.setState(fresh, true);
});
afterEach(() => vi.useRealTimers());

describe('thu hoạch', () => {
    // mặc định không được mùa; ca được mùa tự đặt lại Math.random
    beforeEach(() => { vi.spyOn(Math, 'random').mockReturnValue(0.99); });
    afterEach(() => vi.restoreAllMocks());
    const ripe = (extra: object) => {
        const t = Date.now();
        useFarm.setState({ plots: useFarm.getState().plots.map((p, i) => (i === 0 ? { s: 'planted', crop: 'radish', at: t - 1, ready: t - 1, ...extra } : p)) });
    };
    it('ô sạch: đủ sản lượng', () => {
        ripe({});
        const r = useFarm.getState().harvest(0);
        expect(r.ok).toBe(true);
        expect(useFarm.getState().items.radish).toBe(CROPS.radish.yield);
    });
    it('cỏ, sâu, khô: mất tối đa 20% (không bao giờ mất trắng)', () => {
        ripe({ weeds: 5, bugs: 5, dry: true });
        useFarm.getState().harvest(0);
        expect(useFarm.getState().items.radish).toBe(Math.ceil(CROPS.radish.yield * 0.8));
    });
    it('được mùa: nông sản ×2, XP giữ nguyên, không tính là mất', () => {
        vi.spyOn(Math, 'random').mockReturnValue(BUMPER.chance / 2);
        ripe({});
        const r = useFarm.getState().harvest(0);
        expect(r).toMatchObject({ ok: true, double: true, xp: CROPS.radish.xp, lost: 0, item: ['radish', CROPS.radish.yield * BUMPER.factor] });
        expect(useFarm.getState().items.radish).toBe(CROPS.radish.yield * BUMPER.factor);
    });
    it('được mùa vẫn nhân trên phần còn lại sau cỏ / sâu', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        ripe({ weeds: 5, bugs: 5, dry: true });
        const r = useFarm.getState().harvest(0);
        const kept = Math.ceil(CROPS.radish.yield * 0.8);
        expect(r).toMatchObject({ ok: true, double: true, lost: CROPS.radish.yield - kept });
        expect(useFarm.getState().items.radish).toBe(kept * BUMPER.factor);
    });
    it('chưa chín thì không hái', () => {
        const t = Date.now();
        useFarm.setState({ plots: useFarm.getState().plots.map((p, i) => (i === 0 ? { s: 'planted', crop: 'radish', at: t, ready: t + 60_000 } : p)) });
        expect(useFarm.getState().harvest(0).ok).toBe(false);
    });
});

describe('Cây Thương Thương', () => {
    it('mỗi ngày tưới một lần; 6 trái đầu mỗi ngày ra 1 trái', () => {
        const g = useFarm.getState;
        expect(g().waterTree().ok).toBe(true);
        expect(g().tree.ready).toBe(true);
        expect(g().waterTree().ok).toBe(false); // trái còn trên cây
        g().pickHeart();
        expect(g().waterTree().ok).toBe(false); // cùng ngày
        at('2026-12-07T08:00:00');
        expect(g().waterTree().ok).toBe(true);
        expect(g().tree.ready).toBe(true);
    });
    it('từ trái thứ 7: tưới đủ 3 ngày mới ra trái, và không quá 6 trái mỗi mùa', () => {
        const g = useFarm.getState;
        at('2027-01-10T09:00:00'); // mùa 2 → tối đa 12 trái
        useFarm.setState({ tree: { picked: 6, ready: false, drops: 0 } });
        for (let d = 0; d < TREE.drops - 1; d++) {
            at(`2027-01-${11 + d}T09:00:00`);
            g().waterTree();
            expect(g().tree.ready).toBe(false);
        }
        at('2027-01-20T09:00:00');
        g().waterTree();
        expect(g().tree.ready).toBe(true);
        useFarm.setState({ tree: { picked: 12, ready: false, drops: 0 } });
        const hearts = g().hearts;
        at('2027-01-21T09:00:00');
        g().waterTree();
        expect(g().tree.ready).toBe(false); // đủ 12 rồi: chỉ được 1 tim thưởng
        expect(g().hearts).toBe(hearts + 1);
    });
});

describe('quà ghé thăm qua nửa đêm', () => {
    it('23:59 và 00:01 là hai ngày khác nhau', () => {
        const g = useFarm.getState;
        at('2026-12-06T23:59:00');
        expect(g().checkIn()?.visits).toBe(1);
        expect(g().checkIn()).toBeNull();
        at('2026-12-07T00:01:00');
        expect(g().checkIn()?.visits).toBe(2);
        expect(g().login.streak).toBe(2);
    });
});

describe('lời nhắn gắn ngày (Tết, Valentine, 8/3)', () => {
    const dated = TREE_TEXT.hearts.map((h, k) => [k, (h as { from?: string }).from] as const).filter(([, f]) => f) as [number, string][];
    it('có lời nhắn gắn ngày', () => expect(dated.length).toBeGreaterThan(0));
    for (const [k, from] of dated) {
        const block = Math.floor(k / TREE.perSeason) * TREE.perSeason;
        it(`lời #${k + 1} đợi tới ${from}`, () => {
            // hái đủ các lời khác trong mùa trước ngày đó
            const order: number[] = Array.from({ length: block }, (_, i) => i);
            for (let n = 0; n < TREE.perSeason; n++) {
                const next = nextHeartMessage(order, order.length, '2026-12-06');
                order.push(next);
            }
            const before = order.slice(block);
            // lời gắn ngày chỉ được lấy khi đã hết lời thường trong mùa (fallback), không phải trước
            const plain = Array.from({ length: TREE.perSeason }, (_, i) => block + i).filter((i) => !(TREE_TEXT.hearts[i] as { from?: string }).from);
            expect(before.slice(0, plain.length).sort()).toEqual(plain.sort());
            expect(nextHeartMessage(order.slice(0, block), block, from)).toBe(dated.find(([j]) => j >= block)![0]);
        });
    }
    it('không lời nào bị lặp hay bỏ sót qua 36 trái tim', () => {
        const order: number[] = [];
        for (let n = 0; n < TREE.total; n++) order.push(nextHeartMessage(order, n, '2027-06-06'));
        expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: TREE.total }, (_, k) => k));
    });
    it('bản lưu cũ (chưa có order): trái thứ k là lời thứ k', () => {
        expect(heartMessageOf({ picked: 3 }, 2)).toBe(TREE_TEXT.hearts[1]);
    });
});

describe('phiếu hẹn hò mở theo số trái tim đã hái', () => {
    it('chưa đủ tim thì khoá, đủ thì nhận miễn phí, nhận 1 lần', () => {
        const g = useFarm.getState;
        const coins = g().coins;
        useFarm.setState({ tree: { picked: VOUCHER_HEARTS.massage - 1, ready: false, drops: 0 } });
        expect(g().claimVoucher('massage')).toMatchObject({ ok: false, why: 'locked' });
        useFarm.setState({ tree: { picked: VOUCHER_HEARTS.massage, ready: false, drops: 0 } });
        expect(g().claimVoucher('massage').ok).toBe(true);
        expect(g().coins).toBe(coins);
        expect(g().claimVoucher('massage')).toMatchObject({ ok: false, why: 'owned' });
    });
});

describe('bản lưu cũ', () => {
    it('nạp lại bản lưu thiếu trường vẫn đủ dữ liệu, giữ tiến độ', async () => {
        localStorage.setItem('kabigon.farm.v1', JSON.stringify({ state: { coins: 1234, level: 5, tree: { picked: 4, ready: true }, login: { last: '2026-12-01', days: 3 } }, version: 1 }));
        await useFarm.persist.rehydrate();
        const s = useFarm.getState();
        expect(s.coins).toBe(1234);
        expect(s.level).toBe(5);
        expect(s.tree).toMatchObject({ picked: 4, ready: true, drops: 0 });
        expect(s.login).toMatchObject({ days: 3, streak: 0 });
        expect(s.vouchers).toEqual({});
        expect(s.plots.length).toBeGreaterThan(0);
        localStorage.removeItem('kabigon.farm.v1');
    });
});

describe('côn trùng đêm', () => {
    afterEach(() => vi.restoreAllMocks());
    it('bắt được xu theo loại (+ cấp) và tính vào nhiệm vụ bắt bướm', () => {
        const g = useFarm.getState;
        const coins = g().coins;
        const r = g().catchNightBug('firefly');
        const [lo, hi] = NIGHT_BUGS.firefly.coins;
        expect(r.ok && r.coins).toBeGreaterThanOrEqual(lo);
        expect(r.ok && r.coins).toBeLessThanOrEqual(hi + g().level);
        expect(g().coins - coins).toBe(r.ok ? r.coins : -1);
    });
    it('bướm sao có khi cho tim', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const hearts = useFarm.getState().hearts;
        expect(useFarm.getState().catchNightBug('star')).toMatchObject({ ok: true, hearts: 1 });
        expect(useFarm.getState().hearts).toBe(hearts + 1);
    });
});
