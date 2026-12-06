import { describe, expect, it } from 'vitest';
import { CROPS, DECOR, TREE } from './data';
import { TREE_TEXT, LETTERS, LETTER_HINTS, SEASON_TEXT } from './dialogue';
import { SEASONS, SEASON_COUNT, farmDay, seasonIndex, seasonProgress, seasonStart, yearDone } from './seasons';
import { LETTER_ORDER, makeDaily, treeCap } from './store';

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12);

describe('seasonIndex', () => {
    it('trước ngày mở vẫn là mùa 1', () => expect(seasonIndex(d(2026, 11, 30))).toBe(0));
    it('06/12/2026 là mùa 1', () => expect(seasonIndex(d(2026, 12, 6))).toBe(0));
    it('05/01/2027 vẫn mùa 1', () => expect(seasonIndex(d(2027, 1, 5))).toBe(0));
    it('06/01/2027 sang mùa 2', () => expect(seasonIndex(d(2027, 1, 6))).toBe(1));
    it('06/02/2027 (mùng 1 Tết) là mùa 3', () => expect(seasonIndex(d(2027, 2, 6))).toBe(2));
    it('06/05/2027 là mùa cuối', () => expect(seasonIndex(d(2027, 5, 6))).toBe(5));
    it('sau 1 năm vẫn giữ mùa cuối', () => expect(seasonIndex(d(2028, 1, 1))).toBe(SEASON_COUNT - 1));
});

describe('yearDone · seasonProgress · farmDay', () => {
    it('tròn 1 năm vào 06/06/2027', () => {
        expect(yearDone(d(2027, 6, 5))).toBe(false);
        expect(yearDone(d(2027, 6, 6))).toBe(true);
    });
    it('đếm ngày trong mùa', () => {
        const p = seasonProgress(d(2026, 12, 10));
        expect(p).toMatchObject({ k: 0, day: 5, length: 31, left: 27 });
    });
    it('ngày đầu tiên ở nông trại là ngày 1', () => expect(farmDay(d(2026, 12, 6))).toBe(1));
    it('mùa sau bắt đầu đúng mùng 6', () => expect(seasonStart(3).getDate()).toBe(6));
});

describe('dữ liệu mùa đủ & khớp', () => {
    it('mỗi mùa có cây, đồ trang trí, chữ riêng', () => {
        expect(SEASONS).toHaveLength(SEASON_COUNT);
        for (const s of SEASONS) {
            expect(CROPS[s.crop]).toBeTruthy();
            expect(DECOR[s.decor]).toBeTruthy();
            expect(SEASON_TEXT[s.id].name).toBeTruthy();
        }
    });
    it('đủ 36 lời nhắn cho Cây Thương Thương', () => expect(TREE_TEXT.hearts).toHaveLength(TREE.total));
    it('mọi lá thư đều có nội dung và gợi ý', () => {
        for (const id of LETTER_ORDER) {
            expect(LETTERS[id]?.body).toBeTruthy();
            expect(id in LETTER_HINTS).toBe(true); // null = thư cột mốc không ghi điều kiện (cho nhẹ nhàng)
        }
    });
    it('số trái tim mở theo mùa', () => {
        expect(treeCap(0)).toBe(6);
        expect(treeCap(2)).toBe(18);
        expect(treeCap(5)).toBe(TREE.total);
    });
});

describe('nhiệm vụ hằng ngày', () => {
    const s = { level: 10, animals: [{ id: 1, kind: 'chicken' as const }] };
    it('cùng một ngày ra cùng một bộ nhiệm vụ', () => expect(makeDaily('2027-01-01', s)).toEqual(makeDaily('2027-01-01', s)));
    it('3 nhiệm vụ khác loại nhau', () => {
        const kinds = makeDaily('2027-03-08', s).tasks.map((t) => t.kind);
        expect(kinds).toHaveLength(3);
        expect(new Set(kinds).size).toBe(3);
    });
    it('chưa có vật nuôi thì không có nhiệm vụ cho thú ăn', () => {
        for (let k = 1; k <= 28; k++) {
            const tasks = makeDaily(`2027-02-${String(k).padStart(2, '0')}`, { level: 1, animals: [] }).tasks;
            expect(tasks.some((t) => t.kind === 'feed' || t.kind === 'order')).toBe(false);
        }
    });
});
