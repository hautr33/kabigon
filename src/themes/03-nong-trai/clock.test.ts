import { describe, expect, it } from 'vitest';
import { fmtDuration, fmtLeft, lighting, sunPath } from './clock';

describe('fmtLeft', () => {
    it('dưới 1 phút ghi giây', () => expect(fmtLeft(45_000)).toBe('45 giây'));
    it('phút:giây', () => expect(fmtLeft(135_000)).toBe('02:15'));
    it('giờ:phút:giây', () => expect(fmtLeft(4_805_000)).toBe('1:20:05'));
    it('số âm thành 0', () => expect(fmtLeft(-5)).toBe('0 giây'));
});

describe('fmtDuration', () => {
    it('phút', () => expect(fmtDuration(40)).toBe('40 phút'));
    it('giờ tròn', () => expect(fmtDuration(120)).toBe('2 giờ'));
    it('giờ lẻ phút', () => expect(fmtDuration(90)).toBe('1 giờ 30 phút'));
    it('phút lẻ giây (cối xay gió)', () => expect(fmtDuration(1.8)).toBe('1 phút 48 giây'));
});

describe('lighting', () => {
    it('nửa đêm tối hẳn', () => expect(lighting(0)).toEqual({ day: 0, dusk: 0 }));
    it('trưa sáng hẳn', () => expect(lighting(12)).toEqual({ day: 1, dusk: 0 }));
    it('luôn trong 0..1', () => {
        for (let h = 0; h <= 24; h += 0.25) {
            const { day, dusk } = lighting(h);
            expect(day).toBeGreaterThanOrEqual(0);
            expect(day).toBeLessThanOrEqual(1);
            expect(dusk).toBeGreaterThanOrEqual(0);
            expect(dusk).toBeLessThanOrEqual(1);
        }
    });
});

describe('sunPath', () => {
    it('kẹp trong 0..1', () => {
        expect(sunPath(2)).toBe(0);
        expect(sunPath(23)).toBe(1);
    });
});
