import { afterEach, describe, expect, it, vi } from 'vitest';

// KBG-001: tham số thử nghiệm không được có hiệu lực ở bản phát cho bé.
const SEARCH = '?farmreset&farmdev=120&farmhour=20&farmseason=3&date=2027-06-06&all';
const SAVE_KEY = 'kabigon.farm.v1';

async function loadAs(mode: 'production' | 'qa' | 'dev') {
    vi.resetModules();
    vi.stubEnv('DEV', mode === 'dev');
    vi.stubEnv('PROD', mode !== 'dev');
    vi.stubEnv('MODE', mode === 'dev' ? 'development' : mode);
    (window as any).location.search = SEARCH;
    localStorage.setItem(SAVE_KEY, '{"state":{"coins":123},"version":1}');
    const [dates, clock, seasons] = await Promise.all([
        import('./dates'), import('../themes/03-nong-trai/clock'), import('../themes/03-nong-trai/seasons'),
    ]);
    await import('../themes/03-nong-trai/store');
    return { dates, clock, seasons };
}

afterEach(() => {
    vi.unstubAllEnvs();
    (window as any).location.search = '';
    localStorage.clear();
});

describe('tham số thử nghiệm qua URL', () => {
    it('production: bỏ qua mọi cờ, không xoá save', async () => {
        const { dates, clock, seasons } = await loadAs('production');
        expect(localStorage.getItem(SAVE_KEY)).not.toBeNull();
        expect(dates.UNLOCK_ALL).toBe(false);
        expect(dates.today().getFullYear()).toBe(new Date().getFullYear());
        expect(dates.today().getMonth()).toBe(new Date().getMonth());
        expect(clock.FARM_DEV).toBe(false);
        expect(clock.FARM_SPEED).toBe(1);
        expect(clock.FORCE_HOUR).toBeNull();
        expect(seasons.seasonIndex(new Date(2026, 11, 6))).toBe(0);
    });

    it('build QA: cờ có hiệu lực', async () => {
        const { dates, clock } = await loadAs('qa');
        expect(localStorage.getItem(SAVE_KEY)).toBeNull();
        expect(dates.UNLOCK_ALL).toBe(true);
        expect(dates.today().getFullYear()).toBe(2027);
        expect(clock.FARM_SPEED).toBe(120);
        expect(clock.FORCE_HOUR).toBe(20);
    });

    it('dev: cờ có hiệu lực', async () => {
        const { clock } = await loadAs('dev');
        expect(clock.FARM_DEV).toBe(true);
    });
});
