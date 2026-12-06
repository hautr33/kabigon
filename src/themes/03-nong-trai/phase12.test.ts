import { describe, expect, it } from 'vitest';
import { STREAK_GIFTS, TREE } from './data';
import { TREE_TEXT } from './dialogue';
import { TREE_H, loveTreeSlots } from './pixel/art';
import { useFarm } from './store';

describe('Cây Thương Thương: 36 chỗ treo trái tim', () => {
    const slots = loveTreeSlots();
    it('đủ chỗ cho mọi trái tim', () => expect(slots).toHaveLength(TREE.total));
    it('đủ lời nhắn cho mọi chỗ', () => expect(TREE_TEXT.hearts).toHaveLength(slots.length));
    it('nằm trong tán (trên thân cây)', () => slots.forEach(([x, y]) => { expect(Math.abs(x)).toBeLessThan(36); expect(y).toBeLessThan(-20); expect(y).toBeGreaterThan(-TREE_H); }));
    it('không chồng lên nhau', () => {
        for (let i = 0; i < slots.length; i++) for (let j = i + 1; j < slots.length; j++) {
            expect(Math.hypot(slots[i][0] - slots[j][0], slots[i][1] - slots[j][1])).toBeGreaterThanOrEqual(4);
        }
    });
    it('cố định giữa các lần vẽ', () => expect(loveTreeSlots()).toEqual(slots));
});

describe('quà ghé thăm theo tổng số lần ghé (không phạt bỏ ngày)', () => {
    it('lần ghé đầu tiên nhận quà số 1, cùng ngày không nhận lại', () => {
        useFarm.setState({ login: { streak: 0, days: 0 } });
        const c = useFarm.getState().checkIn();
        expect(c?.visits).toBe(1);
        expect(c?.gift).toEqual(STREAK_GIFTS[0]);
        expect(useFarm.getState().checkIn()).toBeNull();
    });
    it('bỏ nhiều ngày vẫn đi tiếp vòng quà, không quay về quà đầu', () => {
        useFarm.setState({ login: { last: '2020-01-01', streak: 3, days: 6 } });
        const c = useFarm.getState().checkIn();
        expect(c?.visits).toBe(7);
        expect(c?.gift).toEqual(STREAK_GIFTS[6]);
        expect(useFarm.getState().login.days).toBe(7);
    });
});
