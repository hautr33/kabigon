import { Rectangle, Texture } from 'pixi.js';
import { assetUrl } from '../../../core/assets';
import type { CropId, ItemId } from '../data';
import * as A from './art';
import { butterfly } from './critters';
import { makeNormalMap, toCanvas, type ImgLike } from './normalMap';

// Kho hình pixel của nông trại: sprite Sprout Lands (Cup Nooble) + sprite tự vẽ (art.ts).
// Mỗi hình có một cặp texture: màu (d) và normal map (n, tự tạo) để đèn chiếu ra khối.

export type Pair = { d: Texture; n: Texture };
export type Stage = 'seed' | 'sprout' | 'young' | 'mature' | 'ripe';

const FILES = [
    'grass', 'dirt', 'fences', 'biom', 'plants', 'trees', 'cherry', 'house', 'xmas', 'chicken-house', 'items', 'fish', 'brick', 'egg', 'milk', 'winter', 'fx-water',
] as const;
type SheetName = (typeof FILES)[number];

const imgs = {} as Record<SheetName, HTMLImageElement>;
const sheets = {} as Record<SheetName, Pair>;
const reg = new Map<string, Pair>();
let loading: Promise<void> | null = null;

export const FX_WATER = { frames: 17, ms: 50, w: 40, h: 24, pivot: [20, 15] } as const;

const nearest = (t: Texture) => { t.source.scaleMode = 'nearest'; return t; };
function pairFrom(src: ImgLike, bevel = 4): Pair {
    return { d: nearest(Texture.from(toCanvas(src))), n: nearest(Texture.from(makeNormalMap(src, bevel))) };
}
const sub = (p: Pair, x: number, y: number, w: number, h: number): Pair => ({
    d: new Texture({ source: p.d.source, frame: new Rectangle(x, y, w, h) }),
    n: new Texture({ source: p.n.source, frame: new Rectangle(x, y, w, h) }),
});
const set = (key: string, p: Pair) => { reg.set(key, p); return p; };

/** Lấy cặp texture theo tên (đã tải xong) */
export function pt(key: string): Pair {
    const p = reg.get(key);
    if (!p) throw new Error(`Thiếu hình pixel: ${key}`);
    return p;
}
export const has = (key: string) => reg.has(key);
export const sheetImg = (name: SheetName) => imgs[name];

// ---------------- Cây trồng: hàng trong Farming Plants v2 (cột 1..5 = hạt → chín) ----------------
type CropArt = { row: number; tall?: boolean; tint?: (r: number, g: number, b: number) => [number, number, number] | null; cobs?: boolean };
export const CROP_ART: Record<CropId, CropArt> = {
    radish: { row: 10 }, carrot: { row: 2 }, rice: { row: 8 }, corn: { row: 23, tall: true, cobs: true }, tomato: { row: 29, tall: true },
    strawberry: { row: 4 }, sunflower: { row: 1, tall: true }, pumpkin: { row: 9 }, watermelon: { row: 19 }, rose: { row: 11 },
    cabbage: { row: 7 }, mum: { row: 11, tint: A.pinkToYellow }, tulip: { row: 6, tint: A.blueToPink }, blueberry: { row: 21 },
    pineapple: { row: 25, tall: true }, lavender: { row: 30 },
};
const STAGE_COL: Record<Stage, number> = { seed: 1, sprout: 2, young: 3, mature: 4, ripe: 5 };

