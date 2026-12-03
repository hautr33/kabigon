import { seededRand } from '../seasons';
import { Mask, Sprite, setPsgRandom } from './vendor/psg';
import { ZzSprite } from './vendor/zzsprite';

// Sinh sprite pixel bằng code, tô lại theo bảng màu pastel của Sprout Lands để hợp tông:
// - Bướm: pixel-sprite-generator (dáng cánh ngẫu nhiên theo khuôn, đối xứng trái phải)
// - Bọ / sâu: ZzSprite (dáng con vật nhỏ đối xứng, chế độ 4 tông xám rồi đổi sang màu)
// Cùng seed luôn ra cùng con → lưu seed là đủ (vd: bộ sưu tập bướm).

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// Bảng màu lấy theo tông Sprout Lands (nét viền nâu tím, màu pastel)
const INK = hex('#5b4a5e');
const WINGS: [string, string, string][] = [
    ['#f4a7b9', '#e07a9a', '#fde3ea'], // hồng
    ['#a8d8f0', '#6fa8d6', '#e2f4fc'], // xanh trời
    ['#ffd98a', '#f0a95a', '#fff3cf'], // vàng
    ['#c6b3f0', '#9a82d6', '#ece4ff'], // tím oải hương
    ['#b9e3a0', '#82c06a', '#e7f7da'], // xanh lá
    ['#ffbf9b', '#f08a6a', '#ffe7d9'], // cam đào
];
const SHELLS: [string, string, string][] = [
    ['#e0604f', '#a83f3f', '#f7a08a'], // bọ rùa đỏ
    ['#7cb35a', '#4f8a3f', '#b7dc96'], // sâu xanh
    ['#d6a65a', '#9c6f3a', '#f2d29a'], // bọ vàng
    ['#7b8fd6', '#4f5fa8', '#b7c3f2'], // bọ xanh dương
];

// Nửa con bướm (cột phải là thân), lật đối xứng ra đủ con
// -1 luôn là viền · 0 trống · 1 ngẫu nhiên trống/thân · 2 ngẫu nhiên viền/thân
const WING_MASK = [
    0, 2, 2, 0, 0, 0,
    2, 1, 1, 2, 0, 0,
    2, 1, 1, 1, 2, -1,
    0, 2, 1, 1, 1, -1,
    0, 0, 2, 1, 1, -1,
    0, 2, 1, 1, 2, -1,
    2, 1, 1, 2, 0, -1,
    0, 2, 2, 0, 0, 0,
];

function paint(w: number, h: number, at: (x: number, y: number) => RGB | null): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const col = at(x, y);
            if (!col) continue;
            const i = (y * w + x) * 4;
            img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255;
        }
    }
    ctx.putImageData(img, 0, 0);
    return c;
}

/** Một con bướm 12×8 px theo seed */
export function butterfly(seed: number): HTMLCanvasElement {
    const rand = seededRand(`butterfly-${seed}`);
    setPsgRandom(rand);
    const s = new Sprite(new Mask(WING_MASK, 6, 8, true, false), true);
    setPsgRandom(Math.random);
    const [base, dark, light] = WINGS[Math.floor(rand() * WINGS.length)].map(hex);
    const cx = s.width / 2;
    return paint(s.width, s.height, (x, y) => {
        const v = s.getData(x, y);
        if (v === 0) return null;
        const body = x === cx - 1 || x === cx;
        if (v === -1) return body ? INK : dark;
        // đốm sáng ở mép cánh trên, phần còn lại màu chính
        return y < 3 && Math.abs(x - cx) > 2 ? light : base;
    });
}

/** Một con bọ nhỏ 12×12 px theo seed (ZzSprite) */
export function bug(seed: number): HTMLCanvasElement {
    const size = 12;
    const raw = document.createElement('canvas');
    raw.width = raw.height = size;
    const ctx = raw.getContext('2d')!;
    ZzSprite(ctx, 0, 0, seed, size, 1);
    const d = ctx.getImageData(0, 0, size, size).data;
    const [base, dark, light] = SHELLS[seed % SHELLS.length].map(hex);
    return paint(size, size, (x, y) => {
        const i = (y * size + x) * 4;
        if (d[i + 3] < 128) return null;
        const g = d[i]; // 4 tông xám: 0 viền · 0x44 tối · 0x99 vừa · 0xff sáng
        return g < 0x20 ? INK : g < 0x70 ? dark : g < 0xc0 ? base : light;
    });
}
