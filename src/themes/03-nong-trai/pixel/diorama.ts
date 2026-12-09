import { assetUrl } from '../../../core/assets';
import { useFarm } from '../store';
import { seasonIndex } from '../seasons';
import { TREE } from '../data';
import { farmhouse } from './structures';
import { textureFoliage, texturedSoil } from './materials';
import { chick, chicken, loveTree, loveTreeSlots, treeHeart, TREE_HEART_COLORS, teaShop } from './art';

// Cảnh nông trại thu nhỏ bằng pixel (cùng sprite với game) cho trang home: ảnh polaroid và nền khi rê chuột.
// Chỉ vẽ lên canvas 2D từ ảnh gốc, không tạo normal map → nhẹ, vẽ được ngay ở home.

const NAMES = ['grass', 'dirt', 'plants', 'biom', 'fences'] as const;
type Name = (typeof NAMES)[number];
let raw: Promise<Record<Name, HTMLImageElement>> | null = null;

export function loadDioramaArt() {
    raw ??= Promise.all(NAMES.map(async (n) => {
        const img = new Image();
        img.src = assetUrl(`pixel/${n}.png`);
        await img.decode();
        return [n, img] as const;
    })).then((list) => Object.fromEntries(list) as Record<Name, HTMLImageElement>);
    return raw;
}

const SKY = ['#a4cced', '#b1d6f1', '#c2ddf3', '#d5e9f3', '#f0f2e6'];

/** Chỉ bầu trời + mặt trời (vẽ ngay, chưa cần ảnh) */
export function paintSky(ctx: CanvasRenderingContext2D, w: number, h: number, horizon: number) {
    ctx.imageSmoothingEnabled = false;
    const band = Math.max(1, Math.ceil(horizon / SKY.length));
    SKY.forEach((c, k) => { ctx.fillStyle = c; ctx.fillRect(0, k * band, w, band); });
    ctx.fillRect(0, SKY.length * band, w, h);
    // mặt trời pixel
    const sx = Math.round(w * 0.84), sy = Math.round(Math.min(h * 0.16, horizon * 0.35)), r = 6;
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
        const d = Math.hypot(x, y);
        if (d <= r) { ctx.fillStyle = d < r - 2 ? '#ffe57a' : '#ffd24a'; ctx.fillRect(sx + x, sy + y, 1, 1); }
        else if (d <= r + 2 && (x + y) % 2 === 0) { ctx.fillStyle = '#fff6c9'; ctx.fillRect(sx + x, sy + y, 1, 1); }
    }
}

/** Mây pixel (canvas riêng để trôi) */
export function pixelCloud(seed: number) {
    const c = document.createElement('canvas');
    c.width = 34;
    c.height = 14;
    const ctx = c.getContext('2d')!;
    const puffs = [[8, 8, 6], [16, 6, 7], [24, 8, 6], [12, 10, 5], [21, 10, 5]].map(([x, y, r], k) => [x + ((seed * (k + 3)) % 3) - 1, y, r]);
    const fill = (col: string, dy: number) => {
        ctx.fillStyle = col;
        for (const [px, py, r] of puffs) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r && py + y + dy < 14) ctx.fillRect(px + x, py + y + dy, 1, 1);
    };
    fill('#dcebfa', 1);
    fill('#fff9ed', 0);
    ctx.fillStyle = '#f4f0e7';
    ctx.fillRect(7, 9, 6, 1);
    ctx.fillRect(14, 8, 12, 1);
    ctx.fillRect(13, 10, 14, 1);
    return c;
}

type Opts = { compact?: boolean; noCritters?: boolean }; // noCritters: Gà Bông / gà mái vẽ riêng (sprite động)