// ---------------- Biểu tượng nông sản (dùng cả trong cảnh lẫn giao diện) ----------------
type Icon = { sheet: SheetName; x: number; y: number; w?: number; h?: number; filter?: string };
export const ITEM_ICON: Partial<Record<ItemId, Icon>> = {
    radish: { sheet: 'items', x: 16, y: 144 }, carrot: { sheet: 'items', x: 16, y: 16 }, rice: { sheet: 'items', x: 16, y: 112 },
    corn: { sheet: 'items', x: 16, y: 0 }, tomato: { sheet: 'items', x: 16, y: 48 }, strawberry: { sheet: 'items', x: 48, y: 160 },
    sunflower: { sheet: 'items', x: 48, y: 0 }, pumpkin: { sheet: 'items', x: 16, y: 128 }, watermelon: { sheet: 'items', x: 64, y: 48 },
    rose: { sheet: 'items', x: 16, y: 160 }, cabbage: { sheet: 'items', x: 16, y: 96 },
    mum: { sheet: 'items', x: 16, y: 160, filter: 'hue-rotate(48deg) saturate(1.6) brightness(1.1)' },
    tulip: { sheet: 'items', x: 16, y: 192, filter: 'hue-rotate(140deg) saturate(1.3)' },
    blueberry: { sheet: 'items', x: 48, y: 80 }, pineapple: { sheet: 'items', x: 48, y: 112 }, lavender: { sheet: 'items', x: 16, y: 176 },
    egg: { sheet: 'egg', x: 0, y: 0 }, milk: { sheet: 'milk', x: 16, y: 0 },
    perch: { sheet: 'fish', x: 80, y: 0 }, carp: { sheet: 'fish', x: 64, y: 0 }, koi: { sheet: 'fish', x: 48, y: 0 },
};
const SHEET_SIZE: Record<SheetName, [number, number]> = {
    grass: [160, 128], dirt: [128, 128], fences: [64, 64], biom: [144, 80], plants: [112, 528], trees: [192, 128], cherry: [160, 80], house: [192, 192],
    xmas: [384, 64], 'chicken-house': [48, 48], items: [80, 224], fish: [160, 80], brick: [288, 80], egg: [16, 16], milk: [64, 16], winter: [240, 144], 'fx-water': [160, 120],
};

let woolUrl = '';
/** Kiểu CSS để vẽ biểu tượng nông sản pixel trong giao diện (React) */
export function itemIconCss(id: ItemId): Record<string, string> {
    if (id === 'wool') {
        woolUrl ||= A.wool().toDataURL();
        return { backgroundImage: `url(${woolUrl})`, backgroundSize: '100% 100%' };
    }
    const ic = ITEM_ICON[id];
    if (!ic) return {};
    const [sw, sh] = SHEET_SIZE[ic.sheet];
    const w = ic.w ?? 16, h = ic.h ?? 16;
    return {
        backgroundImage: `url(${assetUrl(`pixel/${ic.sheet}.png`)})`,
        backgroundSize: `${(sw / w) * 100}% ${(sh / h) * 100}%`,
        backgroundPosition: `${sw === w ? 0 : (ic.x / (sw - w)) * 100}% ${sh === h ? 0 : (ic.y / (sh - h)) * 100}%`,
        ...(ic.filter ? { filter: ic.filter } : {}),
    };
}

async function loadImg(name: SheetName) {
    const img = new Image();
    img.src = assetUrl(`pixel/${name}.png`);
    await img.decode();
    imgs[name] = img;
}

/** Tải mọi hình pixel một lần (gọi trước khi dựng cảnh) */
export function loadPixelArt(): Promise<void> {
    // font pixel cho chữ trong cảnh (Pixi chỉ vẽ đúng font đã tải xong)
    const fonts = document.fonts ? Promise.all(['16px FmPixel', '16px FmTitle'].map((f) => document.fonts.load(f).catch(() => []))) : Promise.resolve();
    // lỗi (mất mạng giữa chừng) → bỏ Promise hỏng để lần sau bấm "Thử lại" tải lại từ đầu
    loading ??= Promise.all([...FILES.map(loadImg), fonts]).then(build).catch((e) => { loading = null; throw e; });
    return loading;
}

function canvasCrop(src: CanvasImageSource, x: number, y: number, w: number, h: number) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(src, x, y, w, h, 0, 0, w, h);
    return c;
}

