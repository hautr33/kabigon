import { beforeEach, describe, expect, it } from 'vitest';
import { CORGI_TIMING, CorgiBrain } from './corgi';
import { CORGI_FEED } from './data';
import { dayKey } from './clock';
import { useFarm } from './store';

const awake = { sleepy: false, butterfly: false, rnd: () => 0.5 };

describe('Bé Corgi: phản ứng khi chạm', () => {
    it('chạm lần lượt: vẫy đuôi → nhảy → cúi rủ chơi (cách nhau đủ lâu)', () => {
        const b = new CorgiBrain();
        expect(b.tap(0)).toBe('wag');
        expect(b.tap(5)).toBe('jump');
        expect(b.tap(10)).toBe('bow');
        expect(b.tap(15)).toBe('wag');
    });

    it('chạm 3 lần thật nhanh → lăn tròn, rồi đếm lại từ đầu', () => {
        const b = new CorgiBrain();
        b.tap(0); b.tap(0.4);
        expect(b.tap(0.8)).toBe('roll');
        expect(b.tap(0.9)).toBe('roll'); // đang lăn: không chen ngang
        b.tick(0.8 + CORGI_TIMING.roll + 0.01, awake);
        expect(b.tap(5)).not.toBe('roll');
    });

    it('đang ngủ: chạm thì hé mắt, hết lúc đó ngủ tiếp nếu vẫn tối', () => {
        const b = new CorgiBrain();
        b.tick(0, { ...awake, sleepy: true });
        expect(b.act).toBe('sleep');
        expect(b.tap(1)).toBe('wake');
        expect(b.tick(1 + CORGI_TIMING.wake + 0.01, { ...awake, sleepy: true })).toBe('sleep');
    });

    it('giữ tay = xoa đầu, thả tay thì vẫy đuôi; không tự hết giờ', () => {
        const b = new CorgiBrain();
        expect(b.holdStart(0)).toBe(true);
        expect(b.tick(999, awake)).toBe('pet');
        b.holdEnd(1000);
        expect(b.act).toBe('wag');
    });

    it('vui mừng có thời gian nghỉ, không đánh thức Corgi đang ngủ', () => {
        const b = new CorgiBrain();
        expect(b.celebrate(0)).toBe(true);
        b.tick(CORGI_TIMING.zoom + 0.1, awake);
        expect(b.celebrate(5)).toBe(false);
        const s = new CorgiBrain();
        s.tick(0, { ...awake, sleepy: true });
        expect(s.celebrate(1)).toBe(false);
    });

    it('chỉ đuổi bướm khi có bướm gần đó', () => {
        const seen = new Set<string>();
        for (let i = 0; i < 200; i++) seen.add(new CorgiBrain().idle(0, { sleepy: false, butterfly: false, rnd: () => i / 200 }));
        expect(seen.has('chase')).toBe(false);
        const withBug = new Set<string>();
        for (let i = 0; i < 200; i++) withBug.add(new CorgiBrain().idle(0, { sleepy: false, butterfly: true, rnd: () => i / 200 }));
        expect(withBug.has('chase')).toBe(true);
    });
});

describe('Bé Corgi: cho ăn', () => {
    const fresh = useFarm.getState();
    beforeEach(() => useFarm.setState(fresh, true));

    it('mỗi ngày một lần, trừ đúng một món Corgi thích, tặng tim', () => {
        useFarm.setState({ decor: { doghouse: true }, items: { strawberry: 2, radish: 5 } });
        const hearts = useFarm.getState().hearts;
        expect(useFarm.getState().feedCorgi('radish')).toEqual({ ok: false, why: 'items' });
        const r = useFarm.getState().feedCorgi('strawberry');
        expect(r.ok).toBe(true);
        expect(useFarm.getState().items.strawberry).toBe(1);
        expect(useFarm.getState().hearts).toBe(hearts + CORGI_FEED.hearts);
        expect(useFarm.getState().corgi?.fedOn).toBe(dayKey());
        expect(useFarm.getState().feedCorgi('strawberry')).toEqual({ ok: false, why: 'today' }); // bấm lặp: không trừ thêm
        expect(useFarm.getState().items.strawberry).toBe(1);
    });

    it('chưa có nhà chó hoặc hết món thì không cho ăn được', () => {
        expect(useFarm.getState().feedCorgi('strawberry')).toEqual({ ok: false, why: 'locked' });
        useFarm.setState({ decor: { doghouse: true }, items: {} });
        expect(useFarm.getState().feedCorgi('egg').ok).toBe(false);
    });

    it('bản lưu cũ không có trường corgi vẫn nạp được, không sinh trường mới', async () => {
        const { corgi: _drop, ...old } = useFarm.getState() as unknown as Record<string, unknown>;
        void _drop;
        localStorage.setItem('kabigon.farm.v1', JSON.stringify({ state: { ...old, coins: 321 }, version: 1 }));
        await useFarm.persist.rehydrate();
        expect(useFarm.getState().coins).toBe(321);
        expect(useFarm.getState().corgi).toBeUndefined();
    });
});