/** Vẽ cả cảnh: trời, đồi, cỏ, ruộng có cây chín, nhà mái hồng, Cây Thương Thương (đúng mùa, đúng số trái tim), Gà Bông */
export function paintDiorama(ctx: CanvasRenderingContext2D, w: number, h: number, img: Record<Name, HTMLImageElement>, opts: Opts = {}) {
    const compact = !!opts.compact;
    const groundY = Math.round(h - (compact ? 34 : Math.min(64, h * 0.32)));
    paintSky(ctx, w, h, groundY);
    // đồi xa 2 lớp
    const hill = (base: number, amp: number, f: number, ph: number, col: string, rim: string) => {
        for (let x = 0; x < w; x++) {
            const y = Math.round(base + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph * 2) * amp * 0.3);
            ctx.fillStyle = rim; ctx.fillRect(x, y, 1, 1);
            ctx.fillStyle = col; ctx.fillRect(x, y + 1, 1, groundY - y);
        }
    };
    hill(groundY - (compact ? 12 : 20), compact ? 3 : 5, 0.05, 0.8, '#c4e5a6', '#dcf2c8');
    hill(groundY - (compact ? 6 : 10), compact ? 2 : 3, 0.08, 2.4, '#acd98a', '#c9eaab');
    // cỏ: ô 16×16 trong sheet grass
    for (let y = groundY; y < h; y += 16) for (let x = 0; x < w; x += 16) {
        const k = ((x * 7 + y * 13) / 16) % 5;
        ctx.drawImage(img.grass, k < 1 ? 32 : 16, k < 3 ? 0 : 16, 16, 16, x, y, 16, 16);
    }
    ctx.fillStyle = 'rgba(145, 164, 116, 0.25)';
    ctx.fillRect(0, groundY, w, h - groundY);
    const base = groundY + (compact ? 22 : 28);
    const sprite = (src: CanvasImageSource, sx: number, sy: number, sw: number, sh: number, x: number, y: number) =>
        ctx.drawImage(src, sx, sy, sw, sh, Math.round(x - sw / 2), Math.round(y - sh), sw, sh);
    const canvas = (c: HTMLCanvasElement, x: number, y: number) => ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height));

    // nhà mái hồng (trái) · Cây Thương Thương (phải) · ruộng ở giữa
    const houseX = compact ? w * 0.23 : w * 0.18;
    canvas(farmhouse(), houseX, base - 4);
    const st = useFarm.getState();
    const picked = Math.min(st.tree.picked, TREE.total);
    const treeX = compact ? w * 0.75 : w * 0.8;
    const treeY = base - 2;
    if (!compact && w > 285 && st.decor.swing) canvas(teaShop('idle'), treeX + 48, base + 8);
    canvas(loveTree(seasonIndex(), picked >= TREE.hearts), treeX, treeY);
    loveTreeSlots().slice(0, picked).forEach(([sx, sy], k) => {
        const hc = treeHeart(...TREE_HEART_COLORS[Math.floor(k / TREE.perSeason)]);
        ctx.drawImage(hc, Math.round(treeX + sx - 3), Math.round(treeY + sy - 3));
    });
    // ruộng: mảnh đất xới + cây chín (củ cải, cà rốt, dâu tây)
    const rows = [10, 2, 4];
    const plots = compact ? 1 : 3;
    const fieldX = compact ? w * 0.5 - 16 : w * 0.5 - 48;
    const crop = document.createElement('canvas');
    crop.width = crop.height = 16;
    const cropCtx = crop.getContext('2d')!;
    const soil = document.createElement('canvas');
    soil.width = soil.height = 32;
    soil.getContext('2d')!.drawImage(img.dirt, 24, 56, 32, 32, 0, 0, 32, 32);
    texturedSoil(soil, 'wet');
    for (let k = 0; k < plots; k++) {
        const x = fieldX + k * 32, y = h - (compact ? 30 : 36);
        ctx.drawImage(soil, Math.round(x), Math.round(y));
        cropCtx.clearRect(0, 0, 16, 16);
        cropCtx.drawImage(img.plants, 5 * 16, rows[k % rows.length] * 16, 16, 16, 0, 0, 16, 16);
        textureFoliage(crop, 'crop');
        for (const [dx, dy] of [[8, 16], [24, 16], [8, 30], [24, 30]]) canvas(crop, x + dx, y + dy);
    }
    // hoa cỏ, hàng rào trước nhà
    const flowers: [number, number][] = [[96, 32], [96, 48], [112, 48], [80, 48]];
    for (let k = 0; k < (compact ? 3 : 7); k++) {
        const [fx, fy] = flowers[k % flowers.length];
        const x = (w * (0.08 + k * 0.137)) % w;
        sprite(img.biom, fx, fy, 16, 16, x, h - 2 - (k % 2) * 6);
    }
    if (!compact) for (let x = houseX - 40; x < houseX + 48; x += 16) sprite(img.fences, x === houseX - 40 ? 16 : 32, 48, 16, 16, x, base + 10);
    // Gà Bông cạnh nhà, gà mái gần ruộng
    if (opts.noCritters) return;
    canvas(chick('stand'), compact ? houseX - 20 : houseX + 30, base + 6);
    if (!compact) canvas(chicken('stand'), fieldX + plots * 32 + 14, h - 8);
}