function build() {
    const bevel: Partial<Record<SheetName, number>> = { grass: 2, dirt: 2, fences: 3, plants: 3, items: 3, trees: 5, cherry: 5, house: 5, brick: 5, xmas: 5 };
    for (const f of FILES) sheets[f] = pairFrom(imgs[f], bevel[f] ?? 4);
    const S = sheets;
    const code = (key: string, c: HTMLCanvasElement, b = 4) => set(key, pairFrom(c, b));

    // ---- cây trồng ----
    for (const [id, art] of Object.entries(CROP_ART) as [CropId, CropArt][]) {
        const h = art.tall ? 32 : 16;
        const y = (art.tall ? art.row - 1 : art.row) * 16;
        for (const [st, col] of Object.entries(STAGE_COL) as [Stage, number][]) {
            let c = canvasCrop(imgs.plants, col * 16, y, 16, h);
            if (art.tint) c = A.recolor(c, art.tint);
            if (art.cobs && (st === 'ripe' || st === 'mature')) addCobs(c, st === 'ripe');
            code(`crop-${id}-${st}`, c, 3);
            if (st === 'mature') code(`crop-${id}-withered`, A.recolor(c, A.withered), 3);
        }
    }
    // ---- biểu tượng nông sản (bong bóng trên đầu vật nuôi, đơn hàng) ----
    for (const [id, ic] of Object.entries(ITEM_ICON) as [ItemId, Icon][]) {
        let c = canvasCrop(imgs[ic.sheet], ic.x, ic.y, ic.w ?? 16, ic.h ?? 16);
        if (id === 'mum') c = A.recolor(c, A.pinkToYellow);
        if (id === 'tulip') c = A.recolor(c, A.blueToPink);
        code(`item-${id}`, c, 3);
    }
    code('item-wool', A.wool(), 3);

    // ---- đất ruộng (32×32): mảnh đất xới bo tròn trong Tilled Dirt ----
    const soil = () => {
        const c = document.createElement('canvas');
        c.width = c.height = 32;
        const ctx = c.getContext('2d')!;
        const D = imgs.dirt;
        ctx.drawImage(D, 24, 56, 32, 32, 0, 0, 32, 32); // mảnh đất bo tròn 28×28, chừa 2px quanh
        return c;
    };
    const furrows = (c: HTMLCanvasElement, color: string) => {
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = color;
        for (const y of [9, 17, 25]) for (let x = 4; x < 28; x++) if ((x + y) % 7) ctx.fillRect(x, y, 1, 1);
        return c;
    };
    code('soil-tilled', furrows(soil(), '#d1a877'), 2);
    code('soil-wet', A.recolor(furrows(soil(), '#a87a52'), (r, g, b) => [Math.round(r * 0.72), Math.round(g * 0.66), Math.round(b * 0.66 + 8)]), 2);
    code('soil-dry', (() => {
        const c = furrows(soil(), '#d1a877');
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#f3dfb8';
        for (const [x, y, w, h] of [[6, 5, 4, 1], [9, 6, 1, 3], [20, 12, 5, 1], [22, 13, 1, 2], [8, 21, 1, 4], [9, 24, 4, 1], [21, 26, 4, 1]]) ctx.fillRect(x, y, w, h);
        return c;
    })(), 2);
    code('soil-wild', (() => {
        const c = A.recolor(soil(), (r, g, b) => [Math.round(r * 0.9 + 10), Math.round(g * 0.95 + 14), Math.round(b * 0.85)]);
        const ctx = c.getContext('2d')!;
        const tuft = (x: number, y: number) => { ctx.fillStyle = '#7fb35e'; ctx.fillRect(x, y, 1, 2); ctx.fillRect(x + 2, y, 1, 2); ctx.fillStyle = '#9fcb6e'; ctx.fillRect(x + 1, y - 1, 1, 3); };
        for (const [x, y] of [[5, 6], [20, 4], [12, 14], [24, 18], [6, 23], [17, 25], [27, 9]]) tuft(x, y);
        ctx.fillStyle = '#a98a6a';
        for (const [x, y] of [[10, 8], [22, 10], [15, 20], [8, 15], [26, 26]]) ctx.fillRect(x, y, 2, 1);
        return c;
    })(), 2);

    // ---- nhà cửa ----
    set('house', sub(S.house, 64, 64, 64, 64)); // mái hồng
    set('barn', sub(S.brick, 96, 0, 96, 80));
    set('coop', sub(S['chicken-house'], 0, 0, 48, 48));
    for (let i = 0; i < 8; i++) set(`xmas-${i}`, sub(S.xmas, i * 48, 0, 48, 64));
    // hiệu ứng tưới (PixelFX, phương án A): lưới 4 cột, khung 40×24, tâm (20, 15)
    for (let i = 0; i < FX_WATER.frames; i++) set(`fx-water-${i}`, sub(S['fx-water'], (i % 4) * 40, Math.floor(i / 4) * 24, 40, 24));
    code('shop', A.stall(), 4);
    code('board', A.board(), 3);
    code('mailbox', A.mailbox(false), 3);
    code('mailbox-flag', A.mailbox(true), 3);
    code('sign', A.sign(), 3);
    code('windmill', A.windmill(), 5);
    code('windmill-blades', A.windmillBlades(), 2);
    code('pond', A.pond(), 6);
    for (const acc of ['none', 'beanie', 'mai'] as const) {
        code(`scarecrow-${acc}`, A.scarecrow(acc), 3);
        code(`scarecrow-${acc}-wink`, A.scarecrow(acc, true), 3);
    }
    set('scarecrow', pt('scarecrow-none'));
    // Bé Corgi: mỗi dáng một texture (kèm bản đội mũ lân ngày Tết)
    for (const f of A.CORGI_POSES) {
        code(`corgi-${f}`, A.corgi(f), 3);
        code(`corgi-lion-${f}`, A.corgi(f, true), 3);
    }
    code('paw', A.paw(), 1);
    code('treat', A.treat(), 1);
    code('corgi-peek', A.corgiPeek(), 3);
    code('corgi-belly', A.corgiBelly(), 3);
    code('cat-stash', A.catStash(), 2);
    code('bench', A.bench(), 3);
    code('arch', A.arch(), 3);
    code('swing', A.swing(), 2);
    code('doghouse', A.doghouse(), 4);
    code('lantern', A.lantern(), 2);
    code('balloons', A.balloons(), 3);
    code('bike', A.bike(), 2);
    code('hammock', A.hammock(), 3);
    code('telescope', A.telescope(), 3);
    code('price', A.priceSign(), 2);
    code('bubble', A.bubble(), 3);
    code('drop', A.dropIcon(), 2);
    code('heart', A.heartIcon(), 2);
    code('heart-big', A.heartIcon(true), 3);
    code('sparkle', A.sparkle(), 1);
    // Cây Thương Thương: tán trái tim vẽ riêng, đổi theo 6 mùa (tree-<mùa> / tree-<mùa>-bloom) + trái tim nhỏ theo mùa
    for (let k = 0; k < 6; k++) {
        code(`tree-${k}`, A.loveTree(k, false), 5);
        code(`tree-${k}-bloom`, A.loveTree(k, true), 5);
        code(`tree-heart-${k}`, A.treeHeart(...A.TREE_HEART_COLORS[k]), 2);
    }
    // cây mai: anh đào nhỏ đổi sang vàng
    code('mai', A.recolor(canvasCrop(imgs.cherry, 80, 16, 32, 32), A.pinkToYellow), 5);
    set('heart-fruit', sub(S.trees, 96, 64, 16, 16));
    // ---- vật nuôi, nhân vật ----
    for (const f of ['stand', 'walk', 'eat'] as const) {
        code(`chicken-${f}`, A.chicken(f), 3);
        code(`cow-${f}`, A.cow(f), 4);
        code(`sheep-${f}`, A.sheep(f), 4);
    }
    for (const f of ['stand', 'walk'] as const) {
        code(`chick-${f}`, A.chick(f), 3);
        code(`cat-${f}`, A.catLoaf(f), 3);
        code(`duck-${f}`, A.duck(f), 2);
        code(`sleepy-${f}`, A.sleepy(f), 6);
    }
    // ---- cây cối, hoa lá trang trí ----
    set('oak', sub(S.trees, 96, 0, 48, 48));
    set('tree-m', sub(S.trees, 64, 16, 32, 32));
    set('tree-tall', sub(S.trees, 48, 16, 16, 32));
    set('tree-s', sub(S.trees, 16, 16, 16, 32));
    set('tree-s2', sub(S.trees, 32, 16, 16, 32));
    set('tree-apple', sub(S.trees, 0, 80, 32, 32));
    set('tree-orange', sub(S.trees, 32, 80, 32, 32));
    set('tree-pear', sub(S.trees, 64, 80, 32, 32));
    set('tree-heart', sub(S.trees, 96, 80, 32, 32));
    set('cherry-m', sub(S.cherry, 80, 16, 32, 32));
    set('cherry-s', sub(S.cherry, 64, 16, 16, 32));
    set('bush', sub(S.trees, 144, 16, 16, 16));
    set('bush-berry', sub(S.trees, 128, 64, 16, 16));
    set('bush-grape', sub(S.trees, 144, 64, 16, 16));
    set('bush-blue', sub(S.trees, 160, 64, 16, 16));
    set('bush-long', sub(S.trees, 160, 16, 32, 16));
    set('bush-pink', sub(S.cherry, 32, 64, 16, 16));
    set('bush-green', sub(S.cherry, 16, 64, 16, 16));
    set('bush-rose', sub(S.cherry, 64, 64, 16, 16));
    set('stump', sub(S.trees, 32, 112, 32, 16));
    set('log', sub(S.trees, 112, 112, 32, 16));
    set('sunflower', sub(S.biom, 128, 32, 16, 32));
    set('mushroom', sub(S.biom, 96, 0, 16, 16));
    set('mushrooms', sub(S.biom, 80, 0, 16, 16));
    set('mushroom-p', sub(S.biom, 112, 0, 16, 16));
    set('rock', sub(S.biom, 128, 16, 16, 16));
    set('rock-s', sub(S.biom, 112, 16, 16, 16));
    set('lily', sub(S.biom, 112, 64, 16, 16));
    set('weed-0', sub(S.biom, 80, 16, 16, 16));
    set('weed-1', sub(S.biom, 96, 16, 16, 16));
    set('flower-y', sub(S.biom, 96, 32, 16, 16));
    set('flower-b', sub(S.biom, 80, 48, 16, 16));
    set('flower-p', sub(S.biom, 96, 48, 16, 16));
    set('flower-r', sub(S.biom, 112, 48, 16, 16));
    set('flower-o', sub(S.biom, 112, 32, 16, 16));
    set('fence-l', sub(S.fences, 16, 48, 16, 16));
    set('fence-m', sub(S.fences, 32, 48, 16, 16));
    set('fence-r', sub(S.fences, 48, 48, 16, 16));
    set('fence-post', sub(S.fences, 0, 48, 16, 16));
    set('fence-v', sub(S.fences, 0, 16, 16, 16));
    set('snowman', sub(S.winter, 160, 96, 16, 32));
    // ---- hạt hiệu ứng (không cần normal) ----
    const flat = (key: string, c: HTMLCanvasElement) => set(key, { d: nearest(Texture.from(c)), n: nearest(Texture.from(c)) });
    flat('p-dust', A.dot(2, 2, '#e9d4ad'));
    flat('p-drop', A.dot(1, 2, '#9fd4f2'));
    flat('p-leaf', A.leafDot());
    flat('p-spark', A.sparkle());
    flat('p-heart', A.heartDot());
    flat('p-petal', A.petalDot());
    flat('p-snow', A.snowDot());
    flat('p-rain', A.rainDot());
    flat('p-glow', A.dot(1, 1, '#fff6b0'));
    flat('p-smoke', A.dot(3, 3, '#f4f1ec'));
    for (let i = 0; i < 6; i++) flat(`butterfly-${i}`, butterfly(i + 1));
    flat('butterfly-gold', A.recolor(butterfly(3), (r, g, b) => (r + g + b > 200 ? [255, 214, 100] : [200, 140, 50])));
    flat('moth-open', A.moth(true));
    flat('moth-folded', A.moth(false));
    for (const k of ['firefly', 'luna', 'rosy', 'star'] as const) {
        flat(`night-${k}-open`, A.nightBug(k, true));
        flat(`night-${k}-folded`, A.nightBug(k, false));
    }
    if (import.meta.env.DEV) (window as unknown as { __pxDump: (k: string) => void }).__pxDump = (k) => {
        const t = pt(k).d;
        const c = canvasCrop(t.source.resource as CanvasImageSource, t.frame.x, t.frame.y, t.frame.width, t.frame.height);
        const a = document.createElement('a');
        a.href = c.toDataURL();
        a.download = `${k}.png`;
        a.click();
    };
}

/** Vẽ thêm bắp ngô lên cây bắp (hàng sprite gốc là thân leo không có trái) */
function addCobs(c: HTMLCanvasElement, ripe: boolean) {
    const ctx = c.getContext('2d')!;
    const cob = (x: number, y: number) => {
        ctx.fillStyle = '#6b9e52'; ctx.fillRect(x - 1, y + 1, 1, 4); ctx.fillRect(x + 2, y + 1, 1, 4);
        ctx.fillStyle = ripe ? '#ffd765' : '#e7e29a'; ctx.fillRect(x, y, 2, 5);
        ctx.fillStyle = ripe ? '#f0b84a' : '#cfcb7d'; ctx.fillRect(x + 1, y + 1, 1, 3);
        ctx.fillStyle = '#e8c27a'; ctx.fillRect(x, y - 1, 1, 1);
    };
    cob(5, 13);
    cob(10, 9);
    if (ripe) cob(8, 18);
}

export { sheets };
