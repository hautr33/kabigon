import gsap from 'gsap';
import { AdjustmentFilter, AdvancedBloomFilter, GodrayFilter } from 'pixi-filters';
import {
    Circle, Container, Graphics, Matrix, Rectangle, RenderTexture, Sprite, Text, Texture,
    type FederatedPointerEvent, type FederatedWheelEvent, type Renderer,
} from 'pixi.js';
import type { Metrics } from '../../core/metrics';
import { reducedMotion } from '../../core/motion';
import { tex } from '../../core/pixi/art';
import { Emitter } from '../../core/pixi/particles';
import { ANIMALS, CROPS, NIGHT_BUGS, NIGHT_BUG_ORDER, NIGHT_BUG_SPAWN, PLOT_COSTS, SECRETS, START_PLOTS, TREE, type DecorId, type NightBugId, type SecretId } from './data';
import { NIGHT_LIGHT_THRESHOLD, dayKey, hourOfDay } from './clock';
import { qaHas } from '../../core/qa';
import {
    BOUNDS, FIELD, FIELD_SIZE, FOCUS, LANTERN_LINE, MAP, OBJ, PATHS, PEN, PLANT_SPOTS, PLOT, T, WEED_SPOTS,
    plotAt, plotCenter, plotOrigin, type ObjKind,
} from './layout';
import { FX_WATER, pt, sheetImg, type Pair } from './pixel/assets';
import { bug as bugCanvas } from './pixel/critters';
import { NormalLightFilter, type PointLight } from './pixel/lightFilter';
import { loveTreeSlots, type CorgiPose } from './pixel/art';
import { CorgiBrain, type CorgiAct } from './corgi';
import { TiltShift } from './pixel/tiltShift';
import { seasonIndex, tetDay, type DayWeather, type Weather } from './seasons';
import { animalStatus, stageOf, type Animal, type FarmState, type Plot } from './store';

// Cảnh nông trại pixel art nhìn từ trên xuống (sprite Sprout Lands của Cup Nooble + sprite tự vẽ trong pixel/art.ts).
// Thế giới rộng hơn màn hình: kéo, phím mũi tên / WASD để đi, cuộn chuột / chụm 2 ngón để phóng to thu nhỏ.
// Ánh sáng 2.5D: mỗi sprite có normal map tự tạo → đèn cửa sổ, đèn lồng, mặt trời chiều chiếu ra khối (pixel/lightFilter.ts),
// thêm toả sáng, tia nắng, chỉnh màu (pixi-filters) và bóng mây trôi trên mặt đất.
// Giao diện React (thanh công cụ, bảng, khung thoại) nằm phía trên canvas; cảnh báo sự kiện qua SceneEvents.

