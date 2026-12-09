import { describe, expect, it } from 'vitest';
import {
    ANIMALS, ANIMAL_ORDER, BUMPER, CROPS, CROP_ORDER, ITEMS, LEVEL_HEARTS, MAX_LEVEL, PLOT_COSTS, START_PLOTS, TASKS_PER_DAY, taskReward, xpToNext,
    type AnimalKind, type CropId,
} from './data';
import { seasonIndex, seasonOfCrop } from './seasons';
import { TREE, VOUCHER_HEARTS } from './data';

// Mô phỏng nhịp chơi 6 tháng: bé ghé 2 lần mỗi ngày (8h sáng, 21h tối), mỗi lần vài phút:
// hái hết ruộng, gieo cây lớn kịp tới lần ghé sau, giao ~1/3 nông sản qua đơn hàng (giá ×1.5), cho thú ăn, làm 3 nhiệm vụ.
// Dùng để chỉnh data.ts: chạy `npm test` sẽ in bảng cấp độ theo ngày.
// visit(day): bé có ghé ngày đó không (mặc định ngày nào cũng ghé). Ngày vắng: ruộng đứng yên chờ, không làm nhiệm vụ.
export function simulate(days: number, need: (level: number) => number = xpToNext, visit: (day: number) => boolean = () => true) {
    let level = 1, xp = 0, coins = 120, hearts = 0, plots = START_PLOTS;
    const animals: AnimalKind[] = [];
    const field: { crop: CropId; ready: number }[] = [];
    const log: Record<number, { level: number; coins: number; plots: number; animals: number; hearts: number }> = {};
    const gain = (n: number) => {
        xp += n;
        while (level < MAX_LEVEL && xp >= need(level)) { xp -= need(level); level++; hearts += LEVEL_HEARTS; }
    };
    const sessions = [8, 21];
    for (let day = 0; day < days; day++) {
        const season = Math.min(5, Math.floor(day / 30.4));
        if (!visit(day)) { log[day + 1] = { level, coins: Math.round(coins), plots, animals: animals.length, hearts }; continue; }
        sessions.forEach((h, si) => {
            const t = day * 24 + h;
            const next = si === 0 ? day * 24 + sessions[1] : (day + 1) * 24 + sessions[0];
            // hái
            for (let i = field.length - 1; i >= 0; i--) {
                const f = field[i];
                if (f.ready > t) continue;
                const c = CROPS[f.crop];
                gain(c.xp + 1);
                const n = c.yield * (1 + BUMPER.chance * (BUMPER.factor - 1)); // kỳ vọng có được mùa
                const viaOrder = n / 3;
                coins += (n - viaOrder) * c.price + viaOrder * c.price * 1.5;
                gain(Math.round(viaOrder * ITEMS[f.crop].xp * 1.2));
                field.splice(i, 1);
            }
            // vật nuôi (ăn từ kho, coi như luôn đủ)
            for (const a of animals) {
                const d = ANIMALS[a];
                if (d.produceMin / 60 <= next - t || si === 0) { gain(d.xp + 1); coins += ITEMS[d.product].price - d.feed.n * ITEMS[d.feed.item].price; }
            }
            // mở đất, mua thú (giữ lại ít xu để mua hạt)
            while (plots < START_PLOTS + PLOT_COSTS.length) {
                const cost = PLOT_COSTS[plots - START_PLOTS];
                if (level < cost.level || coins < cost.coins + 200) break;
                coins -= cost.coins; plots++; gain(5);
            }
            for (const a of ANIMAL_ORDER) {
                const d = ANIMALS[a];
                if (level >= d.level && animals.filter((x) => x === a).length < d.max && coins > d.price + 300) { coins -= d.price; animals.push(a); }
            }
            // gieo: cây nhiều kinh nghiệm nhất mà lớn kịp tới lần ghé sau
            const gap = (next - t) * 60;
            const open = CROP_ORDER.filter((c) => CROPS[c].level <= level && (seasonOfCrop(c) ?? 0) <= season && CROPS[c].growMin <= gap);
            const best = open.sort((a, b) => CROPS[b].xp - CROPS[a].xp)[0] ?? 'radish';
            while (field.length < plots && coins >= CROPS[best].seed) {
                coins -= CROPS[best].seed;
                field.push({ crop: best, ready: t + CROPS[best].growMin / 60 });
                gain(2); // gieo + tưới
            }
        });
        // nhiệm vụ, cây Thương Thương
        const r = taskReward(level);
        gain(r.xp * TASKS_PER_DAY + 5);
        coins += r.coins * TASKS_PER_DAY;
        log[day + 1] = { level, coins: Math.round(coins), plots, animals: animals.length, hearts };
    }
    return log;
}

