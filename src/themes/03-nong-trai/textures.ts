import { CanvasSource, Sprite, Texture } from 'pixi.js';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { dpr } from '../../core/metrics';
import { CROP_ORDER, ITEM_ORDER, ANIMAL_ORDER } from './data';
import { ITEM_ART } from './art/common';
import { BugArt, DryArt, PLANT_VIEW, PlantArt, SOIL_VIEW, SeedArt, SoilArt, SproutArt, WeedArt, WitheredArt } from './art/crops';
import {
    ArchArt, BarnArt, BenchArt, BlossomArt, BoardArt, BushArt, ButterflyArt, CoopArt, DoghouseArt, DropArt, DuckArt, DustArt, HeartFruitArt, HouseArt,
    KabigonArt, LanternArt, LeafArt, RainArt, LoveTreeArt, MailboxArt, PetalArt, PondArt, RoundTreeArt, ScarecrowArt, ShopArt, SignArt, SwingArt, WindmillArt,
    WindmillBladesArt, XmasArt, MaiArt, BalloonsArt, BikeArt, HammockArt, HammockNetArt, TelescopeArt, SnowArt,
} from './art/scene';
import { ANIMAL_VIEW, AnimalArt, MascotArt } from './art/creatures';

// Mọi hình của nông trại được vẽ bằng SVG (React) rồi "nướng" thành texture cho Pixi một lần lúc vào game.
// view: khung viewBox (đơn vị thế giới) · anchor: điểm neo (chân vật / gốc cây) theo toạ độ của viewBox.
type View = { x: number; y: number; w: number; h: number };
type Def = { key: string; el: ReactElement; view: View; anchor: [number, number] };

const v = (x: number, y: number, w: number, h: number): View => ({ x, y, w, h });

function defs(): Def[] {
    const list: Def[] = [];
    const add = (key: string, el: ReactElement, view: View, anchor: [number, number]) => list.push({ key, el, view, anchor });
    const P = PLANT_VIEW;
    for (const c of CROP_ORDER) for (const st of ['young', 'mature', 'ripe'] as const) add(`crop-${c}-${st}`, createElement(PlantArt, { crop: c, stage: st }), P, [0, 0]);
    add('seed', createElement(SeedArt), P, [0, 0]);
    add('sprout', createElement(SproutArt), P, [0, 0]);
    add('withered', createElement(WitheredArt), P, [0, 0]);
    add('weed', createElement(WeedArt), v(-12, -18, 24, 20), [0, 0]);
    add('bug', createElement(BugArt), v(-13, -18, 26, 20), [0, 0]);
    const S = SOIL_VIEW;
    add('soil-tilled', createElement(SoilArt, { kind: 'tilled' }), S, [0, 0]);
    add('soil-wet', createElement(SoilArt, { kind: 'wet' }), S, [0, 0]);
    add('soil-wild', createElement(SoilArt, { kind: 'wild' }), S, [0, 0]);
    add('soil-dry', createElement(DryArt), S, [0, 0]);

    add('house', createElement(HouseArt), v(0, 0, 240, 230), [120, 214]);
    add('barn', createElement(BarnArt), v(0, 0, 236, 214), [112, 204]);
    add('coop', createElement(CoopArt), v(0, 0, 130, 120), [66, 112]);
    add('board', createElement(BoardArt), v(0, 0, 130, 140), [65, 134]);
    add('shop', createElement(ShopArt), v(0, 0, 180, 160), [90, 152]);
    add('mailbox', createElement(MailboxArt, { flag: false }), v(0, 0, 76, 100), [35, 96]);
    add('mailbox-flag', createElement(MailboxArt, { flag: true }), v(0, 0, 76, 100), [35, 96]);
    add('tree', createElement(LoveTreeArt, { bloom: false }), v(0, 0, 300, 320), [150, 306]);
    add('tree-bloom', createElement(LoveTreeArt, { bloom: true }), v(0, 0, 300, 320), [150, 306]);
    add('blossom', createElement(BlossomArt), v(-12, -12, 24, 22), [0, 0]);
    add('heart-fruit', createElement(HeartFruitArt), v(-20, -26, 40, 46), [0, -24]);
    add('windmill', createElement(WindmillArt), v(0, 0, 150, 230), [75, 222]);
    add('windmill-blades', createElement(WindmillBladesArt), v(-70, -70, 140, 140), [0, 0]);
    add('pond', createElement(PondArt), v(0, 0, 260, 140), [130, 72]);
    add('duck', createElement(DuckArt), v(-16, -14, 34, 24), [0, 0]);
    add('scarecrow', createElement(ScarecrowArt), v(0, 0, 90, 130), [45, 124]);
    add('lantern', createElement(LanternArt), v(-14, -20, 28, 40), [0, -20]);
    add('bench', createElement(BenchArt), v(0, 0, 120, 84), [60, 80]);
    add('doghouse', createElement(DoghouseArt), v(0, 0, 120, 110), [60, 104]);
    add('kabigon', createElement(KabigonArt), v(0, 0, 210, 160), [105, 150]);
    add('arch', createElement(ArchArt), v(0, 0, 200, 200), [100, 194]);
    add('sign', createElement(SignArt), v(0, 0, 180, 100), [90, 96]);
    add('swing', createElement(SwingArt), v(-26, 0, 52, 112), [0, 0]);
    // đồ trang trí theo mùa
    add('xmas', createElement(XmasArt), v(0, 0, 120, 170), [60, 164]);
    add('mai', createElement(MaiArt), v(0, 0, 120, 150), [60, 144]);
    add('balloons', createElement(BalloonsArt), v(0, 0, 100, 190), [50, 184]);
    add('bike', createElement(BikeArt), v(0, 0, 160, 110), [80, 104]);
    add('hammock', createElement(HammockArt), v(0, 0, 200, 130), [100, 124]);
    add('hammock-net', createElement(HammockNetArt), v(0, 0, 200, 130), [100, 22]);
    add('telescope', createElement(TelescopeArt), v(0, 0, 120, 150), [60, 144]);
    add('snow', createElement(SnowArt), v(-6, -6, 12, 12), [0, 0]);
    add('butterfly', createElement(ButterflyArt, {}), v(-14, -12, 28, 24), [0, 0]);
    add('butterfly-gold', createElement(ButterflyArt, { gold: true }), v(-14, -12, 28, 24), [0, 0]);
    add('drop', createElement(DropArt), v(-7, -9, 14, 15), [0, 0]);
    add('rain', createElement(RainArt), v(-5, -14, 10, 28), [0, 0]);
    add('leaf', createElement(LeafArt), v(-9, -7, 18, 13), [0, 0]);
    add('dust', createElement(DustArt), v(-7, -7, 14, 14), [0, 0]);
    add('petal', createElement(PetalArt), v(-6, -7, 12, 14), [0, 0]);
    add('mascot', createElement(MascotArt, { mood: 'happy' }), v(0, 0, 100, 100), [50, 96]);
    for (let t = 0; t < 3; t++) add(`tree-round-${t}`, createElement(RoundTreeArt, { tone: t }), v(0, 0, 110, 130), [55, 124]);
    add('tree-apple', createElement(RoundTreeArt, { fruit: true, tone: 1 }), v(0, 0, 110, 130), [55, 124]);
    add('bush', createElement(BushArt, {}), v(0, 0, 80, 56), [40, 52]);
    add('bush-flower', createElement(BushArt, { flowers: true }), v(0, 0, 80, 56), [40, 52]);
    for (const a of ANIMAL_ORDER) add(`animal-${a}`, createElement(AnimalArt, { kind: a }), ANIMAL_VIEW[a], [0, 0]);
    for (const it of ITEM_ORDER) add(`item-${it}`, createElement('g', null, ITEM_ART[it]), v(0, 0, 48, 48), [24, 24]);
    return list;
}