export type Target = { kind: ObjKind | 'animal' | 'corgi' | 'mascot' | 'koi' | 'cat' | 'catStash'; id?: number };
export type SceneEvents = {
    plotDown?: (i: number, sx: number, sy: number) => void; // bấm xuống một ô đất
    plotDrag: (i: number, sx: number, sy: number) => void; // kéo qua ô đất khác (áp dụng công cụ hàng loạt)
    tap: (t: Target, sx: number, sy: number) => void; // chạm vào nhà cửa / vật nuôi / cây
    hover: (h: { plot?: number; target?: Target; sx: number; sy: number } | null) => void;
    butterfly: (sx: number, sy: number, gold: boolean) => void;
    nightBug?: (sx: number, sy: number, kind: NightBugId) => void; // bắt côn trùng đêm (trang Ghé thăm không có)
    secret: (id: SecretId) => void; // trứng màu tự xảy ra trong cảnh (đèn lồng 06:06, pháo hoa giao thừa)
    corgiPet?: () => void; // bắt đầu giữ tay xoa đầu Corgi (âm thanh + lời thoại ở FarmGame)
};
/** Corgi đang làm gì: đi dạo · trốn mưa ló mũi · nằm ngửa đòi gãi bụng */
export type CorgiMode = 'walk' | 'peek' | 'belly';
/** Corgi phản ứng gì khi bị chạm: trốn mưa / nằm ngửa (trứng màu) hoặc một hành động của CorgiBrain */
export type CorgiReaction = 'peek' | 'belly' | CorgiAct;
export type FarmSceneState = Pick<FarmState, 'plots' | 'animals' | 'decor' | 'level'> & {
    tree: Pick<FarmState['tree'], 'picked' | 'ready'>;
    secrets?: FarmState['secrets'];
};
export type SceneUi = {
    tutorial: { plot?: number; obj?: ObjKind } | null; // chỗ cần chỉ mũi tên hướng dẫn
    ordersReady: boolean; // có đơn hàng giao được → bảng nhấp nháy dấu "!"
    unread: boolean; // có thư chưa đọc → cờ hộp thư dựng lên
    canWaterTree: boolean;
    hoverPlot: number | null;
    waterMode: boolean; // đang cầm bình tưới → hiện bong bóng giọt nước trên các ô khô
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ZOOM_MIN = 2, ZOOM_MAX = 6;
const RAIN_RATE = 160; // vệt mưa mỗi giây (chỉ quanh khung nhìn)
const TREE_AMBIENT_MOTES = 3;
const TREE_MOTE_STYLES = [
    { texture: 'p-spark', tint: 0xffedba, scale: 0.55 },
    { texture: 'p-petal', tint: 0xffa9cb, scale: 1.05 },
    { texture: 'p-heart', tint: 0xffa3cf, scale: 0.75 },
] as const;

type EdgeKind = 'tree' | 'pen' | 'field';
type EdgeChip = { c: Container; icon: Sprite; arrow: Graphics; to: { x: number; y: number }; key: string };
type Fm = Container & { fm?: Target };
type TreeMote = { sprite: Sprite; x: number; y: number; phase: number; scale: number };

// Số ngẫu nhiên có hạt giống (cỏ hoa, cây cối lần nào cũng y như nhau)
function seeded(seed: number) {
    return () => {
        seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Vẫn giữ tên cũ: trang home gọi để vẽ sẵn hình nền (bầu trời, mây) cho ảnh polaroid nông trại

// Chữ trong cảnh: mặc định font pixel VT323 (FmPixel, nạp ở pixelUi.ts) (khớp giao diện)
function label(text: string, size: number, color: number, font = 'FmPixel', weight: '400' | '700' | '800' = '400') {
    const t = new Text({ text, style: { fontFamily: font, fontWeight: weight, fontSize: size, fill: color }, resolution: 10 });
    t.anchor.set(0.5);
    return t;
}

// =====================================================================
// Cảnh
// =====================================================================
export class FarmScene {
    readonly view = new Container();
    private scene = new Container(); // nhận toả sáng, tia nắng, chỉnh màu
    private world = new Container(); // mọi thứ bị đèn chiếu
    private ground!: Sprite;
    private shadows = new Container(); // bóng mây trôi
    private objects = new Container();
    private fx = new Container();
    private glow = new Container(); // tự phát sáng: ánh cửa sổ, đom đóm
    private top = new Container(); // bong bóng, mũi tên: luôn rõ, không bị tối
    private edgeLayer = new Container(); // toạ độ màn hình (không theo camera)
    private edges = new Map<EdgeKind, EdgeChip>();
    private nroot = new Container(); // bản sao normal map
    private twins = new Map<Sprite, Sprite>();
    private tmpM = new Matrix();
    private rt: RenderTexture;
    private light: NormalLightFilter;
    private grade = new AdjustmentFilter({ saturation: 1.08, contrast: 1.04 });
    private bloom = new AdvancedBloomFilter({ threshold: 0.7, bloomScale: 0.4, brightness: 1, blur: 4, quality: 4 });
    private rays = new GodrayFilter({ angle: 25, gain: 0.4, lacunarity: 2.6, parallel: true, time: 0, alpha: 0 });
    private tilt = new TiltShift();
    private lite: boolean; // máy yếu / màn nhỏ: bớt hiệu ứng nặng

    private cam = { x: 0, y: 0, s: 4 };
    private margins = { top: 76, bottom: 132 };
    private vel = { x: 0, y: 0 }; // trượt quán tính sau khi thả tay
    private keys = new Set<string>();
    private zoomTween: gsap.core.Tween | null = null;
    private wheelAcc = 0;

    private plots: PlotView[] = [];
    private animals = new Map<number, AnimalView>();
    private objs = new Map<string, Container>();
    private decorOwned: Partial<Record<DecorId, boolean>> = {};
    private tree!: Container;
    private treeSprite!: Sprite;
    private treeHearts: Sprite[] = [];
    private treeMotes: TreeMote[] = [];
    private treeMotePulse = { index: -1, amount: 0 };
    private treeMoteTween: gsap.core.Timeline | null = null;
    private pendingBloomMote = false;
    private treeFruit!: Sprite;
    private treeFruitGlow!: Sprite;
    private treeBubble!: Container;
    private treeKey = '';
    private bloomHold = false; // trái tim thứ 6 vừa hái: giữ cây chưa nở cho tới lúc chạy cảnh nở hoa
    private bloomTl: gsap.core.Timeline | null = null;
    private swing!: Sprite;
    private blades!: Sprite;
    private ducks: { s: Sprite; t: number; speed: number; rx: number; ry: number }[] = [];
    private zzz: Text[] = [];
    private sleepy!: Sprite;
    private xmas!: Sprite;
    private boardBang!: Container;
    private mailbox!: Sprite;
    private highlight = new Graphics();
    private arrow = new Container();
    private lanterns: { s: Sprite; ph: number; x: number; y: number; tint: number }[] = [];
    private windowGlows: { s: Sprite; x: number; y: number }[] = [];
    private moths = new Container<Sprite>({ label: 'moths', visible: false });
    private clouds: { s: Sprite; speed: number }[] = [];
    private corgi: Walker | null = null;
    private mascot!: Walker;
    private butterflies: { s: Sprite; t: number; dur: number; from: { x: number; y: number }; to: { x: number; y: number }; amp: number; gold: boolean; caught: boolean }[] = [];
    private nextButterfly = rnd(20, 35);
    // côn trùng đêm: hình + quầng sáng ở lớp glow (tự sáng), vùng bấm vô hình ở lớp objects
    private nightBugs: { kind: NightBugId; s: Sprite; halo: Sprite; hit: Container; t: number; dur: number; from: { x: number; y: number }; to: { x: number; y: number }; loop: number; ph: number; caught: boolean }[] = [];
    private nextNightBug = rnd(1, 3);

    private dust: Emitter;
    private drops: Emitter;
    private leaves: Emitter;
    private sparks: Emitter;
    private hearts: Emitter;
    private petals: Emitter;
    private fireflies: Emitter;
    private weather: Emitter; // tuyết (mùa Đông)
    private weatherPetals: Emitter; // cánh mai vàng / cánh đào hồng
    private rain: Emitter;
    private weatherKind: Weather = 'none';
    private dayWeather: DayWeather = 'sunny';
    private seasonal: { balloons?: Sprite; net?: Sprite } = {};

    // ---- trứng màu ----
    private scarecrow!: Sprite;
    private scarecrowAcc: 'none' | 'beanie' | 'mai' = 'none';
    private scarecrowWinkUntil = 0;
    private windBoost = 0; // cối xay gió quay nhanh thêm (vòng/giây), giảm dần
    private secretPetals: Emitter;
    private fireworks: Emitter;
    private nextFirework = 1;
    private tet = false;
    private koi!: Container & { fm?: Target };
    private koiSprite!: Sprite;
    private koiState = { up: false, wait: rnd(8, 14), t: 0, dur: 3.6, x: 0, y: 0, dir: 1 };
    private lanternBoost: { v: number }[] = [];
    private lanternKey = '';
    private corgiPeek!: Container;
    private corgiPeekSprite!: Sprite;
    private corgiState: CorgiMode = 'walk';
    private corgiBrain = new CorgiBrain();
    private corgiZzz: Text[] = [];
    private corgiTreat!: Sprite;
    private corgiBubble: Container | null = null;
    private corgiCheers: number[] = [];
    private corgiFx = 0; // hẹn giờ hạt (tim khi được xoa, bụi khi chạy)
    private corgiRolled = false; // đã lật mình trong lần lăn này chưa
    private lastInput = 0;
    private bellyUntil = 0;
    private bellyCooldown = 10;
    private tetSeen = false;
    private catNook!: { stash: Container; cat: Container; catSprite: Sprite };

    private day = 1;
    private dusk = 0;
    private sunT = 0.5;
    private t = 0;
    private tweens: gsap.core.Animation[] = [];
    private treeGreet = { v: 0 }; // 0..1: quầng sáng quả tim ấm thêm khi vừa tới cây (greetTree)
    private ui: SceneUi = { tutorial: null, ordersReady: false, unread: false, canWaterTree: false, hoverPlot: null, waterMode: false };
    private state: FarmSceneState | null = null;
    private now = Date.now();

    // con trỏ
    private pointers = new Map<number, { x: number; y: number }>();
    private press: null | { kind: 'tool'; applied: Set<number> } | { kind: 'pan' | 'obj'; sx: number; sy: number; cx: number; cy: number; moved: boolean; target?: Target; lx: number; ly: number; lt: number; t0: number; held?: boolean } = null;
    private pinch: { d: number; s: number; mx: number; my: number; cx: number; cy: number } | null = null;
    private lastHover = '';

    constructor(private m: Metrics, private ev: SceneEvents, private renderer: Renderer, private capturedSeason?: number) {
        this.lite = Math.min(m.W, m.H) < 560 || qaHas('farmlite'); // ?farmlite (dev / QA): ép chế độ máy yếu
        this.rt = RenderTexture.create({ width: m.W, height: m.H, resolution: renderer.resolution });
        this.light = new NormalLightFilter(this.rt);

        this.view.addChild(this.scene, this.top, this.edgeLayer);
        this.scene.addChild(this.world, this.glow);
        this.world.addChild(this.buildGround(), this.shadows, this.objects, this.fx);
        this.objects.sortableChildren = true;
        this.nroot.sortableChildren = true;
        this.edgeLayer.eventMode = 'passive';
        this.world.filters = [this.light];
        this.scene.filters = this.lite ? [this.grade, this.bloom] : [this.grade, this.bloom, this.rays, this.tilt];
        if (this.lite) { this.bloom.resolution = 1; this.bloom.quality = 2; }

        const P = (k: string) => pt(k).d;
        this.dust = new Emitter(P('p-dust'), { life: [400, 700], speedX: [-18, 18], speedY: [-28, -8], gravity: 60, scale: [1, 1.5], scaleEnd: 0.4, alpha: 0.95, blend: 'normal' });
        this.drops = new Emitter(P('p-drop'), { life: [450, 700], speedX: [-12, 12], speedY: [-34, -12], gravity: 150, scale: [1, 1.5], scaleEnd: 0.7, blend: 'normal' });
        this.leaves = new Emitter(P('p-leaf'), { life: [700, 1100], speedX: [-24, 24], speedY: [-40, -14], gravity: 70, spin: [-300, 300], scale: [0.9, 1.2], scaleEnd: 0.6, blend: 'normal' });
        this.sparks = new Emitter(P('p-spark'), { life: [500, 900], speed: [12, 40], spin: [-120, 120], scale: [0.5, 0.9], scaleEnd: 0.2, tint: [0xffe066, 0xffffff, 0xffb3c8] });
        this.hearts = new Emitter(P('p-heart'), { life: [900, 1400], speedX: [-8, 8], speedY: [-24, -10], scale: [0.9, 1.3], scaleEnd: 0.8, curve: 'pulse', tint: [0xff6b8b, 0xff9cb8, 0xffc2d4], blend: 'normal' });
        this.petals = new Emitter(P('p-petal'), { life: [3500, 5500], speedX: [3, 10], speedY: [4, 10], spin: [-90, 90], scale: [0.9, 1.2], scaleEnd: 0.8, alpha: [0.7, 1], curve: 'pulse', blend: 'normal' });
        const nearView = (pad: number) => () => { const r = this.viewRect(pad); return { x: rnd(r.x, r.x + r.w), y: rnd(r.y, r.y + r.h) }; };
        this.fireflies = new Emitter(P('p-glow'), { life: [2600, 4200], speedX: [-3, 3], speedY: [-4, 1], scale: [1, 1.6], alpha: [0.6, 1], curve: 'pulse', tint: [0xfff6a8, 0xd9ff8a], rate: 5, area: nearView(0) });
        this.weather = new Emitter(P('p-snow'), { life: [4000, 6500], speedX: [-4, 4], speedY: [8, 14], spin: [-60, 60], scale: [0.7, 1.1], scaleEnd: 0.8, alpha: [0.7, 1], curve: 'pulse', blend: 'normal', rate: 0, max: 180, area: nearView(40) });
        this.weatherPetals = new Emitter(P('p-petal'), { ...this.weather.cfg, speedX: [3, 10], speedY: [5, 11], spin: [-120, 120] });
        this.rain = new Emitter(P('p-rain'), { life: [600, 900], speedX: [-44, -38], speedY: [190, 215], scale: [1, 1.4], scaleEnd: 1, alpha: [0.5, 0.85], curve: 'fade', blend: 'normal', rate: 0, max: 500, area: () => { const r = this.viewRect(60); return { x: rnd(r.x, r.x + r.w + 60), y: rnd(r.y - 40, r.y + r.h - 60) }; } });
        this.secretPetals = new Emitter(P('p-petal'), { life: [1800, 3000], speed: [24, 70], angle: [200, 340], gravity: 14, spin: [-200, 200], scale: [0.9, 1.3], scaleEnd: 0.7, alpha: [0.8, 1], curve: 'pulse', blend: 'normal' });
        this.fireworks = new Emitter(P('p-spark'), { life: [900, 1500], speed: [22, 58], angle: [0, 360], gravity: 16, spin: [-90, 90], scale: [0.7, 1.1], scaleEnd: 0.2 });
        this.fx.addChild(this.dust.view, this.drops.view, this.leaves.view, this.petals.view, this.hearts.view, this.sparks.view, this.weather.view, this.weatherPetals.view, this.rain.view, this.secretPetals.view);
        this.glow.addChild(this.fireflies.view, this.fireworks.view);
        this.top.addChild(this.highlight, this.arrow);
        this.buildArrow();
        this.buildClouds();

        for (let i = 0; i < 16; i++) {
            const pv = new PlotView(this, i);
            this.plots.push(pv);
            this.objects.addChild(pv.c);
        }
        this.buildObjects();
        this.glow.addChild(this.moths);
        this.windowGlows.forEach(() => {
            const moth = new Sprite(pt('moth-open').d);
            moth.anchor.set(5 / 11, 3 / 7);
            this.moths.addChild(moth);
        });
        this.buildScenery();

        // con trỏ (cả màn hình là vùng nhận sự kiện) — các lớp trang trí tắt hẳn để không "đỡ" mất cú bấm
        for (const c of [this.glow, this.top, this.fx, this.shadows]) c.eventMode = 'none';
        this.view.eventMode = 'static';
        this.view.hitArea = new Rectangle(0, 0, m.W, m.H);
        this.view.on('pointerdown', this.onDown);
        this.view.on('globalpointermove', this.onMove);
        this.view.on('pointerup', this.onUp);
        this.view.on('pointerupoutside', this.onUp);
        this.view.on('pointercancel', this.onUp);
        this.view.on('wheel', this.onWheel);
        this.view.on('pointerleave', () => this.setHover(null));
        window.addEventListener('keydown', this.onKey);
        window.addEventListener('keyup', this.onKey);
        window.addEventListener('blur', this.onBlur);

        this.resize(m);
    }

    // ---------------------------------------------------------------- sprite có normal map
    /** Tạo sprite được đèn chiếu (kèm bản sao normal map) */
    lit(p: Pair, parent: Container, x = 0, y = 0, anchor: [number, number] = [0.5, 1]) {
        const d = new Sprite(p.d);
        d.anchor.set(anchor[0], anchor[1]);
        d.position.set(x, y);
        parent.addChild(d);
        const n = new Sprite(p.n);
        n.anchor.set(anchor[0], anchor[1]);
        this.nroot.addChild(n);
        this.twins.set(d, n);
        return d;
    }
    /** Đổi hình (giữ bản sao normal khớp theo) */
    setPair(d: Sprite, p: Pair) {
        if (d.texture !== p.d) d.texture = p.d;
        const n = this.twins.get(d);
        if (n && n.texture !== p.n) n.texture = p.n;
    }
    /** Huỷ mọi bản sao normal của các sprite nằm trong một nhánh */
    dropTwins(c: Container) {
        const walk = (o: Container) => {
            const n = this.twins.get(o as Sprite);
            if (n) { n.destroy(); this.twins.delete(o as Sprite); }
            o.children.forEach((ch) => walk(ch as Container));
        };
        walk(c);
    }
    private syncTwins() {
        for (const [d, n] of this.twins) {
            if (d.destroyed) { n.destroy(); this.twins.delete(d); continue; }
            let vis = true, o: Container | null = d, z = 0;
            while (o && o !== this.world) {
                if (!o.visible || o.alpha < 0.05) { vis = false; break; }
                if (o.parent === this.objects) z = o.zIndex;
                o = o.parent;
            }
            n.visible = vis;
            if (!vis) continue;
            d.getGlobalTransform(this.tmpM, false);
            n.setFromMatrix(this.tmpM);
            n.zIndex = z;
        }
    }

    // ---------------------------------------------------------------- mặt đất (nướng sẵn một tấm)
    private buildGround() {
        const c = document.createElement('canvas');
        c.width = MAP.w;
        c.height = MAP.h;
        const g = c.getContext('2d')!;
        g.imageSmoothingEnabled = false;
        const rand = seeded(20261206);
        const grass = sheetImg('grass');
        const PLAIN = [[16, 0], [32, 0], [16, 16], [32, 16], [16, 0], [32, 0]];
        for (let y = 0; y < MAP.h; y += T) for (let x = 0; x < MAP.w; x += T) {
            const k = rand();
            const [sx, sy] = k < 0.06 ? [0, 16] : k < 0.1 ? [0, 0] : k < 0.13 ? [64, 16] : PLAIN[Math.floor(rand() * PLAIN.length)];
            g.drawImage(grass, sx, sy, T, T, x, y, T, T);
        }
        // mặt đất đặc biệt: đường đất, sân quanh Cây Thương Thương, bãi chăn thả, nền ruộng
        const mask = new Uint8Array(MAP.w * MAP.h);
        const markRect = (x: number, y: number, w: number, h: number, v: number) => {
            for (let j = Math.max(0, Math.floor(y)); j < Math.min(MAP.h, y + h); j++) for (let i = Math.max(0, Math.floor(x)); i < Math.min(MAP.w, x + w); i++) mask[j * MAP.w + i] = v;
        };
        const markEll = (cx: number, cy: number, rx: number, ry: number, v: number) => {
            for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) {
                if (i < 0 || j < 0 || i >= MAP.w || j >= MAP.h) continue;
                if (((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1) mask[j * MAP.w + i] = v;
            }
        };
        PATHS.forEach(([x, y, w, h]) => markRect(x * T, y * T, w * T, h * T, 1));
        markEll(OBJ.tree.x, OBJ.tree.y - 6, 54, 26, 1);
        markEll(OBJ.house.x, OBJ.house.y + 4, 44, 14, 1);
        markRect(FIELD.x - 6, FIELD.y - 6, FIELD_SIZE + 12, FIELD_SIZE + 12, 2);
        markRect(PEN.x - PEN.rx - 4, PEN.y - PEN.ry - 4, PEN.rx * 2 + 8, PEN.ry * 2 + 8, 3);
        const img = g.getImageData(0, 0, MAP.w, MAP.h);
        const d = img.data;
        const COL: Record<number, [string, string]> = { 1: ['#ecd6a6', '#d8b987'], 2: ['#9cc46a', '#86b05a'], 3: ['#c4d77c', '#a9c06a'] };
        const rgb = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
        const cols = Object.fromEntries(Object.entries(COL).map(([k, [a, b]]) => [k, [rgb(a), rgb(b)]])) as Record<number, number[][]>;
        for (let j = 0; j < MAP.h; j++) for (let i = 0; i < MAP.w; i++) {
            const v = mask[j * MAP.w + i];
            if (!v) continue;
            const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => mask[(j + dy) * MAP.w + i + dx] !== v);
            const speck = v !== 2 && ((i * 7 + j * 13) % 23 === 0 || (i * 3 + j * 5) % 41 === 0);
            const [a, b] = cols[v];
            const col = edge || speck ? b : a;
            if (v === 2 && !edge) continue; // nền ruộng: chỉ viền cỏ đậm, giữa để cỏ (ô ruộng tự vẽ đất)
            const k = (j * MAP.w + i) * 4;
            d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2];
        }
        g.putImageData(img, 0, 0);
        // hoa cỏ nhỏ rải rác trên cỏ
        for (let n = 0; n < 520; n++) {
            const x = Math.floor(rand() * MAP.w), y = Math.floor(rand() * MAP.h);
            if (mask[y * MAP.w + x]) continue;
            const k = rand();
            if (k < 0.5) { g.fillStyle = '#7fb35e'; g.fillRect(x, y, 1, 2); g.fillRect(x + 2, y + 1, 1, 2); g.fillStyle = '#a7d27a'; g.fillRect(x + 1, y - 1, 1, 3); }
            else {
                g.fillStyle = ['#ffffff', '#ffe27a', '#ffc2d4', '#cbbcff'][Math.floor(rand() * 4)];
                g.fillRect(x, y, 1, 1); g.fillRect(x - 1, y + 1, 3, 1); g.fillRect(x, y + 2, 1, 1);
                g.fillStyle = '#f2a33a'; g.fillRect(x, y + 1, 1, 1);
            }
        }
        const t = Texture.from(c);
        t.source.scaleMode = 'nearest';
        this.ground = new Sprite(t);
        this.ground.eventMode = 'none';
        return this.ground;
    }

    // bóng mây to, mờ, trôi chậm trên mặt đất
    private buildClouds() {
        for (let i = 0; i < 7; i++) {
            const s = new Sprite(tex('soft-glow'));
            s.anchor.set(0.5);
            s.tint = 0x2a3a40;
            s.alpha = 0.1;
            s.scale.set(rnd(0.9, 1.6), rnd(0.55, 0.85));
            s.position.set(rnd(0, MAP.w), rnd(0, MAP.h));
            this.shadows.addChild(s);
            this.clouds.push({ s, speed: rnd(3, 6) });
        }
    }

    // ---------------------------------------------------------------- nhà cửa & đồ vật
    private place(key: string, x: number, y: number, opts: { kind?: ObjKind; tap?: boolean; hit?: Rectangle; z?: number; flip?: boolean } = {}) {
        const c = new Container() as Fm;
        c.position.set(Math.round(x), Math.round(y));
        c.zIndex = opts.z ?? y;
        const s = this.lit(pt(key), c);
        if (opts.flip) s.scale.x = -1;
        if (opts.kind && opts.tap !== false) {
            c.eventMode = 'static';
            c.cursor = 'pointer';
            c.fm = { kind: opts.kind };
            c.hitArea = opts.hit ?? new Rectangle(-s.texture.width / 2, -s.texture.height, s.texture.width, s.texture.height);
        } else c.eventMode = 'none';
        this.objects.addChild(c);
        if (opts.kind) this.objs.set(opts.kind, c);
        return { c, s };
    }

    private buildObjects() {
        const O = OBJ;
        this.place('house', O.house.x, O.house.y, { kind: 'house' });
        for (const [dx, dy] of [[-8, -17]]) {
            const g = this.glowSprite(0xffd27a, 26);
            g.position.set(O.house.x + dx, O.house.y + dy);
            this.windowGlows.push({ s: g, x: O.house.x + dx, y: O.house.y + dy });
        }
        const barn = this.place('barn', O.barn.x, O.barn.y, { kind: 'barn' });
        const kho = label('KHO', 10, 0x7a4a2a);
        kho.position.set(0, -50);
        barn.c.addChild(kho);
        for (const dx of [-26, 26]) {
            const g = this.glowSprite(0xffc46b, 18);
            g.position.set(O.barn.x + dx, O.barn.y - 18);
            this.windowGlows.push({ s: g, x: O.barn.x + dx, y: O.barn.y - 18 });
        }
        this.place('coop', O.coop.x, O.coop.y, { kind: 'coop' });
        const board = this.place('board', O.board.x, O.board.y, { kind: 'board' });
        this.boardBang = new Container();
        this.boardBang.addChild(new Graphics().circle(0, 0, 5).fill(0xff6b6b).stroke({ width: 1, color: 0x4b3540 }), label('!', 10, 0xffffff));
        this.boardBang.position.set(O.board.x + 14, O.board.y - 36);
        this.top.addChild(this.boardBang);
        void board;
        const shop = this.place('shop', O.shop.x, O.shop.y, { kind: 'shop' });
        const shopLbl = label('Cửa hàng', 6.5, 0x7a4a2a);
        shopLbl.position.set(0, -43.5);
        shop.c.addChild(shopLbl);
        const mb = this.place('mailbox', O.mailbox.x, O.mailbox.y, { kind: 'mailbox' });
        this.mailbox = mb.s;
        const sign = this.place('sign', O.sign.x, O.sign.y, { kind: 'sign' });
        const signLbl = label('Nông trại của bé Trăm', 7, 0x7a4a2a, 'Dancing Script', '700');
        signLbl.position.set(0, -17);
        signLbl.scale.set(Math.min(1, 54 / signLbl.width));
        sign.c.addChild(signLbl);

        // Cây Thương Thương
        // tán hình trái tim 72×80, 36 chỗ treo trái tim đã hái (6 trái mỗi mùa, màu theo mùa)
        const tree = this.place('tree-0', O.tree.x, O.tree.y, { kind: 'tree', hit: new Rectangle(-34, -78, 68, 80) });
        this.tree = tree.c;
        this.treeSprite = tree.s;
        loveTreeSlots().forEach(([x, y], k) => {
            // treo từ cuống (mép trên), toạ độ nguyên → pixel sắc; lắc lư nhẹ như trái tim chín
            const h = this.lit(pt(`tree-heart-${Math.floor(k / TREE.perSeason)}`), this.tree, x, y - 3, [3 / 7, 0]);
            h.visible = false;
            this.treeHearts.push(h);
        });
        this.swing = this.lit(pt('swing'), this.tree, -22, -30, [0.5, 0]);
        this.swing.visible = false;
        this.treeFruitGlow = this.glowSprite(0xff9cb8, 30);
        this.treeFruit = this.lit(pt('heart-fruit'), this.tree, 8, -30, [0.5, 0]);
        this.buildTreeMotes();
        this.treeBubble = this.makeBubble('drop');
        this.top.addChild(this.treeBubble);

        // đồ trang trí (ẩn cho tới khi mua)
        this.scarecrow = this.place('scarecrow', O.scarecrow.x, O.scarecrow.y, { kind: 'scarecrow' }).s;
        this.place('bench', O.bench.x, O.bench.y, { kind: 'bench', tap: false });
        this.place('arch', O.arch.x, O.arch.y, { kind: 'arch', tap: false });
        const wm = this.place('windmill', O.windmill.x, O.windmill.y, { kind: 'windmill' });
        this.blades = this.lit(pt('windmill-blades'), wm.c, 0, -47, [0.5, 0.5]);
        const pond = this.place('pond', O.pond.x, O.pond.y, { kind: 'pond', hit: new Rectangle(-42, -25, 84, 50) });
        this.setPair(pond.s, pt('pond'));
        pond.s.anchor.set(0.5);
        this.twins.get(pond.s)?.anchor.set(0.5);
        pond.c.zIndex = O.pond.y - 30;
        for (const [x, y] of [[-26, 2], [24, -8], [8, 12]] as const) this.lit(pt('lily'), pond.c, x, y, [0.5, 0.5]);
        // trứng màu: cá koi thỉnh thoảng nổi lên, chạm trúng lúc đó → mặt nước gợn hình trái tim
        this.koi = new Container() as Container & { fm?: Target };
        this.koi.fm = { kind: 'koi' };
        this.koi.hitArea = new Rectangle(-11, -9, 22, 18);
        this.koi.eventMode = 'none';
        this.koi.alpha = 0;
        this.koiSprite = this.lit(pt('item-koi'), this.koi, 0, 0, [0.5, 0.5]);
        this.koiSprite.scale.set(0.75);
        pond.c.addChild(this.koi);
        for (let k = 0; k < 2; k++) {
            const d = this.lit(pt('duck-stand'), pond.c, 0, 0, [0.5, 0.8]);
            this.ducks.push({ s: d, t: k * Math.PI, speed: rnd(0.25, 0.4) * (k ? -1 : 1), rx: 24 - k * 8, ry: 10 - k * 3 });
        }
        const kb = this.place('sleepy-stand', O.kabigon.x, O.kabigon.y, { kind: 'kabigon' });
        this.objs.set('kabigon', kb.c);
        this.sleepy = kb.s;
        this.zzz = ['z', 'Z', 'z'].map((ch, k) => {
            const t = label(ch, 9 + k * 2, 0xe9d5ff);
            t.style.stroke = { color: 0x4b3540, width: 1.5 };
            kb.c.addChild(t);
            return t;
        });
        this.place('doghouse', O.doghouse.x, O.doghouse.y, { kind: 'doghouse' });
        this.corgi = this.walker('corgi', O.doghouse.x + 22, O.doghouse.y + 6, { kind: 'corgi' });
        this.corgi.c.visible = false;
        this.corgiZzz = ['z', 'Z'].map((ch, k) => {
            const t = label(ch, 7 + k * 2, 0xe9d5ff);
            t.style.stroke = { color: 0x4b3540, width: 1.5 };
            t.visible = false;
            this.corgi!.c.addChild(t);
            return t;
        });
        this.corgiTreat = new Sprite(pt('treat').d);
        this.corgiTreat.anchor.set(0.5, 1);
        this.corgiTreat.visible = false;
        this.corgi.c.addChild(this.corgiTreat);
        // trứng màu: trời mưa Corgi trốn trong nhà, chỉ ló đầu ra cửa
        this.corgiPeek = new Container() as Fm;
        this.corgiPeek.position.set(O.doghouse.x, O.doghouse.y - 2);
        this.corgiPeek.zIndex = O.doghouse.y + 1;
        this.corgiPeekSprite = this.lit(pt('corgi-peek'), this.corgiPeek);
        this.corgiPeek.eventMode = 'static';
        this.corgiPeek.cursor = 'pointer';
        this.corgiPeek.hitArea = new Rectangle(-8, -12, 16, 13);
        (this.corgiPeek as Fm).fm = { kind: 'corgi' };
        this.corgiPeek.visible = false;
        this.objects.addChild(this.corgiPeek);
        // trứng màu: góc Mèo Mun giấu quà → sau khi mở thì Mèo Mun ngủ ở đó
        const nook = (key: string, kind: Target['kind']) => {
            const c = new Container() as Fm;
            c.position.set(O.catNook.x, O.catNook.y);
            c.zIndex = O.catNook.y;
            const sp = this.lit(pt(key), c);
            c.eventMode = 'static';
            c.cursor = 'pointer';
            c.hitArea = new Rectangle(-12, -16, 24, 18);
            c.fm = { kind };
            c.visible = false;
            this.objects.addChild(c);
            return { c, sp };
        };
        const stash = nook('cat-stash', 'catStash'), cat = nook('cat-stand', 'cat');
        this.catNook = { stash: stash.c, cat: cat.c, catSprite: cat.sp };
        this.mascot = this.walker('chick', O.house.x + 26, O.house.y + 14, { kind: 'mascot' });

        // đồ trang trí theo mùa (bấm vào có lời nhắn)
        const xm = this.place('xmas-0', O.xmas.x, O.xmas.y, { kind: 'xmas', hit: new Rectangle(-18, -60, 36, 60) });
        this.xmas = xm.s;
        this.place('mai', O.mai.x, O.mai.y, { kind: 'mai' });
        this.seasonal.balloons = this.place('balloons', O.balloons.x, O.balloons.y, { kind: 'balloons' }).s;
        this.place('bike', O.bike.x, O.bike.y, { kind: 'bike' });
        this.place('hammock', O.hammock.x, O.hammock.y, { kind: 'hammock' });
        this.place('telescope', O.telescope.x, O.telescope.y, { kind: 'telescope' });

        // dây đèn lồng
        const lc = new Container();
        lc.zIndex = LANTERN_LINE.a.y + 40;
        lc.eventMode = 'none';
        const { a, b, sag, count } = LANTERN_LINE;
        const atK = (k: number) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k + Math.sin(k * Math.PI) * sag });
        const line = new Graphics();
        line.moveTo(a.x, a.y);
        for (let k = 1; k <= 40; k++) { const p = atK(k / 40); line.lineTo(p.x, p.y); }
        line.stroke({ width: 0.6, color: 0x4b3540 });
        lc.addChild(line);
        const tints = [0xff8f8a, 0xffd765, 0xffa8c0, 0xffb86b];
        for (let k = 1; k <= count; k++) {
            const p = atK(k / (count + 1));
            const s = this.lit(pt('lantern'), lc, p.x, p.y, [0.5, 0]);
            s.tint = tints[k % tints.length];
            this.lanterns.push({ s, ph: Math.random() * 6, x: p.x, y: p.y + 6, tint: tints[k % tints.length] });
            this.lanternBoost.push({ v: 0 });
        }
        this.objects.addChild(lc);
        this.objs.set('lanterns', lc);

        // hàng rào bãi chăn thả (luôn có) — chừa lối vào phía trên bên phải
        const pen = new Container();
        pen.eventMode = 'none';
        const L = PEN.x - PEN.rx - 4, R = PEN.x + PEN.rx + 4, Tp = PEN.y - PEN.ry - 4, B = PEN.y + PEN.ry + 6;
        const back = new Container(), front = new Container();
        back.zIndex = Tp;
        front.zIndex = B + 2;
        for (let x = L; x < R; x += T) {
            const gate = x > R - 3 * T && x < R - T;
            if (!gate) this.lit(pt(x === L ? 'fence-l' : x + T >= R ? 'fence-r' : 'fence-m'), back, x, Tp, [0, 1]);
            this.lit(pt(x === L ? 'fence-l' : x + T >= R ? 'fence-r' : 'fence-m'), front, x, B, [0, 1]);
        }
        const sides = new Container();
        sides.zIndex = PEN.y;
        for (let y = Tp; y < B - 4; y += T) { this.lit(pt('fence-v'), sides, L, y + T, [0, 1]); this.lit(pt('fence-v'), sides, R - T, y + T, [0, 1]); }
        this.objects.addChild(back, front, sides);
        void pen;

        // hàng rào hoa quanh ruộng (đồ trang trí)
        const fBack = new Container(), fFront = new Container();
        const fl = FIELD.x - 8, fr = FIELD.x + FIELD_SIZE + 8, ft = FIELD.y - 2, fb = FIELD.y + FIELD_SIZE + 10;
        for (let x = fl; x < fr; x += T) {
            const key = x === fl ? 'fence-l' : x + T >= fr ? 'fence-r' : 'fence-m';
            this.lit(pt(key), fBack, x, ft, [0, 1]);
            if (Math.abs(x + 8 - (FIELD.x + FIELD_SIZE / 2)) > 12) this.lit(pt(key), fFront, x, fb, [0, 1]);
        }
        const flowers = ['flower-p', 'flower-y', 'flower-r', 'flower-b'];
        for (let y = ft + 10; y < fb - 6; y += 22) { this.lit(pt(flowers[(y / 22) & 3]), fFront, fl - 4, y, [0.5, 1]); this.lit(pt(flowers[((y / 22) + 2) & 3]), fFront, fr + 4, y, [0.5, 1]); }
        fBack.zIndex = ft;
        fFront.zIndex = fb + 2;
        this.objects.addChild(fBack, fFront);
        this.objs.set('fence', fBack);
        this.objs.set('fence2', fFront);
    }

    // Cây cối, bụi, hoa, đá rải khắp bản đồ (tránh nhà cửa, đường, ruộng)
    private buildScenery() {
        const rand = seeded(6122026);
        const busy: [number, number, number, number][] = [
            [FIELD.x - 24, FIELD.y - 28, FIELD_SIZE + 48, FIELD_SIZE + 56],
            [PEN.x - PEN.rx - 20, PEN.y - PEN.ry - 24, PEN.rx * 2 + 40, PEN.ry * 2 + 48],
            ...PATHS.map(([x, y, w, h]) => [x * T - 10, y * T - 14, w * T + 20, h * T + 24] as [number, number, number, number]),
            ...Object.values(OBJ).map((o) => [o.x - 40, o.y - 70, 80, 84] as [number, number, number, number]),
            [OBJ.pond.x - 60, OBJ.pond.y - 40, 120, 80],
            [OBJ.tree.x - 70, OBJ.tree.y - 92, 140, 122],
        ];
        const free = (x: number, y: number) => !busy.some(([bx, by, bw, bh]) => x > bx && x < bx + bw && y > by && y < by + bh);
        const add = (key: string, x: number, y: number) => {
            const c = new Container();
            c.position.set(Math.round(x), Math.round(y));
            c.zIndex = y;
            c.eventMode = 'none';
            this.lit(pt(key), c, 0, 0).scale.x = rand() < 0.5 ? -1 : 1;
            this.objects.addChild(c);
        };
        const BIG = ['oak', 'tree-m', 'tree-m', 'cherry-m', 'tree-apple', 'tree-tall', 'tree-s', 'tree-s2', 'tree-orange', 'tree-pear'];
        // rừng viền quanh bản đồ
        for (let x = -8; x < MAP.w + 24; x += rnd(22, 36)) {
            add(BIG[Math.floor(rand() * BIG.length)], x, 26 + rand() * 18);
            add(BIG[Math.floor(rand() * BIG.length)], x + 10, MAP.h - rand() * 10);
        }
        for (let y = 40; y < MAP.h; y += rnd(22, 34)) {
            add(BIG[Math.floor(rand() * BIG.length)], 10 + rand() * 14, y);
            add(BIG[Math.floor(rand() * BIG.length)], MAP.w - 10 - rand() * 14, y);
        }
        // bên trong
        const SMALL = ['bush', 'bush-berry', 'bush-pink', 'bush-green', 'bush-rose', 'bush-long', 'flower-y', 'flower-p', 'flower-r', 'flower-b', 'flower-o', 'mushroom', 'mushrooms', 'rock', 'rock-s', 'sunflower', 'stump', 'log', 'bush-grape', 'bush-blue', 'mushroom-p'];
        let n = 0;
        for (let k = 0; k < 900 && n < 150; k++) {
            const x = 50 + rand() * (MAP.w - 100), y = 70 + rand() * (MAP.h - 110);
            if (!free(x, y)) continue;
            const big = rand() < 0.28;
            add(big ? BIG[Math.floor(rand() * BIG.length)] : SMALL[Math.floor(rand() * SMALL.length)], x, y);
            busy.push(big ? [x - 22, y - 30, 44, 34] : [x - 10, y - 12, 20, 14]);
            n++;
        }
    }

    private glowSprite(tint: number, size: number) {
        const g = new Sprite(tex('soft-glow'));
        g.anchor.set(0.5);
        g.tint = tint;
        g.blendMode = 'add';
        g.scale.set(size / 128);
        this.glow.addChild(g);
        return g;
    }

    makeBubble(icon: string) {
        const b = new Container();
        const bg = new Sprite(pt('bubble').d);
        bg.anchor.set(0.5, 1);
        const s = new Sprite(pt(icon).d);
        s.anchor.set(0.5);
        const k = Math.min(1, 11 / Math.max(s.texture.width, s.texture.height));
        s.scale.set(k);
        s.position.set(0, -10);
        b.addChild(bg, s);
        return b;
    }

    private walker(kind: 'corgi' | 'chick', x: number, y: number, fm: Target): Walker {
        const c = new Container() as Fm;
        c.position.set(x, y);
        const s = this.lit(pt(`${kind}-stand`), c);
        c.eventMode = 'static';
        c.cursor = 'pointer';
        c.hitArea = new Rectangle(-s.texture.width / 2 - 2, -s.texture.height - 2, s.texture.width + 4, s.texture.height + 4);
        c.fm = fm;
        this.objects.addChild(c);
        return { c, s, kind, skin: '', target: { x, y }, wait: 1, t: 0, home: { x, y } };
    }

    private buildArrow() {
        const g = new Graphics();
        g.poly([-3, -9, 3, -9, 3, -4, 6, -4, 0, 3, -6, -4, -3, -4], true).fill(0xffd765).stroke({ width: 1, color: 0x4b3540, join: 'miter' });
        g.rect(-2, -8, 1, 3).fill({ color: 0xffffff, alpha: 0.7 });
        this.arrow.addChild(g);
        this.arrow.visible = false;
    }

    // ---------------------------------------------------------------- đồng bộ với trạng thái game
    sync(s: FarmSceneState, now: number, ui: SceneUi) {
        this.state = s;
        this.now = now;
        this.ui = ui;
        const firstLocked = this.ev.plotDown ? s.plots.findIndex((p) => p.s === 'locked') : -1;
        s.plots.forEach((p, i) => this.plots[i].render(p, now, i === firstLocked ? nextCost(i) : null));

        // vật nuôi
        const seen = new Set<number>();
        for (const a of s.animals) {
            seen.add(a.id);
            let av = this.animals.get(a.id);
            if (!av) {
                av = new AnimalView(this, a);
                this.animals.set(a.id, av);
                this.objects.addChild(av.c);
                this.sparks.emit(av.c.x, av.c.y - 8, 14);
            }
            av.data = a;
            av.setStatus(animalStatus(a, now).status, this.top);
        }
        for (const [id, av] of this.animals) if (!seen.has(id)) { av.destroy(); this.animals.delete(id); }

        // đồ trang trí
        this.decorOwned = s.decor;
        const show = (k: string, on: boolean) => { const o = this.objs.get(k); if (o) o.visible = on; };
        (['scarecrow', 'bench', 'arch', 'windmill', 'pond', 'kabigon', 'doghouse', 'xmas', 'mai', 'balloons', 'bike', 'hammock', 'telescope'] as const).forEach((d) => show(d, !!s.decor[d]));
        show('lanterns', !!s.decor.lanterns);
        show('fence', !!s.decor.fence);
        show('fence2', !!s.decor.fence);
        this.syncCorgi();
        // trứng màu: bù nhìn mặc đồ theo mùa, góc Mèo Mun, đèn lồng 06:06, Tết
        const acc = (['beanie', 'mai'] as const)[this.capturedSeason ?? seasonIndex()] ?? 'none';
        if (acc !== this.scarecrowAcc) { this.scarecrowAcc = acc; this.scarecrowWinkUntil = 0; this.setPair(this.scarecrow, pt(`scarecrow-${acc}`)); }
        this.catNook.stash.visible = !!s.secrets && s.secrets.cat >= SECRETS.catTreats && !s.secrets.found.cat;
        this.catNook.cat.visible = !!s.secrets?.found.cat;
        this.checkLanterns();
        const tet = tetDay() >= 0;
        if (tet !== this.tet) { this.tet = tet; if (this.corgi) this.corgi.skin = tet ? '-lion' : ''; }
        this.objs.get('coop')!.visible = s.animals.some((a) => a.kind === 'chicken') || s.level >= ANIMALS.chicken.level;
        this.swing.visible = !!s.decor.swing;

        // Cây Thương Thương
        const done = s.tree.picked >= TREE.hearts && !this.bloomHold;
        if (!this.bloomTl) this.setTree(done);
        this.treeHearts.forEach((h, k) => { h.visible = k < Math.min(s.tree.picked, TREE.total); });
        this.treeFruit.visible = s.tree.ready;
        this.treeFruitGlow.visible = s.tree.ready;
        this.treeBubble.visible = ui.canWaterTree && !s.tree.ready;
        if (!this.bloomTl) this.petals.cfg.rate = done ? 2 : 0;

        this.boardBang.visible = ui.ordersReady;
        this.setPair(this.mailbox, pt(ui.unread ? 'mailbox-flag' : 'mailbox'));
    }

    // ---------------------------------------------------------------- ánh sáng
    setLighting(day: number, dusk: number, sunT: number) {
        this.day = day;
        this.dusk = dusk;
        this.sunT = sunT;
        this.fireflies.emitting = day < 0.5;
    }

    // ---------------------------------------------------------------- Cây Thương Thương: tán theo mùa, nở hoa
    private setTree(bloom: boolean) {
        const key = `tree-${this.capturedSeason ?? seasonIndex()}${bloom ? '-bloom' : ''}`;
        if (key === this.treeKey) return;
        this.treeKey = key;
        this.setPair(this.treeSprite, pt(key));
    }

    private buildTreeMotes() {
        const layer = new Container();
        layer.position.set(OBJ.tree.x, OBJ.tree.y);
        this.top.addChild(layer);
        for (let i = 0; i < TREE_AMBIENT_MOTES + TREE.total; i++) {
            const style = TREE_MOTE_STYLES[i % TREE_MOTE_STYLES.length];
            // Góc vàng rải điểm đều quanh tán ngay cả khi mới mở được vài điểm.
            const phase = i * Math.PI * (3 - Math.sqrt(5));
            const x = Math.round(Math.cos(phase) * (41 + i % 4 * 5));
            const y = Math.round(-39 + Math.sin(phase) * (29 + i % 3 * 5));
            const sprite = new Sprite(pt(style.texture).d);
            sprite.anchor.set(0.5);
            sprite.tint = style.tint;
            sprite.visible = i < TREE_AMBIENT_MOTES;
            layer.addChild(sprite);
            this.treeMotes.push({ sprite, x, y, phase, scale: style.scale });
        }
    }

    revealTreeMote(picked: number) {
        if (reducedMotion() || picked < 1 || picked > TREE.total) return;
        this.treeMoteTween?.kill();
        this.treeMotePulse.index = TREE_AMBIENT_MOTES + picked - 1;
        this.treeMotePulse.amount = 0;
        this.treeMoteTween = gsap.timeline()
            .to(this.treeMotePulse, { amount: 1, duration: 0.35, ease: 'sine.out' })
            .to(this.treeMotePulse, { amount: 0, duration: 1.3, ease: 'sine.inOut' });
    }

    private updateTreeMotes() {
        const calm = reducedMotion();
        const picked = clamp(this.state?.tree.picked ?? 0, 0, TREE.total);
        const count = TREE_AMBIENT_MOTES + picked - Number(this.pendingBloomMote && picked === TREE.hearts);
        this.treeMotes.forEach(({ sprite, x, y, phase, scale }, i) => {
            sprite.visible = i < count;
            if (!sprite.visible) return;
            const wave = this.t * 1.2 + phase;
            const glimmer = calm ? 0 : ((1 + Math.sin(wave)) / 2) ** 4;
            const pulse = !calm && i === this.treeMotePulse.index ? this.treeMotePulse.amount : 0;
            sprite.position.set(x + (calm ? 0 : Math.round(2 * Math.cos(wave))), y + (calm ? 0 : Math.round(3 * Math.sin(wave * 0.7))));
            sprite.alpha = Math.min(1, (i < TREE_AMBIENT_MOTES ? 0.32 : 0.22) + 0.55 * glimmer + 0.62 * pulse);
            sprite.scale.set(scale * (1 + 0.18 * glimmer + 0.6 * pulse));
        });
    }

    /** Trái tim thứ 6 vừa hái: cây chưa nở vội, đợi cảnh nở hoa */
    holdBloom() {
        this.bloomHold = true;
        this.pendingBloomMote = true;
    }

    /**
     * Cảnh nở hoa (đủ 6 trái tim đầu): camera tới cây, 6 trái tim lần lượt sáng lên, cây rung nhẹ rồi nở bừng,
     * cánh hoa bay một lúc. Không pháo giấy, không tiếng lên cấp. Chạy lại được (xem lại từ Hộp thư).
     * calm: người dùng muốn giảm chuyển động → chỉ đổi cây + vài cánh hoa. Trả về khi cảnh xong.
     */
    playBloom(calm = false): Promise<void> {
        this.bloomTl?.kill();
        this.bloomHold = true;
        this.setTree(false);
        const o = OBJ.tree;
        const flash = new Sprite(tex('soft-glow'));
        flash.anchor.set(0.5);
        flash.tint = 0xffd6e2;
        flash.blendMode = 'add';
        flash.alpha = 0;
        flash.position.set(o.x, o.y - 36);
        flash.scale.set(0.2);
        this.top.addChild(flash);
        const done = () => {
            flash.destroy();
            this.bloomTl = null;
            this.bloomHold = false;
            this.pendingBloomMote = false;
            this.setTree(true);
            this.tree.scale.set(1);
            this.petals.cfg.rate = 2;
        };
        return new Promise((resolve) => {
            if (calm) {
                this.setTree(true);
                this.petals.emit(o.x, o.y - 44, 18);
                done();
                resolve();
                return;
            }
            this.focusOn(FOCUS.tree.x, FOCUS.tree.y);
            const hearts = this.treeHearts.slice(0, TREE.hearts);
            const tl = gsap.timeline({ onComplete: () => { done(); resolve(); } });
            this.bloomTl = tl;
            tl.to({}, { duration: 0.9 }); // đợi camera tới nơi
            hearts.forEach((h, k) => {
                tl.call(() => { this.sparks.cfg.tint = [0xffffff, 0xffd6e2, 0xffe066]; this.sparks.emit(o.x + h.x, o.y + h.y, 5); }, [], 0.9 + k * 0.28);
                tl.fromTo(h.scale, { x: 1, y: 1 }, { x: 2, y: 2, duration: 0.14, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.9 + k * 0.28);
            });
            const t0 = 0.9 + hearts.length * 0.28 + 0.2;
            // cây rung nhẹ, hít một hơi
            tl.to(this.tree.scale, { x: 0.94, y: 1.05, duration: 0.35, ease: 'sine.inOut', yoyo: true, repeat: 1 }, t0);
            tl.to(flash, { alpha: 0.95, duration: 0.45, ease: 'sine.in' }, t0 + 0.4);
            tl.to(flash.scale, { x: 1.6, y: 1.6, duration: 0.6, ease: 'sine.out' }, t0 + 0.4);
            // nở bừng
            tl.call(() => {
                this.setTree(true);
                if (this.pendingBloomMote) {
                    this.pendingBloomMote = false;
                    this.revealTreeMote(TREE.hearts);
                }
                this.petals.emit(o.x, o.y - 44, 46);
                this.hearts.emit(o.x, o.y - 50, 14);
                this.petals.cfg.rate = 14;
            }, [], t0 + 0.85);
            tl.fromTo(this.tree.scale, { x: 1.08, y: 0.94 }, { x: 1, y: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' }, t0 + 0.85);
            tl.to(flash, { alpha: 0, duration: 1.1, ease: 'sine.out' }, t0 + 0.9);
            tl.to({}, { duration: 1.6 }); // cánh hoa bay thêm một lúc rồi mới mở thư
        });
    }

    setWeather(w: Weather) {
        if (w === this.weatherKind) return;
        this.weatherKind = w;
        this.weather.cfg.rate = w === 'snow' ? 10 : 0;
        this.weatherPetals.cfg.rate = w === 'mai' || w === 'peach' ? 4 : 0;
        this.weatherPetals.cfg.tint = w === 'mai' ? [0xffe066, 0xffd23f, 0xfff0a0] : [0xffffff, 0xffe0ea];
        this.weather.prewarm(3000);
        this.weatherPetals.prewarm(3000);
    }

    setDayWeather(w: DayWeather) {
        this.dayWeather = w;
        this.rain.cfg.rate = w === 'rain' ? RAIN_RATE : 0;
        if (w === 'rain') this.rain.prewarm(1000);
        this.clouds.forEach((c) => { c.s.alpha = w === 'sunny' ? 0.1 : w === 'cloudy' ? 0.16 : 0.2; });
        this.syncCorgi();
    }

    private applyLight() {
        const { day, dusk } = this;
        const night = 1 - day;
        const lamp = clamp((0.8 - day) / 0.55, 0, 1);
        const wx = this.dayWeather === 'rain' ? [0.72, 0.76, 0.86] : this.dayWeather === 'cloudy' ? [0.86, 0.88, 0.93] : [1, 1, 1];
        const amb = [0, 1, 2].map((k) => {
            const n = [0.3, 0.34, 0.58][k], d = [0.84, 0.84, 0.82][k], ds = [0.9, 0.72, 0.66][k];
            return mix(mix(n, d, day), ds, dusk * 0.55) * mix(1, wx[k], day);
        }) as [number, number, number];
        const sunK = this.dayWeather === 'sunny' ? 1 : this.dayWeather === 'cloudy' ? 0.45 : 0.15;
        const sun = [0, 1, 2].map((k) => (day * [0.2, 0.19, 0.15][k] + dusk * [0.26, 0.12, 0.03][k]) * sunK) as [number, number, number];
        const a = Math.PI * (1 - this.sunT);
        const dir: [number, number, number] = [Math.cos(a) * 0.85, -0.45 - Math.sin(a) * 0.3, 0.45 + Math.sin(a) * 0.35];

        const { W, H } = this.m;
        const s = this.cam.s;
        const scr = (x: number, y: number) => ({ x: this.cam.x + x * s, y: this.cam.y + y * s });
        const lights: (PointLight & { d: number })[] = [];
        const add = (x: number, y: number, r: number, k: number, color: [number, number, number]) => {
            if (k < 0.02) return;
            const p = scr(x, y), rad = r * s;
            if (p.x < -rad || p.y < -rad || p.x > W + rad || p.y > H + rad) return;
            lights.push({ x: p.x, y: p.y, radius: rad, intensity: k, color, d: Math.hypot(p.x - W / 2, p.y - H / 2) });
        };
        const flick = 0.9 + Math.sin(this.t * 9) * 0.05 + Math.sin(this.t * 5.3) * 0.05;
        // đèn quanh khung nhìn (đi tới đâu cũng đủ sáng để chơi ban đêm)
        if (lamp > 0) add((W / 2 - this.cam.x) / s, (H / 2 - this.cam.y) / s, Math.max(W, H) / s * 0.5, 0.22 * lamp, [1, 0.9, 0.75]);
        for (const g of this.windowGlows) add(g.x, g.y + 6, 40, 0.6 * lamp * flick, [1, 0.78, 0.45]);
        if (this.decorOwned.lanterns) for (const [k, l] of this.lanterns.entries()) add(l.x, l.y, 26 + this.lanternBoost[k].v * 10, 0.75 * lamp + this.lanternBoost[k].v * 0.9, [((l.tint >> 16) & 255) / 255, ((l.tint >> 8) & 255) / 255, (l.tint & 255) / 255]);
        if (this.decorOwned.xmas) add(OBJ.xmas.x, OBJ.xmas.y - 28, 40, (0.8 * lamp + 0.1) * (0.8 + Math.sin(this.t * 3) * 0.2), [1, 0.86, 0.55]);
        if (this.state?.tree.ready) add(OBJ.tree.x + 8, OBJ.tree.y - 22, 34, 0.55 + lamp * 0.4, [1, 0.5, 0.7]);
        add(OBJ.shop.x, OBJ.shop.y - 14, 34, 0.6 * lamp, [1, 0.8, 0.5]);
        lights.sort((p, q) => p.d - q.d);

        this.light.update({ screen: [W, H], ambient: amb, sunDir: dir, sunColor: sun, lights });
        this.glow.alpha = lamp;
        this.windowGlows.forEach((g, k) => { g.s.alpha = 0.45 + Math.sin(this.t * 1.3 + k) * 0.08; });
        this.grade.saturation = 1.05 + day * 0.06 - night * 0.12;
        this.bloom.bloomScale = 0.1 + lamp * 0.4;
        this.bloom.threshold = 0.84 - lamp * 0.12;
        const rays = this.dayWeather === 'sunny' ? dusk * 0.45 + day * 0.1 : 0;
        this.rays.enabled = !this.lite && rays > 0.03;
        this.rays.alpha = rays;
        this.rays.time = this.t * 0.35;
        this.rays.angle = this.sunT < 0.5 ? 28 : -28;
    }

    // ---------------------------------------------------------------- camera
    resize(m: Metrics) {
        this.m = m;
        this.view.hitArea = new Rectangle(0, 0, m.W, m.H);
        this.margins = m.H <= 520 ? { top: 56, bottom: 86 } : m.W < 640 ? { top: 70, bottom: 150 } : { top: 76, bottom: 132 };
        if (this.rt.width !== m.W || this.rt.height !== m.H) {
            this.rt.destroy(true);
            this.rt = RenderTexture.create({ width: m.W, height: m.H, resolution: this.renderer.resolution });
            this.light.normal = this.rt;
        }
        this.tilt.set({ focus: (this.margins.top + m.H - this.margins.bottom) / 2, range: m.H * 0.22, fade: m.H * 0.3, blur: 2.5 });
        this.fit();
    }

    private baseScale() {
        const { W, H } = this.m;
        if (W > 1900 && H > 1000) return 4;
        return 3;
    }

    fit() {
        this.cam.s = this.baseScale();
        // màn hẹp (điện thoại dọc): mở ra ngay giữa ruộng; màn rộng: thấy cả nhà lẫn ruộng
        let f: { x: number; y: number } = this.m.W < 700 ? FOCUS.field : FOCUS.home;
        if (import.meta.env.DEV) { // ?farmfocus=tree|pen|board|field|<tên đồ vật> để xem nhanh một khu
            const k = new URLSearchParams(location.search).get('farmfocus');
            if (k) f = (FOCUS as Record<string, { x: number; y: number }>)[k] ?? (OBJ as Record<string, { x: number; y: number }>)[k] ?? f;
            const z = Number(new URLSearchParams(location.search).get('farmzoom'));
            if (z) this.cam.s = clamp(Math.round(z), ZOOM_MIN, ZOOM_MAX);
        }
        this.centerOn(f.x, f.y);
    }

    private centerOn(x: number, y: number) {
        const { W, H } = this.m;
        const availH = H - this.margins.top - this.margins.bottom;
        this.cam.x = W / 2 - x * this.cam.s;
        this.cam.y = this.margins.top + availH / 2 - y * this.cam.s;
        this.clampCam();
        this.applyCam();
    }

    private clampCam() {
        const { W, H } = this.m;
        const s = this.cam.s;
        const bw = BOUNDS.w * s, bh = BOUNDS.h * s;
        const top = this.margins.top * 0.4, bottom = this.margins.bottom * 0.5;
        this.cam.x = bw <= W ? (W - bw) / 2 : clamp(this.cam.x, W - bw, 0);
        this.cam.y = bh <= H ? (H - bh) / 2 : clamp(this.cam.y, H - bh - bottom, top);
    }

    private applyCam() {
        const snap = Math.abs(this.cam.s - Math.round(this.cam.s)) < 0.001;
        const x = snap ? Math.round(this.cam.x) : this.cam.x, y = snap ? Math.round(this.cam.y) : this.cam.y;
        for (const c of [this.world, this.glow, this.top]) {
            c.position.set(x, y);
            c.scale.set(this.cam.s);
        }
    }

    private zoomTo(s: number, sx: number, sy: number, dur = 0.25) {
        s = clamp(Math.round(s), ZOOM_MIN, ZOOM_MAX);
        this.zoomTween?.kill();
        const st = { s: this.cam.s };
        const wx = (sx - this.cam.x) / this.cam.s, wy = (sy - this.cam.y) / this.cam.s;
        this.zoomTween = gsap.to(st, {
            s, duration: reducedMotion() ? 0 : dur, ease: 'power2.out',
            onUpdate: () => { this.cam.s = st.s; this.cam.x = sx - wx * st.s; this.cam.y = sy - wy * st.s; this.clampCam(); this.applyCam(); },
        });
    }

    zoomBy(f: number, sx = this.m.W / 2, sy = this.m.H / 2) {
        const target = Math.round(this.cam.s) + (f > 1 ? 1 : -1);
        this.zoomTo(target, sx, sy);
    }

    // Đưa camera tới một điểm (thế giới)
    focusOn(x: number, y: number) {
        const { W, H } = this.m;
        const availH = H - this.margins.top - this.margins.bottom;
        const tx = W / 2 - x * this.cam.s, ty = this.margins.top + availH / 2 - y * this.cam.s;
        const from = { x: this.cam.x, y: this.cam.y };
        this.vel = { x: 0, y: 0 };
        this.tweens.push(gsap.to(from, {
            x: tx, y: ty, duration: reducedMotion() ? 0 : 0.8, ease: 'power2.inOut',
            onUpdate: () => { this.cam.x = from.x; this.cam.y = from.y; this.clampCam(); this.applyCam(); },
        }));
    }

    /** Tới Cây Thương Thương từ bảng Hôm nay: camera tới nơi rồi một nhịp chào nhỏ để mắt tìm thấy cây —
     *  quả tim chín nảy một lần, quầng sáng ấm lên rồi dịu lại; chưa có quả thì cây "hít một hơi". Giảm chuyển động: chỉ đưa camera tới. */
    greetTree() {
        this.focusOn(FOCUS.tree.x, FOCUS.tree.y);
        if (reducedMotion()) return;
        const tl = gsap.timeline({ delay: 0.8 });
        if (this.treeFruit.visible) {
            tl.to(this.treeGreet, { v: 1, duration: 0.35, ease: 'sine.out' }, 0);
            tl.to(this.treeFruit, { y: -36, duration: 0.18, ease: 'power2.out' }, 0);
            tl.to(this.treeFruit, { y: -30, duration: 0.55, ease: 'bounce.out' }, 0.18);
            tl.to(this.treeGreet, { v: 0, duration: 1.2, ease: 'sine.inOut' }, 0.9);
        } else {
            tl.to(this.tree.scale, { x: 0.96, y: 1.04, duration: 0.3, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0);
        }
        this.tweens.push(tl);
    }

    worldToScreen(x: number, y: number) {
        return { x: this.cam.x + x * this.cam.s, y: this.cam.y + y * this.cam.s };
    }

    /** Khung nhìn hiện tại (toạ độ thế giới) */
    private viewRect(pad = 0) {
        const s = this.cam.s;
        return { x: -this.cam.x / s - pad, y: -this.cam.y / s - pad, w: this.m.W / s + pad * 2, h: this.m.H / s + pad * 2 };
    }

    plotScreen(i: number, dy = -10) {
        const p = plotCenter(i);
        return this.worldToScreen(p.x, p.y + dy);
    }

    objScreen(t: Target, dy = -20) {
        if (t.kind === 'animal' && t.id !== undefined) {
            const a = this.animals.get(t.id);
            if (a) return this.worldToScreen(a.c.x, a.c.y - 14);
        }
        if (t.kind === 'corgi' && this.corgiState === 'peek') return this.worldToScreen(this.corgiPeek.x, this.corgiPeek.y - 10);
        if (t.kind === 'corgi' && this.corgi) return this.worldToScreen(this.corgi.c.x, this.corgi.c.y - 14);
        if (t.kind === 'mascot') return this.worldToScreen(this.mascot.c.x, this.mascot.c.y - 12);
        if (t.kind === 'koi') return this.worldToScreen(OBJ.pond.x + this.koiState.x, OBJ.pond.y + this.koiState.y - 4);
        if (t.kind === 'cat' || t.kind === 'catStash') return this.worldToScreen(OBJ.catNook.x, OBJ.catNook.y - 14);
        const o = OBJ[t.kind as ObjKind];
        return o ? this.worldToScreen(o.x, o.y + dy) : { x: this.m.W / 2, y: this.m.H / 2 };
    }

    treeFruitScreen() {
        return this.worldToScreen(OBJ.tree.x + 8, OBJ.tree.y - 22);
    }

    // ---------------------------------------------------------------- con trỏ, bàn phím
    private findTarget(e: FederatedPointerEvent): Target | null {
        let o = e.target as Fm | null;
        while (o && o !== this.view) {
            if (o.fm) return o.fm;
            o = o.parent as Fm | null;
        }
        return null;
    }

    private findEdge(e: FederatedPointerEvent): EdgeKind | null {
        let o = e.target as (Container & { fmEdge?: EdgeKind }) | null;
        while (o && o !== this.view) {
            if (o.fmEdge) return o.fmEdge;
            o = o.parent as (Container & { fmEdge?: EdgeKind }) | null;
        }
        return null;
    }

    private plotUnder(gx: number, gy: number) {
        const p = this.world.toLocal({ x: gx, y: gy });
        const i = plotAt(p.x, p.y);
        if (i === null || !this.state) return null;
        const plot = this.state.plots[i];
        if (plot.s === 'locked' && i !== this.state.plots.findIndex((q) => q.s === 'locked')) return null;
        return i;
    }

    private onDown = (e: FederatedPointerEvent) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return; // chuột phải: huỷ chọn dụng cụ (FarmGame), không dùng lên ô đất
        this.lastInput = this.t;
        this.pointers.set(e.pointerId, { x: e.global.x, y: e.global.y });
        this.vel = { x: 0, y: 0 };
        if (this.pointers.size === 2) {
            const [a, b] = [...this.pointers.values()];
            this.zoomTween?.kill();
            this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: this.cam.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, cx: this.cam.x, cy: this.cam.y };
            this.endPet();
            this.press = null;
            return;
        }
        if (this.pointers.size > 2) return;
        const edge = this.findEdge(e);
        if (edge) {
            const ch = this.edges.get(edge)!;
            this.focusOn(ch.to.x, ch.to.y);
            this.press = null;
            this.setHover(null);
            return;
        }
        const base = { sx: e.global.x, sy: e.global.y, cx: this.cam.x, cy: this.cam.y, moved: false, lx: e.global.x, ly: e.global.y, lt: performance.now(), t0: this.t };
        const target = this.findTarget(e);
        if (target) { this.press = { kind: 'obj', ...base, target }; return; }
        const i = this.plotUnder(e.global.x, e.global.y);
        if (this.ev.plotDown && i !== null) {
            this.press = { kind: 'tool', applied: new Set([i]) };
            this.ev.plotDown(i, e.global.x, e.global.y);
            return;
        }
        this.press = { kind: 'pan', ...base };
    };

    private onMove = (e: FederatedPointerEvent) => {
        if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, { x: e.global.x, y: e.global.y });
        if (this.pinch && this.pointers.size >= 2) {
            const [a, b] = [...this.pointers.values()];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            const s = clamp((this.pinch.s * d) / this.pinch.d, ZOOM_MIN - 0.4, ZOOM_MAX + 0.4);
            this.cam.s = s;
            this.cam.x = mx - ((this.pinch.mx - this.pinch.cx) * s) / this.pinch.s;
            this.cam.y = my - ((this.pinch.my - this.pinch.cy) * s) / this.pinch.s;
            this.clampCam();
            this.applyCam();
            return;
        }
        const pr = this.press;
        if (pr?.kind === 'tool') {
            const i = this.plotUnder(e.global.x, e.global.y);
            if (i !== null && !pr.applied.has(i)) {
                pr.applied.add(i);
                this.ev.plotDrag(i, e.global.x, e.global.y);
            }
            this.setHover(i !== null ? { plot: i, sx: e.global.x, sy: e.global.y } : null);
            return;
        }
        if (pr && (pr.kind === 'pan' || pr.kind === 'obj')) {
            const dx = e.global.x - pr.sx, dy = e.global.y - pr.sy;
            if (!pr.moved && Math.hypot(dx, dy) > 7) { pr.moved = true; if (pr.held) this.endPet(); }
            if (pr.moved) {
                const now = performance.now(), dt = Math.max(1, now - pr.lt);
                this.vel = { x: ((e.global.x - pr.lx) / dt) * 1000, y: ((e.global.y - pr.ly) / dt) * 1000 };
                pr.lx = e.global.x; pr.ly = e.global.y; pr.lt = now;
                this.cam.x = pr.cx + dx;
                this.cam.y = pr.cy + dy;
                this.clampCam();
                this.applyCam();
            }
            return;
        }
        if (e.pointerType === 'mouse') {
            const target = this.findTarget(e);
            const i = target ? null : this.plotUnder(e.global.x, e.global.y);
            this.setHover(target ? { target, sx: e.global.x, sy: e.global.y } : i !== null ? { plot: i, sx: e.global.x, sy: e.global.y } : null);
        }
    };

    private onUp = (e: FederatedPointerEvent) => {
        this.pointers.delete(e.pointerId);
        if (this.pinch) {
            if (this.pointers.size < 2) {
                const p = this.pinch;
                this.pinch = null;
                this.zoomTo(this.cam.s, p.mx, p.my, 0.2); // về mức phóng số nguyên gần nhất cho pixel sắc
            }
            this.press = null;
            return;
        }
        const pr = this.press;
        this.press = null;
        if (pr && pr.kind !== 'tool' && pr.moved && performance.now() - pr.lt > 80) this.vel = { x: 0, y: 0 };
        if (pr && pr.kind !== 'tool' && !pr.moved) this.vel = { x: 0, y: 0 };
        if (pr?.kind !== 'tool' && pr?.held) { this.endPet(); return; } // vừa xoa đầu xong: không tính là chạm
        // huỷ / thả ngoài khung (cuộn trang, cử chỉ hệ thống) không tính là chạm
        if (e.type === 'pointercancel' || e.type === 'pointerupoutside') return;
        if (pr?.kind === 'obj' && !pr.moved && pr.target) this.ev.tap(pr.target, e.global.x, e.global.y);
    };

    private onWheel = (e: FederatedWheelEvent) => {
        this.lastInput = this.t;
        this.wheelAcc += e.deltaY;
        if (Math.abs(this.wheelAcc) < 60) return;
        const dir = this.wheelAcc > 0 ? -1 : 1;
        this.wheelAcc = 0;
        this.zoomTo(Math.round(this.cam.s) + dir, e.global.x, e.global.y);
    };

    private static MOVE_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D']);
    private onKey = (e: KeyboardEvent) => {
        if (!FarmScene.MOVE_KEYS.has(e.key)) return;
        const el = e.target as HTMLElement | null;
        if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
        const k = e.key.toLowerCase();
        if (e.type === 'keydown') { this.keys.add(k); e.preventDefault(); this.lastInput = this.t; } else this.keys.delete(k);
    };
    private onBlur = () => this.keys.clear();

    private setHover(h: { plot?: number; target?: Target; sx: number; sy: number } | null) {
        const key = h ? `${h.plot ?? ''}|${h.target?.kind ?? ''}|${h.target?.id ?? ''}` : '';
        if (key !== this.lastHover) {
            this.lastHover = key;
            this.ev.hover(h);
        } else if (h) this.ev.hover(h);
    }

    // ---------------------------------------------------------------- hiệu ứng
    fxDig(i: number) { const p = plotCenter(i); this.dust.emit(p.x, p.y, 12); }
    fxPlant(i: number) { const p = plotCenter(i); this.dust.emit(p.x, p.y, 5); this.leaves.emit(p.x, p.y - 2, 4); }
    /** Hiệu ứng tưới đang thử A/B: 'a' = PixelFX nướng sẵn · 'b' = gợn nước vẽ bằng Graphics + GSAP · 'old' = chỉ giọt nước như trước */
    waterFx: 'a' | 'b' | 'old' = 'a'; // owner chọn A (2026-12-09); B / Cũ giữ để so lại trong menu cheat
    fxWater(i: number) {
        const p = plotCenter(i);
        if (this.waterFx === 'old') { this.drops.emit(p.x, p.y - 8, 16); return; }
        this.drops.emit(p.x, p.y - 8, 6);
        if (this.waterFx === 'a') this.waterSheet(p.x, p.y - 2);
        else this.waterRings(p.x, p.y - 2);
    }
    // A: phát dải khung PixelFX một lượt (17 khung × 50 ms). Giảm chuyển động: chỉ hiện một khung giữa rồi mờ đi.
    private waterSheet(x: number, y: number) {
        const s = new Sprite(pt('fx-water-0').d);
        s.anchor.set(FX_WATER.pivot[0] / FX_WATER.w, FX_WATER.pivot[1] / FX_WATER.h);
        s.position.set(Math.round(x), Math.round(y));
        this.fx.addChild(s);
        if (reducedMotion()) {
            s.texture = pt('fx-water-6').d;
            this.tweens.push(gsap.to(s, { alpha: 0, duration: 0.5, delay: 0.2, onComplete: () => s.destroy() }));
            return;
        }
        const f = { i: 0 };
        this.tweens.push(gsap.to(f, {
            i: FX_WATER.frames - 1, duration: (FX_WATER.frames * FX_WATER.ms) / 1000, ease: 'none',
            onUpdate: () => { s.texture = pt(`fx-water-${Math.round(f.i)}`).d; },
            onComplete: () => s.destroy(),
        }));
    }
    // B: ba giọt rơi lệch nhịp, mỗi giọt để lại một vòng gợn nghiêng (vẽ lại theo bán kính nguyên để giữ nét pixel)
    private waterRings(x: number, y: number) {
        const calm = reducedMotion();
        for (const [dx, dy, delay] of [[-7, -2, 0], [6, 1, 0.12], [-1, 3, 0.24]] as const) {
            const g = new Graphics();
            g.position.set(Math.round(x + dx), Math.round(y + dy));
            this.fx.addChild(g);
            const r = { v: calm ? 4 : 1, a: 1 };
            const draw = () => {
                const rx = Math.round(r.v), ry = Math.max(1, Math.round(r.v * 0.45));
                g.clear().ellipse(0, 0, rx, ry).stroke({ width: 1, color: 0xd9f2ff, alpha: r.a, alignment: 0.5 });
                if (rx > 3) g.ellipse(0, 0, rx - 2, Math.max(1, ry - 1)).stroke({ width: 1, color: 0x8fc7e8, alpha: r.a * 0.6, alignment: 0.5 });
            };
            draw();
            const tl = gsap.timeline({ delay: calm ? 0 : delay, onComplete: () => g.destroy() });
            if (calm) tl.to(r, { a: 0, duration: 0.5, delay: 0.2, onUpdate: draw });
            else tl.to(r, { v: 8, duration: 0.5, ease: 'cubic.out', onUpdate: draw }, 0).to(r, { a: 0, duration: 0.5, ease: 'sine.in', onUpdate: draw }, 0);
            this.tweens.push(tl);
        }
    }
    fxClean(i: number) { const p = plotCenter(i); this.leaves.emit(p.x, p.y - 2, 10); }
    fxFertilize(i: number) { const p = plotCenter(i); this.sparks.cfg.tint = [0x9be15d, 0xffe066, 0xffffff]; this.sparks.emit(p.x, p.y - 6, 16); }
    fxHarvest(i: number) { this.corgiCheer(); const p = plotCenter(i); this.sparks.cfg.tint = [0xffe066, 0xffffff, 0xffb3c8]; this.sparks.emit(p.x, p.y - 8, 18); this.leaves.emit(p.x, p.y - 2, 6); }
    fxAt(t: Target, kind: 'hearts' | 'sparks' | 'drops') {
        const s = this.objScreen(t, -16);
        const w = this.world.toLocal(s);
        if (kind === 'hearts') this.hearts.emit(w.x, w.y, 8);
        else if (kind === 'drops') this.drops.emit(w.x, w.y, 14);
        else { this.sparks.cfg.tint = [0xffe066, 0xffffff, 0xffb3c8]; this.sparks.emit(w.x, w.y, 20); }
    }
    fxTreeWater() {
        const o = OBJ.tree;
        this.drops.emit(o.x, o.y - 8, 24);
        this.sparks.cfg.tint = [0xffb3c8, 0xffffff, 0xffe066];
        this.sparks.emit(o.x, o.y - 34, 24);
    }
    fxTreePick() {
        const w = this.world.toLocal(this.treeFruitScreen());
        this.hearts.emit(w.x, w.y, 16);
        this.sparks.emit(w.x, w.y, 20);
    }
    fxLevelUp() {
        this.corgiCelebrate();
        for (let k = 0; k < 5; k++) {
            const w = this.world.toLocal({ x: this.m.W * (0.2 + k * 0.15), y: this.m.H * 0.4 });
            this.sparks.cfg.tint = [0xffe066, 0xffffff, 0xffb3c8, 0x9be15d];
            this.sparks.emit(w.x, w.y, 16);
        }
    }


    // ================================================================ trứng màu
    private syncCorgi() {
        const owned = !!this.decorOwned.doghouse;
        const rain = this.dayWeather === 'rain';
        if (rain && this.corgiState !== 'peek') this.corgiState = 'peek';
        else if (!rain && this.corgiState === 'peek') this.corgiState = 'walk';
        if (this.corgi) this.corgi.c.visible = owned && this.corgiState !== 'peek';
        if (this.corgiPeek) this.corgiPeek.visible = owned && this.corgiState === 'peek';
    }

    corgiMode(): CorgiMode { return this.corgiState; }

    // ---- chỉ dùng cho menu cheat (dev / QA) ----
    /** Corgi nằm ngửa ngay khi màn hình đứng yên gần nhà chó */
    forceBelly() { this.lastInput = this.t - 999; this.bellyCooldown = 0; }
    /** Cá koi nổi lên ngay (ở lâu hơn để kịp chạm) */
    /** Chụp cảnh Pixi (không có giao diện DOM) thành PNG */
    snapshot(): Promise<Blob | null> {
        const c = this.renderer.extract.canvas(this.view) as HTMLCanvasElement;
        return new Promise((ok) => c.toBlob((b) => ok(b), 'image/png'));
    }
    /** Nhảy camera tới một chỗ / đặt mức phóng */
    zoomLevel(s: number) { this.zoomTo(s, this.m.W / 2, this.m.H / 2); }
    koiSurface() { if (this.koiState.up) this.koiDive(); this.koiState.wait = 0; this.koiState.dur = 8; }

    /** Chạm vào Corgi: hắt xì (đang trốn mưa) · được gãi bụng (đang nằm ngửa) · bình thường: CorgiBrain chọn phản ứng */
    corgiTap(): CorgiReaction {
        const mode = this.corgiState;
        const calm = reducedMotion();
        if (mode === 'peek') {
            const s = this.corgiPeekSprite;
            this.dust.emit(this.corgiPeek.x + 2, this.corgiPeek.y - 3, 6);
            if (!calm) this.tweens.push(gsap.timeline().to(s.scale, { x: 1.15, y: 0.85, duration: 0.12 }).to(s.scale, { x: 1, y: 1, duration: 0.45, ease: 'elastic.out(1, 0.5)' }));
            return 'peek';
        }
        const c = this.corgi;
        if (mode === 'belly' && c) {
            this.hearts.emit(c.c.x, c.c.y - 10, 10);
            if (!calm) this.tweens.push(gsap.to(c.s, { x: 1, duration: 0.06, yoyo: true, repeat: 7, onComplete: () => { c.s.x = 0; } }));
            this.bellyUntil = this.t + 1.6;
            return 'belly';
        }
        const act = this.corgiBrain.tap(this.t);
        if (c) {
            if (act === 'wake') this.dust.emit(c.c.x + 6, c.c.y - 4, 2);
            else if (act === 'roll') { this.corgiRolled = false; this.sparks.emit(c.c.x, c.c.y - 10, 10); }
            else this.hearts.emit(c.c.x, c.c.y - 16, act === 'wag' ? 4 : 6);
            c.target = { x: c.c.x, y: c.c.y };
        }
        return act;
    }

    /** Menu cheat: Corgi làm ngay một hành động (xoa đầu tự thả sau 3 giây) */
    corgiDebug(act: CorgiAct) {
        const c = this.corgi;
        if (!c || this.corgiState !== 'walk') return;
        this.corgiBrain.force(act, this.t);
        this.onCorgiAct(act);
        if (act === 'roll') this.corgiRolled = false;
        if (act === 'pet') this.tweens.push(gsap.delayedCall(3, () => this.corgiBrain.holdEnd(this.t)));
        this.focusOn(c.c.x, c.c.y - 10);
    }

    /** Bé cho Corgi ăn (store đã trừ món): ngồi ăn bánh, rồi tim bay lên */
    corgiFeed() {
        const c = this.corgi;
        if (!c || this.corgiState !== 'walk') return;
        this.corgiBrain.feed(this.t);
        c.target = { x: c.c.x, y: c.c.y };
        this.hearts.emit(c.c.x, c.c.y - 16, 8);
    }

    /** Lên cấp: Corgi chạy vòng vòng (bộ não tự bỏ qua khi đang ngủ / ăn / được xoa, có thời gian nghỉ) */
    corgiCelebrate() {
        if (!this.corgi?.c.visible || this.corgiState !== 'walk' || reducedMotion()) return;
        this.corgiBrain.celebrate(this.t);
    }
    /** Thu hoạch liên tục 5 ô trong 8 giây cũng làm Corgi vui */
    private corgiCheer() {
        this.corgiCheers = [...this.corgiCheers.filter((x) => this.t - x < 8), this.t];
        if (this.corgiCheers.length >= 5) { this.corgiCheers = []; this.corgiCelebrate(); }
    }

    private endPet() {
        if (this.corgiBrain.act !== 'pet') return;
        this.corgiBrain.holdEnd(this.t);
        const pr = this.press;
        if (pr && pr.kind !== 'tool') pr.held = false;
    }

    /** Giữ tay trên Corgi ~0,45 giây (không kéo, một ngón) → xoa đầu */
    private checkCorgiHold() {
        const pr = this.press;
        if (!pr || pr.kind !== 'obj' || pr.moved || pr.held || pr.target?.kind !== 'corgi' || this.pointers.size !== 1) return;
        if (this.corgiState !== 'walk' || this.t - pr.t0 < 0.45) return;
        if (!this.corgiBrain.holdStart(this.t)) return;
        pr.held = true;
        if (this.corgi) this.corgi.target = { x: this.corgi.c.x, y: this.corgi.c.y };
        this.ev.corgiPet?.();
    }

    private showCorgiBubble() {
        const c = this.corgi;
        if (!c) return;
        this.corgiBubble?.destroy({ children: true });
        const b = this.makeBubble('paw');
        b.position.set(Math.round(c.c.x + 8 * c.s.scale.x), Math.round(c.c.y - 22));
        this.top.addChild(b);
        this.corgiBubble = b;
        const calm = reducedMotion();
        const tl = gsap.timeline({ onComplete: () => { b.destroy({ children: true }); if (this.corgiBubble === b) this.corgiBubble = null; } });
        tl.fromTo(b, { alpha: 0, y: b.y + (calm ? 0 : 4) }, { alpha: 1, y: b.y, duration: 0.2 }).to(b, { alpha: 0, duration: 0.3, delay: 0.9 });
        this.tweens.push(tl);
    }

    /** Mỗi khung hình: hỏi bộ não, di chuyển + chọn dáng theo hành động */
    private updateCorgi(sec: number) {
        const c = this.corgi;
        if (!c || !c.c.visible || this.corgiState !== 'walk') {
            this.corgiZzz.forEach((z) => { z.visible = false; });
            return;
        }
        this.checkCorgiHold();
        const night = this.day < NIGHT_LIGHT_THRESHOLD;
        const h = hourOfDay();
        const bug = this.butterflies.find((b) => !b.caught && Math.hypot(b.s.x - c.home.x, b.s.y - c.home.y) < 110);
        const ctx = { sleepy: night || (h >= 12 && h < 13.5), butterfly: !!bug };
        const before = this.corgiBrain.act;
        const act = this.corgiBrain.tick(this.t, ctx);
        if (act !== before) this.onCorgiAct(act);
        const calm = reducedMotion();
        const pose = (p: CorgiPose) => this.setPair(c.s, pt(`corgi${c.skin}-${p}`));
        const k = this.corgiBrain.progress(this.t);
        c.s.y = 0;
        this.corgiTreat.visible = act === 'eat';
        this.corgiZzz.forEach((z, i) => {
            z.visible = act === 'sleep';
            if (!z.visible) return;
            const ph = (this.t * 0.4 + i / 2) % 1;
            z.position.set(8 * c.s.scale.x + ph * 6, -12 - ph * 12);
            z.alpha = Math.sin(ph * Math.PI);
        });
        // chạy / đi tới đích (walk, chase, zoom)
        const go = (speed: number, frames: CorgiPose[], fps: number) => {
            const dx = c.target.x - c.c.x, dy = c.target.y - c.c.y, dist = Math.hypot(dx, dy);
            if (dist <= 1) return false;
            const step = Math.min(dist, speed * sec);
            c.c.x += (dx / dist) * step;
            c.c.y += (dy / dist) * step;
            if (Math.abs(dx) > 0.5) c.s.scale.x = dx > 0 ? 1 : -1;
            pose(frames[Math.floor(this.t * fps) % frames.length]);
            return true;
        };
        switch (act) {
            case 'walk': {
                c.t += sec;
                if (!go(14, ['walk1', 'walk2', 'walk3', 'walk4'], 8)) {
                    pose(Math.floor(this.t * 1.4) % 2 ? 'breathe' : 'stand');
                    c.wait -= sec;
                    if (c.wait <= 0) {
                        const next = this.corgiBrain.idle(this.t, ctx);
                        if (next === 'walk') {
                            const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
                            c.target = { x: c.home.x + Math.cos(a) * 34 * r, y: c.home.y + Math.sin(a) * 14 * r };
                        } else this.onCorgiAct(next);
                        c.wait = rnd(1.5, 4);
                    }
                }
                break;
            }
            case 'chase':
                if (bug) c.target = { x: clamp(bug.s.x, c.home.x - 60, c.home.x + 60), y: clamp(bug.s.y + 24, c.home.y - 16, c.home.y + 18) };
                if (!go(30, ['run1', 'run2'], 10)) pose(Math.floor(this.t * 3) % 2 ? 'bark' : 'stand');
                break;
            case 'zoom': {
                const a = this.t * 3.4;
                c.target = { x: c.home.x + Math.cos(a) * 22, y: c.home.y + Math.sin(a) * 9 };
                go(calm ? 20 : 48, ['run1', 'run2'], 12);
                this.corgiFx -= sec;
                if (this.corgiFx <= 0) { this.dust.emit(c.c.x, c.c.y, 2); this.corgiFx = 0.12; }
                break;
            }
            case 'sit': pose('sit'); break;
            case 'wag': pose(Math.floor(this.t * 10) % 2 ? 'wag1' : 'wag2'); break;
            case 'sniff':
                pose(Math.floor(this.t * 4) % 3 ? 'sniff' : 'stand');
                this.corgiFx -= sec;
                if (this.corgiFx <= 0) { this.leaves.emit(c.c.x + 10 * c.s.scale.x, c.c.y - 1, 1); this.corgiFx = 0.9; }
                break;
            case 'bark': pose(k < 0.5 && Math.floor(this.t * 8) % 2 ? 'bark' : 'stand'); break;
            case 'bow': pose(k < 0.75 ? 'bow' : 'wag1'); break;
            case 'jump':
                pose('jump');
                if (!calm) c.s.y = -Math.round(Math.sin(k * Math.PI) * 7);
                break;
            case 'roll': {
                // nảy lên → nằm ngửa → lật mình về phía kia
                if (k < 0.2) { pose('jump'); if (!calm) c.s.y = -Math.round(Math.sin((k / 0.2) * Math.PI) * 4); }
                else if (k < 0.75) this.setPair(c.s, pt('corgi-belly'));
                else { if (!this.corgiRolled) { this.corgiRolled = true; c.s.scale.x = -c.s.scale.x; } pose('wag1'); }
                break;
            }
            case 'sleep': pose('sleep'); break;
            case 'wake': pose('wake'); break;
            case 'eat': {
                pose(Math.floor(this.t * 5) % 2 ? 'eat1' : 'eat2');
                this.corgiTreat.position.set(14 * c.s.scale.x, 1);
                this.corgiFx -= sec;
                if (this.corgiFx <= 0) { this.dust.emit(c.c.x + 12 * c.s.scale.x, c.c.y - 1, 1); this.corgiFx = 0.35; }
                break;
            }
            case 'pet':
                pose('pet');
                this.corgiFx -= sec;
                if (this.corgiFx <= 0) { this.hearts.emit(c.c.x, c.c.y - 18, 1); this.corgiFx = 0.35; }
                break;
        }
        c.c.zIndex = c.c.y;
    }

    /** Vừa đổi sang hành động mới: hiệu ứng mở màn */
    private onCorgiAct(act: CorgiAct) {
        const c = this.corgi;
        if (!c) return;
        this.corgiFx = 0;
        if (act !== 'walk' && act !== 'chase' && act !== 'zoom') c.target = { x: c.c.x, y: c.c.y };
        if (act === 'roll') this.corgiRolled = false;
        if (act === 'bark') this.showCorgiBubble();
        if (act === 'zoom') this.sparks.emit(c.c.x, c.c.y - 10, 8);
        if (act === 'eat') this.dust.emit(c.c.x + 12 * c.s.scale.x, c.c.y, 3);
    }

    // Để yên màn hình gần nhà chó một lúc → Corgi lăn ra nằm ngửa đòi gãi bụng
    private updateCorgiSecrets(_sec: number) {
        const c = this.corgi;
        if (!c || !c.c.visible) return;
        if (this.corgiState === 'belly') {
            if (this.t > this.bellyUntil) this.endBelly();
            return;
        }
        if (this.corgiState !== 'walk' || this.t < this.bellyCooldown || this.press || this.keys.size) return;
        if (!['walk', 'sit', 'sniff', 'wag'].includes(this.corgiBrain.act)) return;
        if (this.t - this.lastInput < SECRETS.bellyIdleMs / 1000) return;
        const p = this.worldToScreen(c.c.x, c.c.y);
        if (Math.hypot(p.x - this.m.W / 2, p.y - this.m.H / 2) > Math.min(this.m.W, this.m.H) * 0.35) return;
        this.corgiState = 'belly';
        this.bellyUntil = this.t + 25;
        c.target = { x: c.c.x, y: c.c.y };
        this.setPair(c.s, pt('corgi-belly'));
        this.dust.emit(c.c.x, c.c.y, 6);
        if (!reducedMotion()) this.tweens.push(gsap.fromTo(c.s, { y: -4 }, { y: 0, duration: 0.4, ease: 'bounce.out' }));
    }

    private endBelly() {
        const c = this.corgi;
        if (!c) return;
        this.corgiState = 'walk';
        this.bellyCooldown = this.t + 45;
        this.lastInput = this.t;
        c.s.x = 0;
        this.corgiBrain.reset(this.t);
        this.setPair(c.s, pt(`corgi${c.skin}-stand`));
    }

    /** Chạm Kabigon đủ số lần: trở mình, bong bóng trái tim */
    kabigonRoll() {
        const s = this.sleepy, o = OBJ.kabigon;
        this.hearts.emit(o.x, o.y - 30, 10);
        const b = this.makeBubble('heart');
        b.position.set(o.x + 14, o.y - 36);
        b.alpha = 0;
        this.top.addChild(b);
        const tl = gsap.timeline({ onComplete: () => b.destroy({ children: true }) });
        if (reducedMotion()) s.scale.x *= -1;
        else tl.to(s.scale, { y: 0.82, duration: 0.18, ease: 'sine.out' }).add(() => { s.scale.x *= -1; }).to(s.scale, { y: 1, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
        tl.to(b, { alpha: 1, duration: 0.3 }, 0.2).to(b, { y: b.y - 14, alpha: 0, duration: 1.6, ease: 'sine.in' }, 1.6);
        this.tweens.push(tl);
    }

    /** Chạm bù nhìn: lắc nhẹ; đủ số lần thì nháy mắt + xoay một vòng */
    scarecrowPoke(wink: boolean) {
        const s = this.scarecrow, o = OBJ.scarecrow;
        const calm = reducedMotion();
        if (!calm) this.tweens.push(gsap.fromTo(s, { rotation: -0.08 }, { rotation: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' }));
        if (!wink) return;
        this.setPair(s, pt(`scarecrow-${this.scarecrowAcc}-wink`));
        this.scarecrowWinkUntil = this.t + 1.8;
        this.sparks.cfg.tint = [0xffe066, 0xffffff, 0xffb3c8];
        this.sparks.emit(o.x + 3, o.y - 26, 12);
        if (!calm) this.tweens.push(gsap.timeline().to(s.scale, { x: -1, duration: 0.18, ease: 'sine.inOut' }).to(s.scale, { x: 1, duration: 0.18, ease: 'sine.inOut' }));
    }

    /** Chạm cối xay gió: quay nhanh thêm; đủ số lần thì gió thổi tung cánh hoa theo mùa */
    windmillPoke(burst: boolean) {
        this.windBoost = Math.min(10, this.windBoost + 2.2);
        if (!burst) return;
        this.windBoost = 12;
        const o = OBJ.windmill;
        const tints = [[0xffffff, 0xe6f4ff], [0xffe066, 0xffd23f], [0xffc2d4, 0xffe0ea], [0xb8e3ff, 0xffffff], [0xffd27a, 0xffb86b], [0xd7c4ff, 0xb39ddb]];
        this.secretPetals.cfg.tint = tints[seasonIndex()] ?? tints[2];
        const n = reducedMotion() ? 2 : 4;
        for (let k = 0; k < n; k++) this.secretPetals.emit(o.x + rnd(-12, 12), o.y - 47 + rnd(-12, 12), 10);
    }

    // Cá koi: thỉnh thoảng nổi lên vài giây rồi lặn
    private updateKoi(sec: number) {
        const k = this.koiState;
        if (!this.decorOwned.pond) { if (k.up) this.koiDive(); return; }
        if (!k.up) {
            k.wait -= sec;
            if (k.wait > 0) return;
            k.up = true;
            k.t = 0;
            const a = Math.random() * Math.PI * 2;
            k.x = Math.round(Math.cos(a) * 14);
            k.y = Math.round(Math.sin(a) * 5);
            k.dir = Math.random() < 0.5 ? -1 : 1;
            this.koi.position.set(k.x, k.y);
            this.koiSprite.scale.x = 0.75 * k.dir;
            this.koi.eventMode = 'static';
            this.drops.emit(OBJ.pond.x + k.x, OBJ.pond.y + k.y, 4);
            return;
        }
        k.t += sec;
        this.koi.alpha = Math.max(0, Math.min(1, k.t / 0.5, (k.dur - k.t) / 0.5)) * 0.9;
        this.koiSprite.rotation = Math.sin(k.t * 6) * 0.12;
        this.koi.x = k.x + Math.round(k.t * 2 * k.dir);
        if (k.t >= k.dur) this.koiDive();
    }

    private koiDive() {
        const k = this.koiState;
        k.up = false;
        k.wait = rnd(10, 18);
        k.dur = 3.6;
        this.koi.alpha = 0;
        this.koi.eventMode = 'none';
    }

    /** Chạm trúng cá koi: mặt nước gợn thành hình trái tim */
    koiTap() {
        const p = { x: OBJ.pond.x + this.koi.x, y: OBJ.pond.y + this.koi.y };
        this.drops.emit(p.x, p.y, 10);
        const pts: number[] = [];
        for (let i = 0; i < 40; i++) {
            const a = (i / 40) * Math.PI * 2;
            pts.push(Math.sin(a) ** 3 * 10, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 0.34);
        }
        const rings = reducedMotion() ? 1 : 2;
        for (let k = 0; k < rings; k++) {
            const g = new Graphics().poly(pts, true).stroke({ width: 1, color: 0xffffff, alpha: 0.95 });
            g.position.set(p.x, p.y);
            g.scale.set(0.3);
            this.fx.addChild(g);
            const tl = gsap.timeline({ delay: k * 0.35, onComplete: () => g.destroy() });
            tl.to(g.scale, { x: 1.5, y: 1.5, duration: 1.6, ease: 'sine.out' }, 0).to(g, { alpha: 0, duration: 1.6, ease: 'sine.in' }, 0);
            this.tweens.push(tl);
        }
        this.koiDive();
    }

    // Đúng 06:06 (giờ trong nông trại) mỗi ngày: dây đèn lồng sáng lần lượt như sóng
    private checkLanterns() {
        if (!this.decorOwned.lanterns) return;
        const h = hourOfDay();
        const hh = Math.floor(h), mm = Math.floor((h - hh) * 60 + 1e-6);
        if (hh !== SECRETS.lanterns.h || mm !== SECRETS.lanterns.m) return;
        const key = dayKey();
        if (this.lanternKey === key) return;
        this.lanternKey = key;
        this.playLanternWave();
        this.ev.secret('lanterns');
    }

    playLanternWave() {
        const calm = reducedMotion();
        const tl = gsap.timeline();
        this.lanterns.forEach((l, k) => {
            const b = this.lanternBoost[k];
            const at = k * (calm ? 0.05 : 0.16);
            tl.to(b, { v: 1, duration: 0.25, ease: 'sine.out' }, at);
            tl.add(() => { this.sparks.cfg.tint = [l.tint, 0xffffff]; this.sparks.emit(l.x, l.y, 5); }, at);
            if (!calm) tl.fromTo(l.s.scale, { x: 1, y: 1 }, { x: 1.3, y: 1.3, duration: 0.18, yoyo: true, repeat: 1, ease: 'sine.inOut' }, at);
            tl.to(b, { v: 0.3, duration: 1.4, ease: 'sine.inOut' }, at + 1.2);
        });
        tl.to(this.lanternBoost, { v: 0, duration: 2, ease: 'sine.in' }, '+=4');
        this.tweens.push(tl);
    }

    // Tết: pháo hoa trên mái nhà mỗi tối (từ đêm giao thừa tới hết mùng 3)
    private updateFireworks(sec: number) {
        if (!this.tet || this.day > 0.5) return;
        if (!this.tetSeen) { this.tetSeen = true; this.ev.secret('tet'); }
        this.nextFirework -= sec;
        if (this.nextFirework > 0) return;
        const calm = reducedMotion();
        this.nextFirework = calm ? rnd(2.5, 4) : rnd(0.9, 2.4);
        const palettes = [[0xff8fa8, 0xffd765, 0xffffff], [0xffd765, 0xff6b6b, 0xfff6a8], [0x9be15d, 0xfff6a8, 0xffffff], [0xb39ddb, 0xffc2d4, 0xffffff]];
        this.fireworks.cfg.tint = palettes[Math.floor(Math.random() * palettes.length)];
        const o = OBJ.house;
        this.fireworks.emit(o.x + rnd(-110, 110), o.y - rnd(70, 120), calm ? 14 : 30);
    }

    // ---------------------------------------------------------------- vòng lặp
    update(dt: number) {
        const sec = dt / 1000;
        this.t += sec;

        // camera: bàn phím + trượt quán tính
        if (this.keys.size) {
            const sp = 520 * sec;
            const k = this.keys;
            this.cam.x += ((k.has('arrowleft') || k.has('a') ? 1 : 0) - (k.has('arrowright') || k.has('d') ? 1 : 0)) * sp;
            this.cam.y += ((k.has('arrowup') || k.has('w') ? 1 : 0) - (k.has('arrowdown') || k.has('s') ? 1 : 0)) * sp;
            this.clampCam();
            this.applyCam();
        } else if (!this.press && (Math.abs(this.vel.x) > 8 || Math.abs(this.vel.y) > 8)) {
            this.cam.x += this.vel.x * sec;
            this.cam.y += this.vel.y * sec;
            const f = Math.exp(-sec * 5);
            this.vel.x *= f;
            this.vel.y *= f;
            this.clampCam();
            this.applyCam();
        }

        for (const c of this.clouds) {
            c.s.x += c.speed * sec;
            c.s.y += c.speed * 0.25 * sec;
            if (c.s.x - 160 > MAP.w) { c.s.x = -160; c.s.y = rnd(0, MAP.h); }
        }
        this.plots.forEach((p) => p.update(dt, this.ui.waterMode));
        this.animals.forEach((a) => a.update(dt));

        // cối xay gió, xích đu, vịt, Kabigon, cây thông
        this.blades.rotation += sec * (0.9 + this.windBoost);
        this.windBoost = Math.max(0, this.windBoost - sec * this.windBoost * 0.6 - sec * 0.2);
        if (this.scarecrowWinkUntil && this.t > this.scarecrowWinkUntil) { this.scarecrowWinkUntil = 0; this.setPair(this.scarecrow, pt(`scarecrow-${this.scarecrowAcc}`)); }
        this.updateKoi(sec);
        this.updateCorgiSecrets(sec);
        this.updateFireworks(sec);
        if (this.catNook.cat.visible) this.setPair(this.catNook.catSprite, pt(Math.sin(this.t * 1.1) > 0 ? 'cat-walk' : 'cat-stand'));
        this.swing.rotation = Math.sin(this.t * 1.6) * 0.12;
        if (this.seasonal.balloons) { this.seasonal.balloons.rotation = Math.sin(this.t * 1.1) * 0.04; this.seasonal.balloons.y = Math.round(Math.sin(this.t * 1.7) * 1.2); }
        for (const d of this.ducks) {
            d.t += d.speed * sec;
            d.s.position.set(Math.round(Math.cos(d.t) * d.rx), Math.round(Math.sin(d.t) * d.ry + 2));
            d.s.scale.x = -Math.sign(d.speed) * Math.sign(Math.sin(d.t)) || 1;
            this.setPair(d.s, pt(Math.sin(this.t * 4 + d.t) > 0 ? 'duck-stand' : 'duck-walk'));
        }
        this.setPair(this.sleepy, pt(Math.sin(this.t * 1.3) > 0 ? 'sleepy-walk' : 'sleepy-stand'));
        this.zzz.forEach((z, k) => {
            const ph = (this.t * 0.45 + k / 3) % 1;
            z.position.set(14 + ph * 8, -30 - ph * 16);
            z.alpha = Math.sin(ph * Math.PI);
        });
        this.setPair(this.xmas, pt(`xmas-${Math.floor(this.t * 4) % 8}`));
        // trái tim trên Cây Thương Thương
        this.updateTreeMotes();
        this.treeHearts.forEach((h, k) => { if (h.visible) h.rotation = Math.sin(this.t * 1.7 + k * 1.9) * 0.07; });
        if (this.treeFruit.visible) {
            this.treeFruit.rotation = Math.sin(this.t * 2.2) * 0.1;
            const k = 0.5 + 0.5 * Math.sin(this.t * 3);
            this.treeFruitGlow.position.set(OBJ.tree.x + 8, OBJ.tree.y - 22);
            this.treeFruitGlow.alpha = Math.min(1, 0.5 + k * 0.4 + this.treeGreet.v * 0.5);
            this.treeFruitGlow.scale.set(1 + this.treeGreet.v * 0.35);
            this.treeFruitGlow.visible = true;
        }
        this.treeBubble.position.set(OBJ.tree.x + 26, Math.round(OBJ.tree.y - 78 + Math.sin(this.t * 3) * 1.5));
        this.boardBang.scale.set(1 + Math.max(0, Math.sin(this.t * 5)) * 0.15);
        this.lanterns.forEach((l) => { l.s.rotation = Math.sin(this.t * 1.4 + l.ph) * 0.08; });

        // Bé Corgi & Gà Bông đi dạo
        this.updateCorgi(sec);
        this.wander(this.mascot, sec, 10, 26, 10);

        this.updateButterflies(sec);
        this.updateMoths();
        this.updateNightBugs(sec);
        this.updateArrow();
        this.updateHighlight();
        this.updateEdges();

        for (const e of [this.dust, this.drops, this.leaves, this.sparks, this.hearts, this.fireflies, this.weather, this.weatherPetals, this.rain, this.secretPetals, this.fireworks]) e.update(dt);
        if (this.petals.cfg.rate) this.petals.cfg.area = () => ({ x: OBJ.tree.x + rnd(-30, 30), y: OBJ.tree.y - rnd(30, 70) });
        this.petals.update(dt);

        // ánh sáng: vẽ bản sao normal map rồi cập nhật đèn
        this.applyLight();
        this.syncTwins();
        this.renderer.render({ container: this.nroot, target: this.rt, clear: true, clearColor: [0, 0, 0, 0] });
    }

    // Nhân vật đi dạo quanh nhà: chọn điểm ngẫu nhiên, đi (đổi khung hình), đứng chơi một lát rồi đi tiếp
    private wander(w: Walker, sec: number, speed: number, rx: number, ry: number) {
        const node = w.c;
        w.t += sec;
        const dx = w.target.x - node.x, dy = w.target.y - node.y, dist = Math.hypot(dx, dy);
        if (dist > 1) {
            const step = Math.min(dist, speed * sec);
            node.x += (dx / dist) * step;
            node.y += (dy / dist) * step;
            if (Math.abs(dx) > 0.5) w.s.scale.x = dx > 0 ? 1 : -1;
            this.setPair(w.s, pt(`${w.kind}${w.skin}-${Math.floor(w.t * 6) % 2 ? 'walk' : 'stand'}`));
        } else {
            this.setPair(w.s, pt(`${w.kind}${w.skin}-stand`));
            w.wait -= sec;
            if (w.wait <= 0) {
                const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
                w.target = { x: w.home.x + Math.cos(a) * rx * r, y: w.home.y + Math.sin(a) * ry * r };
                w.wait = rnd(2, 5);
            }
        }
        node.zIndex = node.y;
    }

    private updateMoths() {
        const light = clamp((NIGHT_LIGHT_THRESHOLD - this.day) / 0.15, 0, 1);
        this.moths.visible = light > 0 && this.dayWeather !== 'rain' && !reducedMotion();
        if (!this.moths.visible) return;

        this.moths.alpha = 0.85 * light;
        const open = pt('moth-open').d, folded = pt('moth-folded').d;
        for (const [i, moth] of this.moths.children.entries()) {
            const lamp = this.windowGlows[i];
            const phase = this.t * (0.75 + i * 0.12) + i * 2.3;
            moth.position.set(
                Math.round(lamp.x + Math.cos(phase) * 14),
                Math.round(lamp.y + 9 + Math.sin(phase * 1.7) * 6),
            );
            moth.texture = Math.floor(this.t * 10 + i) % 2 ? open : folded;
        }
    }

    private updateNightBugs(sec: number) {
        const night = this.day < NIGHT_LIGHT_THRESHOLD && this.dayWeather !== 'rain';
        if (night && this.ev.nightBug) {
            this.nextNightBug -= sec;
            if (this.nextNightBug <= 0) {
                if (this.nightBugs.length < NIGHT_BUG_SPAWN.max) this.spawnNightBug();
                this.nextNightBug = rnd(...NIGHT_BUG_SPAWN.every);
            }
        }
        for (let k = this.nightBugs.length - 1; k >= 0; k--) {
            const b = this.nightBugs[k];
            b.t += sec;
            const f = b.t / b.dur;
            if (f >= 1) { b.s.destroy(); b.halo.destroy(); b.hit.destroy(); this.nightBugs.splice(k, 1); continue; }
            // trôi chậm qua khung nhìn, lượn vòng nhỏ; vừa hiện / sắp đi thì mờ dần
            const x = b.from.x + (b.to.x - b.from.x) * f + Math.cos(b.t * 1.3 + b.ph) * b.loop;
            const y = b.from.y + (b.to.y - b.from.y) * f + Math.sin(b.t * 2.1 + b.ph) * b.loop * 0.6;
            const fade = b.caught ? 1 - f : Math.min(1, b.t / 1.2, (b.dur - b.t) / 1.2);
            b.s.position.set(Math.round(x), Math.round(y));
            b.s.texture = pt(`night-${b.kind}-${Math.floor(b.t * (b.caught ? 16 : 8) + b.ph) % 2 ? 'open' : 'folded'}`).d;
            b.s.alpha = fade;
            b.halo.position.set(x, y + 1);
            b.halo.alpha = fade * (0.45 + Math.sin(b.t * 3 + b.ph) * 0.2);
            b.hit.position.set(x, y);
        }
    }

    // Côn trùng đêm bay qua chỗ bé đang xem; chạm để bắt
    spawnNightBug(kind = this.pickNightBug()) {
        const v = this.viewRect();
        const left = Math.random() < 0.5;
        const y0 = v.y + v.h * rnd(0.2, 0.75);
        const from = { x: left ? v.x - 16 : v.x + v.w + 16, y: y0 };
        const to = { x: left ? v.x + v.w + 16 : v.x - 16, y: y0 + rnd(-50, 50) };
        const s = new Sprite(pt(`night-${kind}-open`).d);
        s.anchor.set(0.5);
        const halo = this.glowSprite(NIGHT_BUGS[kind].glow, kind === 'firefly' ? 22 : 18);
        this.glow.addChild(s);
        const hit = new Container();
        hit.eventMode = 'static';
        hit.cursor = 'pointer';
        hit.hitArea = new Rectangle(-11, -10, 22, 20);
        hit.zIndex = 5000;
        const b = { kind, s, halo, hit, t: 0, dur: rnd(22, 32), from, to, loop: rnd(6, 14), ph: Math.random() * 6, caught: false };
        hit.on('pointerdown', (e: FederatedPointerEvent) => {
            e.stopPropagation();
            if (b.caught) return;
            b.caught = true;
            this.sparks.cfg.tint = [NIGHT_BUGS[kind].glow, 0xffffff, 0xffe066];
            this.sparks.emit(s.x, s.y, 16);
            this.ev.nightBug?.(e.global.x, e.global.y, kind);
            b.from = { x: s.x, y: s.y };
            b.to = { x: s.x + (Math.random() < 0.5 ? -1 : 1) * 90, y: s.y - 130 };
            b.t = 0;
            b.dur = 1.4;
            b.loop = 2;
            hit.eventMode = 'none';
        });
        this.objects.addChild(hit);
        this.nightBugs.push(b);
    }

    private pickNightBug(): NightBugId {
        let r = Math.random() * NIGHT_BUG_ORDER.reduce((n, k) => n + NIGHT_BUGS[k].weight, 0);
        for (const k of NIGHT_BUG_ORDER) { r -= NIGHT_BUGS[k].weight; if (r < 0) return k; }
        return 'firefly';
    }

    private updateButterflies(sec: number) {
        if (this.day > 0.6 && this.dayWeather !== 'rain') {
            this.nextButterfly -= sec;
            if (this.nextButterfly <= 0) {
                this.spawnButterfly();
                this.nextButterfly = rnd(45, 90);
            }
        }
        for (let k = this.butterflies.length - 1; k >= 0; k--) {
            const b = this.butterflies[k];
            b.t += sec;
            const f = b.t / b.dur;
            if (f >= 1) { b.s.destroy(); this.butterflies.splice(k, 1); continue; }
            const x = b.from.x + (b.to.x - b.from.x) * f;
            const y = b.from.y + (b.to.y - b.from.y) * f + Math.sin(f * Math.PI * 4) * b.amp;
            b.s.position.set(x, y);
            const flap = Math.abs(Math.sin(b.t * 14)) * 0.7 + 0.3;
            b.s.scale.set(flap * (b.to.x > b.from.x ? 1 : -1), 1);
            b.s.zIndex = 5000;
            if (b.gold && Math.random() < 0.25) { this.sparks.cfg.tint = [0xffe066, 0xffffff]; this.sparks.emit(x, y, 1); }
        }
    }

    // Bướm bay ngang qua khung nhìn (bản đồ rộng nên bay qua chỗ bé đang xem)
    spawnButterfly(gold = Math.random() < 0.7) {
        const s = new Sprite(pt(gold ? 'butterfly-gold' : `butterfly-${Math.floor(Math.random() * 6)}`).d);
        s.anchor.set(0.5);
        const v = this.viewRect();
        const left = Math.random() < 0.5;
        const y0 = v.y + v.h * rnd(0.25, 0.7);
        const from = { x: left ? v.x - 20 : v.x + v.w + 20, y: y0 };
        const to = { x: left ? v.x + v.w + 20 : v.x - 20, y: y0 + rnd(-40, 40) };
        s.eventMode = 'static';
        s.cursor = 'pointer';
        s.hitArea = new Rectangle(-9, -8, 18, 16);
        const b = { s, t: 0, dur: rnd(16, 22), from, to, amp: rnd(8, 16), gold, caught: false };
        s.on('pointerdown', (e: FederatedPointerEvent) => {
            e.stopPropagation();
            if (b.caught) return;
            b.caught = true;
            this.sparks.cfg.tint = [0xffe066, 0xffffff, 0xffb3c8];
            this.sparks.emit(s.x, s.y, 18);
            this.ev.butterfly(e.global.x, e.global.y, b.gold);
            b.from = { x: s.x, y: s.y };
            b.to = { x: s.x + (Math.random() < 0.5 ? -1 : 1) * 120, y: s.y - 150 };
            b.t = 0;
            b.dur = 1.6;
            b.amp = 3;
        });
        this.objects.addChild(s);
        this.butterflies.push(b);
    }

    private updateArrow() {
        const tu = this.ui.tutorial;
        if (!tu) { this.arrow.visible = false; return; }
        let x = 0, y = 0;
        if (tu.plot !== undefined) { const p = plotCenter(tu.plot); x = p.x; y = p.y - 20; }
        else if (tu.obj) {
            const o = OBJ[tu.obj];
            const h = tu.obj === 'tree' ? 50 : tu.obj === 'board' ? 36 : 30;
            x = o.x; y = o.y - h;
        } else { this.arrow.visible = false; return; }
        this.arrow.visible = true;
        this.arrow.position.set(x, Math.round(y - 4 + Math.sin(this.t * 5) * 2));
    }

    private edgeChip(kind: EdgeKind): EdgeChip {
        let e = this.edges.get(kind);
        if (e) return e;
        const c = new Container();
        const arrow = new Graphics().poly([0, -9, 13, 0, 0, 9], true).fill(0xffd96b).stroke({ width: 3, color: 0x5b3f45, join: 'miter' });
        // khung vuông pixel góc khuyết (giống ô túi đồ của giao diện)
        const disc = new Graphics()
            .rect(-22, -25, 44, 50).rect(-25, -22, 50, 44).fill(0x5b3f45)
            .rect(-22, -22, 44, 44).fill(0xfffaf0)
            .rect(-22, 16, 44, 6).fill(0xe6d3b3)
            .rect(-22, -22, 44, 3).fill(0xffffff);
        const icon = new Sprite(Texture.EMPTY);
        icon.anchor.set(0.5);
        c.addChild(arrow, disc, icon);
        c.eventMode = 'static';
        c.cursor = 'pointer';
        c.hitArea = new Circle(0, 0, 36);
        (c as Container & { fmEdge?: EdgeKind }).fmEdge = kind;
        this.edgeLayer.addChild(c);
        e = { c, icon, arrow, to: { x: 0, y: 0 }, key: '' };
        this.edges.set(kind, e);
        return e;
    }

    // Việc đang chờ bé nhưng nằm ngoài khung nhìn → bong bóng ở mép màn hình, mũi tên chỉ về phía đó
    private updateEdges() {
        const s = this.state;
        const want = new Map<EdgeKind, { x: number; y: number; icon: string }>();
        if (s) {
            const tree = { x: OBJ.tree.x, y: OBJ.tree.y - 36 };
            if (s.tree.ready) want.set('tree', { ...tree, icon: 'heart-fruit' });
            else if (this.ui.canWaterTree && !this.ui.tutorial) want.set('tree', { ...tree, icon: 'drop' });
            const ready = s.animals.find((a) => animalStatus(a, this.now).status === 'ready');
            if (ready) want.set('pen', { x: PEN.x, y: PEN.y, icon: `item-${ANIMALS[ready.kind].product}` });
            const ripe = s.plots.find((p) => p.s === 'planted' && p.crop && p.ready !== undefined && this.now >= p.ready);
            if (ripe?.crop) want.set('field', { x: FOCUS.field.x, y: FOCUS.field.y, icon: `item-${ripe.crop}` });
        }
        const { W, H } = this.m;
        const L = 12, R = W - 12, Tp = this.margins.top + 8, B = H - this.margins.bottom - 8;
        const pad = 34;
        for (const kind of ['tree', 'pen', 'field'] as EdgeKind[]) {
            const w = want.get(kind);
            if (!w) { const e = this.edges.get(kind); if (e) e.c.visible = false; continue; }
            const e = this.edgeChip(kind);
            const p = this.worldToScreen(w.x, w.y);
            if (p.x > L && p.x < R && p.y > Tp && p.y < B) { e.c.visible = false; continue; }
            if (e.key !== w.icon) {
                e.key = w.icon;
                e.icon.texture = pt(w.icon).d;
                e.icon.scale.set(28 / Math.max(e.icon.texture.width, e.icon.texture.height, 1));
            }
            e.to = { x: w.x, y: w.y };
            const cx = clamp(p.x, L + pad, R - pad), cy = clamp(p.y, Tp + pad, B - pad);
            const a = Math.atan2(p.y - cy, p.x - cx);
            e.c.visible = true;
            e.c.position.set(cx, cy);
            e.arrow.position.set(Math.cos(a) * 21, Math.sin(a) * 21);
            e.arrow.rotation = a;
            e.c.scale.set(1 + Math.max(0, Math.sin(this.t * 4)) * 0.08);
        }
    }

    private updateHighlight() {
        const i = this.ui.hoverPlot;
        this.highlight.clear();
        if (i === null || i === undefined) return;
        const o = plotOrigin(i);
        this.highlight.rect(o.x + 0.5, o.y + 0.5, PLOT - 1, PLOT - 1).stroke({ width: 1, color: 0xfff6a8, alpha: 0.75 + Math.sin(this.t * 6) * 0.25 });
    }

    get topLayer() { return this.top; }
    get fxSparks() { return this.sparks; }

    destroy() {
        window.removeEventListener('keydown', this.onKey);
        window.removeEventListener('keyup', this.onKey);
        window.removeEventListener('blur', this.onBlur);
        this.zoomTween?.kill();
        this.bloomTl?.kill();
        this.treeMoteTween?.kill();
        this.tweens.forEach((t) => t.kill());
        this.plots.forEach((p) => p.destroy());
        this.animals.forEach((a) => a.destroy());
        for (const e of [this.dust, this.drops, this.leaves, this.sparks, this.hearts, this.petals, this.fireflies, this.weather, this.weatherPetals, this.rain, this.secretPetals, this.fireworks]) e.destroy();
        this.nroot.destroy({ children: true });
        this.view.destroy({ children: true });
        this.rt.destroy(true);
    }
}

type Walker = { c: Container; s: Sprite; kind: 'corgi' | 'chick'; skin: string; target: { x: number; y: number }; wait: number; t: number; home: { x: number; y: number } };

function nextCost(i: number) {
    return PLOT_COSTS[i - START_PLOTS] ?? { coins: 0, level: 0 };
}

// =====================================================================
// Ô ruộng
// =====================================================================
const bugTex = new Map<number, Texture>();
function bugTexture(seed: number) {
    let t = bugTex.get(seed);
    if (!t) { t = Texture.from(bugCanvas(seed)); t.source.scaleMode = 'nearest'; bugTex.set(seed, t); }
    return t;
}

class PlotView {
    readonly c = new Container();
    private key = '';
    private plants: { s: Sprite; ph: number; sway: number }[] = [];
    private bug: Sprite | null = null;
    private star: Sprite | null = null;
    private bubble: Container | null = null;
    private t = Math.random() * 10;
    private o: { x: number; y: number };

    constructor(private scene: FarmScene, readonly i: number) {
        this.o = plotOrigin(i);
        this.c.position.set(this.o.x, this.o.y);
        this.c.zIndex = this.o.y + 4;
        this.c.eventMode = 'none'; // ô đất được dò bằng toạ độ (plotAt), không qua sự kiện Pixi
    }

    render(p: Plot, now: number, next: { coins: number; level: number } | null) {
        const stage = p.s === 'planted' ? stageOf(p, now) : null;
        const key = `${p.s}|${p.crop}|${stage}|${p.dry}|${p.weeds}|${p.bugs}|${next ? next.coins : ''}`;
        if (key === this.key) return;
        this.key = key;
        this.scene.dropTwins(this.c);
        this.c.removeChildren().forEach((ch) => ch.destroy({ children: true }));
        this.plants = [];
        this.bug = null;
        this.star?.destroy();
        this.star = null;
        if (this.bubble) { this.bubble.destroy({ children: true }); this.bubble = null; }

        if (p.s === 'locked') {
            if (!next) return;
            // ô đất bán: viền nét đứt + cọc bảng giá
            const g = new Graphics();
            for (let k = 2; k < PLOT - 2; k += 4) {
                g.rect(k, 1, 2, 1).rect(k, PLOT - 2, 2, 1).rect(1, k, 1, 2).rect(PLOT - 2, k, 1, 2);
            }
            g.fill({ color: 0xffffff, alpha: 0.85 });
            const sign = this.scene.lit(pt('price'), this.c, 16, 26);
            const lbl = label(`+${next.coins}`, 7, 0x8a5a2b);
            lbl.position.set(20, 12.5);
            this.c.addChild(g, lbl);
            void sign;
            return;
        }

        const soilKey = p.s === 'wild' ? 'soil-wild' : p.s === 'planted' ? (p.dry ? 'soil-dry' : 'soil-wet') : 'soil-tilled';
        this.scene.lit(pt(soilKey), this.c, 0, 0, [0, 0]);

        for (let k = 0; k < (p.weeds ?? 0); k++) {
            const [x, y] = WEED_SPOTS[k];
            this.scene.lit(pt(`weed-${k % 2}`), this.c, x, y + 2);
        }

        if ((p.s === 'planted' || p.s === 'withered') && p.crop) {
            const crop = CROPS[p.crop];
            const spots = PLANT_SPOTS[crop.count] ?? PLANT_SPOTS[4];
            const texKey = p.s === 'withered' ? `crop-${p.crop}-withered` : `crop-${p.crop}-${stage}`;
            spots.forEach(([x, y], k) => {
                const s = this.scene.lit(pt(texKey), this.c, x, y);
                if (k % 2) s.scale.x = -1;
                this.plants.push({ s, ph: Math.random() * Math.PI * 2, sway: stage === 'seed' || p.s === 'withered' ? 0 : stage === 'ripe' ? 0.06 : 0.04 });
            });
            if (p.bugs) {
                const b = new Sprite(bugTexture(this.i + 1));
                b.anchor.set(0.5, 1);
                b.position.set(spots[0][0] + 4, spots[0][1] - 3);
                this.c.addChild(b);
                this.bug = b;
            }
            if (stage === 'ripe') {
                const st = new Sprite(pt('sparkle').d);
                st.anchor.set(0.5);
                st.blendMode = 'add';
                this.star = st;
                this.scene.topLayer.addChild(st);
            }
            if (p.s === 'planted' && p.dry) {
                this.bubble = this.scene.makeBubble('drop');
                this.scene.topLayer.addChild(this.bubble);
            }
        }
    }

    update(dt: number, showDry: boolean) {
        this.t += dt / 1000;
        for (const pl of this.plants) pl.s.skew.x = Math.sin(this.t * 1.7 + pl.ph) * pl.sway;
        if (this.bug) this.bug.x += Math.sin(this.t * 1.3) * 0.02;
        const { x, y } = this.o;
        if (this.star) {
            const k = 0.5 + 0.5 * Math.sin(this.t * 4);
            this.star.position.set(x + 16 + Math.sin(this.t * 2) * 2, y - 2 + Math.sin(this.t * 3) * 1.5);
            this.star.scale.set(0.6 + k * 0.5);
            this.star.alpha = 0.55 + k * 0.45;
        }
        if (this.bubble) {
            this.bubble.visible = showDry;
            this.bubble.position.set(x + 26, Math.round(y + 2 + Math.sin(this.t * 3) * 1.2));
        }
    }

    destroy() {
        this.scene.dropTwins(this.c);
        this.star?.destroy();
        this.bubble?.destroy({ children: true });
        this.c.destroy({ children: true });
    }
}

// =====================================================================
// Vật nuôi
// =====================================================================
class AnimalView {
    readonly c = new Container() as Fm;
    readonly sprite: Sprite;
    private bubble: Container | null = null;
    private bubbleKey = '';
    private target = { x: 0, y: 0 };
    private wait = rnd(0.5, 2.5);
    private t = Math.random() * 10;
    private speed: number;
    private dir = 1;
    private eating = 0;

    constructor(private scene: FarmScene, public data: Animal) {
        this.sprite = scene.lit(pt(`${data.kind}-stand`), this.c);
        this.speed = data.kind === 'chicken' ? 12 : data.kind === 'sheep' ? 8 : 7;
        const sh = new Graphics().ellipse(0, 0, data.kind === 'chicken' ? 5 : 11, data.kind === 'chicken' ? 1.5 : 2.5).fill({ color: 0x2c3a1a, alpha: 0.18 });
        this.c.addChildAt(sh, 0);
        const p = randomInPen();
        this.c.position.set(p.x, p.y);
        this.target = p;
        this.c.eventMode = 'static';
        this.c.cursor = 'pointer';
        this.c.fm = { kind: 'animal', id: data.id };
        const v = this.sprite.texture;
        this.c.hitArea = new Rectangle(-v.width / 2 - 2, -v.height - 2, v.width + 4, v.height + 4);
    }

    setStatus(status: 'hungry' | 'growing' | 'ready', top: Container) {
        const def = ANIMALS[this.data.kind];
        const key = status === 'hungry' ? `item-${def.feed.item}` : status === 'ready' ? `item-${def.product}` : '';
        if (key === this.bubbleKey) return;
        this.bubbleKey = key;
        this.bubble?.destroy({ children: true });
        this.bubble = key ? this.scene.makeBubble(key) : null;
        if (this.bubble) top.addChild(this.bubble);
    }

    update(dt: number) {
        const sec = dt / 1000;
        this.t += sec;
        const p = this.c.position;
        const dx = this.target.x - p.x, dy = this.target.y - p.y;
        const dist = Math.hypot(dx, dy);
        const k = this.data.kind;
        if (dist > 1) {
            const step = Math.min(dist, this.speed * sec);
            p.x += (dx / dist) * step;
            p.y += (dy / dist) * step;
            if (Math.abs(dx) > 0.5) this.dir = dx > 0 ? 1 : -1;
            this.scene.setPair(this.sprite, pt(`${k}-${Math.floor(this.t * (k === 'chicken' ? 8 : 5)) % 2 ? 'walk' : 'stand'}`));
        } else {
            // đứng yên: gà mổ thóc, bò & cừu gặm cỏ
            this.eating -= sec;
            const eat = this.eating > 0 && Math.floor(this.t * (k === 'chicken' ? 4 : 1.5)) % 2 === 0;
            this.scene.setPair(this.sprite, pt(`${k}-${eat ? 'eat' : 'stand'}`));
            this.wait -= sec;
            if (this.wait <= 0) {
                this.target = randomInPen();
                this.wait = rnd(2, 6);
                this.eating = rnd(1, 3);
            }
        }
        this.sprite.scale.x = this.dir;
        this.c.zIndex = p.y;
        if (this.bubble) this.bubble.position.set(Math.round(p.x + 3 * this.dir), Math.round(p.y - this.sprite.texture.height - 1 + Math.sin(this.t * 3) * 1.2));
    }

    destroy() {
        this.scene.dropTwins(this.c);
        this.bubble?.destroy({ children: true });
        this.c.destroy({ children: true });
    }
}

function randomInPen() {
    return { x: PEN.x + rnd(-PEN.rx + 16, PEN.rx - 16), y: PEN.y + rnd(-PEN.ry + 14, PEN.ry - 4) };
}