describe('nhịp chơi 6 tháng (ghé 2 lần/ngày)', () => {
    const log = simulate(182);
    it('in bảng', () => {
        const rows = [1, 3, 7, 14, 30, 60, 90, 120, 150, 182].map((d, k, a) => ({ ngày: d, ...log[d], 'xu/ngày': k ? Math.round((log[d].coins - log[a[k - 1]].coins) / (d - a[k - 1])) : 0 }));
        console.table(rows);
    });
    it('tuần đầu lên cấp đều đều (cấp 4–8)', () => expect(log[7].level).toBeGreaterThanOrEqual(4));
    it('tuần đầu chưa lên quá nhanh', () => expect(log[7].level).toBeLessThanOrEqual(8));
    it('hết tháng đầu khoảng cấp 9–14', () => { expect(log[30].level).toBeGreaterThanOrEqual(9); expect(log[30].level).toBeLessThanOrEqual(14); });
    it('6 tháng vẫn còn cấp để lên (khoảng 26–40)', () => { expect(log[182].level).toBeGreaterThanOrEqual(26); expect(log[182].level).toBeLessThanOrEqual(40); });
    it('mở hết đất trong khoảng tháng 2–4', () => {
        const all = START_PLOTS + PLOT_COSTS.length;
        const day = Object.entries(log).find(([, v]) => v.plots >= all)?.[0];
        expect(Number(day)).toBeGreaterThan(30);
        expect(Number(day)).toBeLessThan(130);
    });
});

// Bé ghé thưa (2–3 ngày một lần, đôi khi vắng cả tuần): không bị phạt, chỉ chậm hơn
const sparse = (day: number) => day % 7 === 0 || day % 7 === 3 || (day % 7 === 5 && day % 14 !== 5);
const weekly = (day: number) => day % 7 === 0;

describe('nhịp chơi khi ghé thưa', () => {
    const daily = simulate(182), rare = simulate(182, xpToNext, sparse), week = simulate(182, xpToNext, weekly);
    it('in bảng', () => {
        console.table([7, 30, 90, 182].map((d) => ({ ngày: d, 'mỗi ngày': daily[d].level, '2–3 ngày': rare[d].level, 'mỗi tuần': week[d].level, 'xu 2–3 ngày': rare[d].coins })));
    });
    it('ghé 2–3 ngày một lần vẫn lên cấp đều (≥ cấp 15 sau 6 tháng)', () => expect(rare[182].level).toBeGreaterThanOrEqual(15));
    it('ghé mỗi tuần vẫn có tiến bộ', () => expect(week[182].level).toBeGreaterThanOrEqual(8));
});

// Cây Thương Thương: tưới mỗi lần ghé (1 lần/ngày), hái ngay khi có trái. Ngày thật từ 06/12/2026.
export function simulateTree(days: number, visit: (day: number) => boolean = () => true) {
    let picked = 0, drops = 0;
    const log: Record<number, number> = {};
    for (let day = 0; day < days; day++) {
        if (visit(day)) {
            const cap = Math.min(TREE.total, TREE.perSeason * (seasonIndex(new Date(2026, 11, 6 + day)) + 1));
            if (picked < TREE.hearts) picked++;
            else if (picked < cap && ++drops >= TREE.drops) { drops = 0; picked++; }
        }
        log[day + 1] = picked;
    }
    return log;
}

describe('trái tim và phiếu hẹn hò theo nhịp ghé', () => {
    const days = 183; // 06/12/2026 → 06/06/2027
    const pats = { 'mỗi ngày': () => true, '2–3 ngày': sparse, 'mỗi tuần': weekly } as const;
    const res = Object.fromEntries(Object.entries(pats).map(([k, f]) => [k, simulateTree(days, f)]));
    it('in bảng', () => {
        console.table([7, 30, 60, 90, 120, 150, days].map((d) => ({ ngày: d, ...Object.fromEntries(Object.entries(res).map(([k, l]) => [k, l[d]])) })));
        const vouchers = (picked: number) => Object.values(VOUCHER_HEARTS).filter((n) => n <= picked).length;
        console.table(Object.entries(res).map(([k, l]) => ({ nhịp: k, 'phiếu sau 1 tháng': vouchers(l[30]), 'phiếu sau 6 tháng': vouchers(l[days]) })));
    });
    it('ghé mỗi ngày: đủ 36 trái tim trước ngày tròn năm', () => expect(res['mỗi ngày'][days]).toBe(TREE.total));
    it('ghé 2–3 ngày một lần vẫn hái được phần lớn (≥ 24)', () => expect(res['2–3 ngày'][days]).toBeGreaterThanOrEqual(24));
    it('tuần đầu ai cũng có phiếu đầu tiên', () => expect(res['2–3 ngày'][7]).toBeGreaterThanOrEqual(VOUCHER_HEARTS.tea));
});