const textures = new Map<string, Texture>();
const anchors = new Map<string, [number, number]>();
let loading: Promise<void> | null = null;
if (import.meta.env.DEV) (window as unknown as { __farmTextures: typeof textures }).__farmTextures = textures; // để thử nghiệm

async function bakeSvg(d: Def, res: number) {
    const { x, y, w, h } = d.view;
    const pw = Math.ceil(w * res), ph = Math.ceil(h * res);
    // bọc cả <svg> bằng React để React biết đang ở trong SVG (clipPath, defs... đúng tên thẻ)
    const svg = renderToStaticMarkup(createElement('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: `${x} ${y} ${w} ${h}`, width: pw, height: ph }, d.el));
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = pw;
    canvas.height = ph;
    // Tạo source TRƯỚC rồi mới vẽ. CanvasSource tự đặt lại cỡ canvas khi pw/res*res lệch pw do làm tròn số thực
    // (vd 354/2.6*2.6 = 354.00000000000006) — mà đặt lại width/height của canvas là xoá sạch hình đã vẽ
    // (lỗi cũ: ô đất, vịt, cừu trống trơn trên màn Retina 2x).
    const source = new CanvasSource({ resource: canvas, resolution: res, autoGenerateMipmaps: true });
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    source.update();
    textures.set(d.key, new Texture({ source }));
    anchors.set(d.key, [(d.anchor[0] - x) / w, (d.anchor[1] - y) / h]);
}

// Vẽ toàn bộ texture (chỉ một lần). Độ phân giải đủ nét khi phóng to ~1.3 lần (canvas Pixi tối đa 2x).
// Vẽ từng đợt nhỏ, nghỉ giữa các đợt → trang home không bị khựng lúc đang chạy hoạt ảnh (nhất là trên điện thoại).
export function ensureFarmArt(): Promise<void> {
    if (!loading) {
        const res = Math.min(2.6, Math.max(1.5, dpr() * 1.3));
        const fonts = Promise.all(['800 24px "Baloo 2"', '700 24px "Dancing Script"', '700 16px Quicksand'].map((f) => document.fonts.load(f).catch(() => null)));
        loading = (async () => {
            const list = defs();
            for (let i = 0; i < list.length; i += 8) {
                // một hình lỗi thì bỏ qua hình đó (ftex trả hình rỗng), không làm kẹt cả game ở màn "đang tải"
                await Promise.all(list.slice(i, i + 8).map((d) => bakeSvg(d, res).catch((e) => console.warn(`[nông trại] không vẽ được "${d.key}"`, e))));
                await new Promise((r) => setTimeout(r, 0));
            }
            await fonts;
        })();
    }
    return loading;
}

export function ftex(key: string): Texture {
    const t = textures.get(key);
    if (!t) {
        console.warn(`[nông trại] thiếu texture "${key}"`);
        return Texture.EMPTY;
    }
    return t;
}

// Sprite đặt sẵn điểm neo của hình
export function fsprite(key: string): Sprite {
    const s = new Sprite(ftex(key));
    const a = anchors.get(key) ?? [0.5, 0.5];
    s.anchor.set(a[0], a[1]);
    return s;
}

// Đổi hình của sprite (giữ điểm neo đúng với hình mới)
export function setTex(s: Sprite, key: string) {
    if (s.texture === textures.get(key)) return;
    s.texture = ftex(key);
    const a = anchors.get(key) ?? [0.5, 0.5];
    s.anchor.set(a[0], a[1]);
}
