import gsap from 'gsap';
import { AdjustmentFilter, AdvancedBloomFilter, GodrayFilter } from 'pixi-filters';
import { Container, Graphics, Rectangle, RenderTexture, Sprite, Texture, type Application } from 'pixi.js';
import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../../../core/assets';
import { usePixiScene } from '../../../core/pixi/PixiHost';
import { seededRand } from '../seasons';
import { bug, butterfly } from './critters';
import { NormalLightFilter, type PointLight } from './lightFilter';
import { flatNormal, makeNormalMap, toCanvas } from './normalMap';
import { TiltShift } from './tiltShift';
import './pixel-lab.css';

// Phòng thử phong cách pixel 2.5D (chỉ khi `npm run dev`): `?pixellab` · `?pixellab&hour=18` · `&off=tilt,rays` · `&normals`
// Một góc nông trại bằng sprite Sprout Lands (Cup Nooble) + hiệu ứng:
//   ánh sáng normal map (lightFilter.ts) · tia nắng, toả sáng, mờ kiểu mô hình, chỉnh màu (pixi-filters)
//   bướm sinh bằng pixel-sprite-generator, bọ sinh bằng ZzSprite (critters.ts)
// Sửa sprite: mở file trong public/assets/pixel bằng Pixelorama, lưu PNG đè lên rồi tải lại trang.

const LAB = {
    hour: 'Giờ',
    run: 'Chạy thời gian',
    light: 'Đèn & khối (normal map)',
    rays: 'Tia nắng',
    bloom: 'Toả sáng',
    tilt: 'Mờ kiểu mô hình',
    grade: 'Chỉnh màu',
    seed: 'Đổi bướm & bọ',
    normals: 'Xem normal map',
};

const T = 16; // cỡ ô
const MAP_W = 24, MAP_H = 14;

type Sheet = { d: Texture; n: Texture };
type Pair = { d: Sprite; n: Sprite };
type Fx = { light: boolean; rays: boolean; bloom: boolean; tilt: boolean; grade: boolean; normals: boolean };

// ---------------- Nhịp ngày đêm ----------------
type Key = { h: number; amb: number[]; sun: number[]; dir: number[]; rays: number; bloom: number; lamp: number; sat: number };
const KEYS: Key[] = [
    { h: 0, amb: [0.24, 0.27, 0.5], sun: [0, 0, 0], dir: [0, -1, 0.5], rays: 0, bloom: 1.5, lamp: 1, sat: 0.85 },
    { h: 5, amb: [0.3, 0.3, 0.52], sun: [0, 0, 0], dir: [-0.8, -0.2, 0.4], rays: 0, bloom: 1.3, lamp: 0.9, sat: 0.85 },
    { h: 6.5, amb: [0.62, 0.55, 0.66], sun: [0.45, 0.32, 0.28], dir: [-0.85, -0.25, 0.4], rays: 0.7, bloom: 0.8, lamp: 0.2, sat: 1 },
    { h: 9, amb: [0.8, 0.8, 0.82], sun: [0.32, 0.3, 0.24], dir: [-0.6, -0.5, 0.6], rays: 0.45, bloom: 0.5, lamp: 0, sat: 1.08 },
    { h: 13, amb: [0.9, 0.9, 0.88], sun: [0.25, 0.24, 0.2], dir: [-0.15, -0.6, 0.8], rays: 0.2, bloom: 0.4, lamp: 0, sat: 1.1 },
    { h: 16.5, amb: [0.88, 0.82, 0.78], sun: [0.4, 0.3, 0.18], dir: [0.7, -0.35, 0.5], rays: 0.75, bloom: 0.7, lamp: 0, sat: 1.05 },
    { h: 18.2, amb: [0.72, 0.58, 0.64], sun: [0.5, 0.3, 0.2], dir: [0.88, -0.15, 0.3], rays: 0.95, bloom: 0.95, lamp: 0.55, sat: 1.05 },
    { h: 19.6, amb: [0.32, 0.3, 0.54], sun: [0.08, 0.04, 0.1], dir: [0.9, -0.1, 0.3], rays: 0.1, bloom: 1.3, lamp: 1, sat: 0.95 },
    { h: 24, amb: [0.24, 0.27, 0.5], sun: [0, 0, 0], dir: [0, -1, 0.5], rays: 0, bloom: 1.5, lamp: 1, sat: 0.85 },
];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function sky(hour: number): Key {
    const h = ((hour % 24) + 24) % 24;
    const i = Math.max(0, KEYS.findIndex((k) => k.h > h) - 1);
    const a = KEYS[i], b = KEYS[i + 1];
    const t = (h - a.h) / (b.h - a.h);
    const m = (x: number[], y: number[]) => x.map((v, k) => mix(v, y[k], t));
    return { h, amb: m(a.amb, b.amb), sun: m(a.sun, b.sun), dir: m(a.dir, b.dir), rays: mix(a.rays, b.rays, t), bloom: mix(a.bloom, b.bloom, t), lamp: mix(a.lamp, b.lamp, t), sat: mix(a.sat, b.sat, t) };
}

// ---------------- Tải sprite + tạo normal map ----------------
async function loadSheet(file: string, bevel = 4): Promise<Sheet> {
    const img = new Image();
    img.src = assetUrl(`pixel/${file}`);
    await img.decode();
    const d = Texture.from(toCanvas(img));
    const n = Texture.from(makeNormalMap(img, bevel));
    d.source.scaleMode = 'nearest';
    n.source.scaleMode = 'nearest';
    return { d, n };
}
const frame = (s: Sheet, x: number, y: number, w: number, h: number): Sheet => ({
    d: new Texture({ source: s.d.source, frame: new Rectangle(x, y, w, h) }),
    n: new Texture({ source: s.n.source, frame: new Rectangle(x, y, w, h) }),
});

function buildScene(app: Application, root: Container, sheets: Record<string, Sheet>, fx: { current: Fx }, hourRef: { current: number }, seedRef: { current: number }) {
    const r = seededRand('pixel-lab');
    const scene = new Container(); // nhận tia nắng, toả sáng, mờ mô hình, chỉnh màu
    const world = new Container(); // mọi thứ bị đèn chiếu
    const glow = new Container(); // đom đóm, lửa: tự phát sáng, không bị tối đi
    const nroot = new Container(); // bản sao dùng normal map (vẽ ra RenderTexture)
    const nworld = new Container();
    world.sortableChildren = nworld.sortableChildren = true;
    nroot.addChild(nworld);
    scene.addChild(world, glow);
    root.addChild(scene);

    // ---- mặt đất: nướng sẵn thành một tấm ----
    const ground = document.createElement('canvas');
    ground.width = MAP_W * T;
    ground.height = MAP_H * T;
    const g = ground.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    const grassImg = sheets.grass.d.source.resource as CanvasImageSource;
    const dirtImg = sheets.dirt.d.source.resource as CanvasImageSource;
    const GRASS = [[16, 0], [32, 0], [16, 16], [32, 16], [16, 0], [32, 16]];
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
        const [sx, sy] = r() < 0.1 ? [0, r() < 0.5 ? 0 : 16] : GRASS[Math.floor(r() * GRASS.length)];
        g.drawImage(grassImg, sx, sy, T, T, x * T, y * T, T, T);
    }
    // ruộng 6×3 (9 mảnh viền bo của đất xới)
    const FX = 8, FY = 7, FW = 6, FH = 3;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
        const cx = x === 0 ? 16 : x === FW - 1 ? 48 : 32;
        const cy = y === 0 ? 48 : y === FH - 1 ? 80 : 64;
        g.drawImage(dirtImg, cx, cy, T, T, (FX + x) * T, (FY + y) * T, T, T);
    }
    const groundD = Texture.from(ground);
    groundD.source.scaleMode = 'nearest';
    const groundN = Texture.from(flatNormal(ground.width, ground.height));
    const gd = new Sprite(groundD), gn = new Sprite(groundN);
    gd.zIndex = gn.zIndex = -1e6;
    world.addChild(gd);
    nworld.addChild(gn);

    // ---- đồ vật: mỗi món một cặp (màu + normal), xếp lớp theo chân đứng ----
    const pairs: Pair[] = [];
    const put = (s: Sheet, x: number, y: number): Pair => {
        const p = { d: new Sprite(s.d), n: new Sprite(s.n) };
        for (const sp of [p.d, p.n]) { sp.position.set(x, y); sp.zIndex = y + sp.height; }
        world.addChild(p.d);
        nworld.addChild(p.n);
        pairs.push(p);
        return p;
    };
    const { trees, cherry, biom, plants, house, xmas, fences, campfire, fire, chick } = sheets;

    put(frame(house, 0, 0, 64, 64), 3 * T, 0.5 * T);
    put(frame(chick, 0, 0, 48, 48), 19 * T, 7 * T);
    put(frame(trees, 96, 0, 48, 48), 20 * T, -1 * T);
    put(frame(cherry, 112, 0, 48, 48), -0.5 * T, 8.5 * T);
    put(frame(cherry, 80, 16, 32, 32), 9 * T, -0.5 * T);
    put(frame(trees, 64, 16, 32, 32), 22 * T, 9 * T);
    put(frame(trees, 96, 80, 32, 32), 15.5 * T, 1.2 * T); // Cây Thương Thương
    const xmasFrames = Array.from({ length: 8 }, (_, i) => frame(xmas, i * 48, 0, 48, 64));
    const tree = put(xmasFrames[0], 12 * T, 1 * T);
    // hàng rào trước ruộng
    for (let x = 0; x < FW + 2; x++) put(frame(fences, x === 0 ? 16 : x === FW + 1 ? 48 : 32, 48, 16, 16), (FX - 1 + x) * T, (FY + FH) * T + 4);
    // cây trồng chín
    const CROPS = [2, 3, 7, 8, 9, 10, 11, 4, 5, 6];
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
        const row = CROPS[(x + y * 3) % CROPS.length];
        const col = (x + y) % 4 === 3 ? 3 : 5;
        put(frame(plants, col * 16, row * 16, 16, 16), (FX + x) * T, (FY + y) * T - 5);
    }
    // hoa, nấm, đá, bụi
    put(frame(biom, 128, 32, 16, 32), 8 * T, 3 * T);
    const DECO: [Sheet, number, number][] = [
        [frame(biom, 96, 32, 16, 16), 2, 6], [frame(biom, 112, 48, 16, 16), 6.5, 5.5], [frame(biom, 96, 48, 16, 16), 17, 6],
        [frame(biom, 112, 32, 16, 16), 14.5, 11.5], [frame(biom, 80, 48, 16, 16), 4, 11], [frame(biom, 96, 0, 16, 16), 21, 2.5],
        [frame(biom, 80, 0, 16, 16), 1, 1], [frame(biom, 128, 16, 16, 16), 18, 12], [frame(cherry, 32, 64, 16, 16), 7, 1.5],
        [frame(cherry, 16, 64, 16, 16), 1.5, 4.5], [frame(trees, 144, 16, 16, 16), 17.5, 3.5], [frame(biom, 112, 48, 16, 16), 23, 6],
    ];
    for (const [s, x, y] of DECO) put(s, x * T, y * T);
    // đống lửa
    const fireX = 16 * T, fireY = 9 * T;
    put(frame(campfire, 64, 32, 16, 16), fireX, fireY);
    const fireFrames = Array.from({ length: 16 }, (_, i) => new Texture({ source: fire.d.source, frame: new Rectangle(i * 16, 0, 16, 16) }));
    const flame = new Sprite(fireFrames[0]);
    flame.position.set(fireX, fireY - 7);
    glow.addChild(flame);

    // ---- sinh vật sinh bằng code ----
    const critters = new Container();
    critters.zIndex = 1e6;
    world.addChild(critters);
    const tweens: gsap.core.Animation[] = [];
    const spawnCritters = () => {
        tweens.forEach((t) => t.kill());
        tweens.length = 0;
        critters.removeChildren().forEach((c) => c.destroy());
        const rr = seededRand(`critters-${seedRef.current}`);
        for (let i = 0; i < 6; i++) {
            const t = Texture.from(butterfly(seedRef.current * 10 + i));
            t.source.scaleMode = 'nearest';
            const b = new Sprite(t);
            b.anchor.set(0.5);
            b.position.set(rr() * MAP_W * T, rr() * MAP_H * T);
            critters.addChild(b);
            tweens.push(gsap.to(b.scale, { x: 0.25, duration: 0.12 + rr() * 0.08, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
            const fly = () => {
                const t2 = gsap.to(b, { x: rr() * MAP_W * T, y: rr() * MAP_H * T, duration: 4 + rr() * 4, ease: 'sine.inOut', onComplete: fly });
                tweens.push(t2);
            };
            fly();
            tweens.push(gsap.to(b, { y: '-=3', duration: 0.5, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
        }
        for (let i = 0; i < 5; i++) {
            const t = Texture.from(bug(seedRef.current * 7 + i + 1));
            t.source.scaleMode = 'nearest';
            const b = new Sprite(t);
            b.anchor.set(0.5, 1);
            b.position.set((FX + rr() * FW) * T, (FY + 0.5 + rr() * FH) * T);
            critters.addChild(b);
            const crawl = () => {
                const nx = (FX + rr() * FW) * T;
                b.scale.x = nx < b.x ? -1 : 1;
                tweens.push(gsap.to(b, { x: nx, y: (FY + 0.5 + rr() * FH) * T, duration: 6 + rr() * 6, ease: 'none', delay: rr() * 2, onComplete: crawl }));
            };
            crawl();
        }
    };
    spawnCritters();

    // đom đóm
    const flies: Graphics[] = [];
    for (let i = 0; i < 26; i++) {
        const f = new Graphics().circle(0, 0, 0.8).fill(0xfff3a0);
        f.position.set(r() * MAP_W * T, r() * MAP_H * T);
        glow.addChild(f);
        flies.push(f);
        tweens.push(gsap.to(f, { x: `+=${(r() - 0.5) * 60}`, y: `+=${(r() - 0.5) * 40}`, duration: 3 + r() * 4, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    }

    // ---- bộ lọc ----
    let rt = RenderTexture.create({ width: app.screen.width, height: app.screen.height, resolution: app.renderer.resolution });
    const light = new NormalLightFilter(rt);
    const grade = new AdjustmentFilter({ saturation: 1.1, contrast: 1.06, gamma: 1 });
    const bloom = new AdvancedBloomFilter({ threshold: 0.55, bloomScale: 1, brightness: 1, blur: 6, quality: 6 });
    const rays = new GodrayFilter({ angle: 25, gain: 0.45, lacunarity: 2.6, parallel: true, time: 0, alpha: 0.6 });
    const tilt = new TiltShift();
    world.filters = [light];
    scene.filters = [grade, bloom, rays, tilt];

    // ---- khung hình, camera ----
    // Pixi tự đổi cỡ canvas theo cửa sổ (sau sự kiện resize) → mỗi khung hình so cỡ màn hình, đổi thì bố trí lại
    let S = 3, lastW = 0, lastH = 0;
    const layout = () => {
        const W = app.screen.width, H = app.screen.height;
        lastW = W;
        lastH = H;
        S = Math.max(2, Math.ceil(Math.max(W / (MAP_W * T), H / (MAP_H * T)))); // phủ kín màn hình, phóng số nguyên cho pixel sắc
        const ox = Math.round((W - MAP_W * T * S) / 2), oy = Math.round((H - MAP_H * T * S) / 2);
        for (const c of [world, nworld, glow]) { c.scale.set(S); c.position.set(ox, oy); }
        world.filterArea = new Rectangle(0, 0, W, H);
        if (rt.width !== W || rt.height !== H) {
            rt.destroy(true);
            rt = RenderTexture.create({ width: W, height: H, resolution: app.renderer.resolution });
            light.normal = rt;
        }
        tilt.set({ focus: H * 0.5, range: H * 0.16, fade: H * 0.34, blur: Math.max(3, S * 1.4) });
    };
    layout();

    // ---- mỗi khung hình ----
    let t = 0, lastSeed = seedRef.current;
    const toScreen = (x: number, y: number) => ({ x: world.x + x * S, y: world.y + y * S });
    const tick = () => {
        t += gsap.ticker.deltaRatio() / 60;
        if (app.screen.width !== lastW || app.screen.height !== lastH) layout();
        if (seedRef.current !== lastSeed) { lastSeed = seedRef.current; spawnCritters(); }
        const k = sky(hourRef.current);
        const f = fx.current;

        // khung hình động
        const xf = xmasFrames[Math.floor(t * 4) % xmasFrames.length];
        tree.d.texture = xf.d;
        tree.n.texture = xf.n;
        flame.texture = fireFrames[Math.floor(t * 12) % fireFrames.length];
        flame.alpha = 0.6 + k.lamp * 0.4;

        // sinh vật theo giờ
        critters.children.forEach((c, i) => { c.alpha = i < 6 ? 1 - k.lamp : 1 - k.lamp * 0.6; });
        flies.forEach((fl, i) => { fl.alpha = k.lamp * (0.45 + 0.55 * Math.sin(t * 2.2 + i * 1.7) ** 2); });

        // đèn: cửa sổ nhà, đống lửa, cây thông, Cây Thương Thương
        const flick = 0.85 + Math.sin(t * 13) * 0.06 + Math.sin(t * 7.3) * 0.05;
        const tw = 0.8 + Math.sin(t * 3) * 0.2;
        const lamps: PointLight[] = [
            { ...toScreen(3 * T + 24, 0.5 * T + 46), radius: 56 * S, intensity: 0.95 * k.lamp, color: [1, 0.78, 0.45] },
            { ...toScreen(fireX + 8, fireY + 4), radius: 64 * S, intensity: (0.9 * k.lamp + 0.08) * flick, color: [1, 0.6, 0.3] },
            { ...toScreen(12 * T + 24, 1 * T + 36), radius: 44 * S, intensity: 0.7 * k.lamp * tw, color: [1, 0.85, 0.55] },
            { ...toScreen(15.5 * T + 16, 1.2 * T + 14), radius: 36 * S, intensity: 0.6 * k.lamp, color: [1, 0.5, 0.7] },
        ];

        light.enabled = f.light;
        light.update({
            screen: [app.screen.width, app.screen.height],
            ambient: k.amb as [number, number, number],
            sunDir: k.dir as [number, number, number],
            sunColor: k.sun as [number, number, number],
            lights: lamps,
        });
        if (f.light || f.normals) app.renderer.render({ container: nroot, target: rt, clear: true, clearColor: [0, 0, 0, 0] });

        grade.enabled = f.grade;
        grade.saturation = k.sat;
        bloom.enabled = f.bloom;
        bloom.bloomScale = k.bloom * 0.55;
        bloom.threshold = 0.78 - k.lamp * 0.12;
        rays.enabled = f.rays && k.rays > 0.03;
        rays.alpha = k.rays;
        rays.time = t * 0.4;
        rays.angle = k.dir[0] < 0 ? 28 : -28;
        tilt.enabled = f.tilt;
    };
    // nút "Xem normal map": hiện tấm normal đè lên cả cảnh để kiểm tra
    const peek = new Sprite(rt);
    root.addChild(peek);
    const tickAll = () => { tick(); peek.visible = fx.current.normals; peek.texture = rt; };
    app.ticker.add(tickAll);

    return () => {
        app.ticker.remove(tickAll);
        tweens.forEach((tw) => tw.kill());
        flies.forEach((fl) => gsap.killTweensOf(fl));
        nroot.destroy({ children: true });
        rt.destroy(true);
    };
}

export default function PixelLab() {
    const params = new URLSearchParams(window.location.search);
    const [hour, setHour] = useState(() => Number(params.get('hour') ?? 17.5));
    const [run, setRun] = useState(false);
    // ?off=tilt,rays → tắt sẵn vài hiệu ứng (để so sánh)
    const off = (params.get('off') ?? '').split(',');
    const [fx, setFx] = useState<Fx>(() => ({
        light: !off.includes('light'), rays: !off.includes('rays'), bloom: !off.includes('bloom'),
        tilt: !off.includes('tilt'), grade: !off.includes('grade'), normals: params.has('normals'),
    }));
    const [seed, setSeed] = useState(1);
    const hourRef = useRef(hour), fxRef = useRef(fx), seedRef = useRef(seed);
    hourRef.current = hour;
    fxRef.current = fx;
    seedRef.current = seed;

    usePixiScene((app, root) => {
        let alive = true;
        let cleanup: (() => void) | undefined;
        const files: Record<string, [string, number]> = {
            grass: ['grass.png', 2], dirt: ['dirt.png', 2], fences: ['fences.png', 3], biom: ['biom.png', 3], plants: ['plants.png', 3],
            trees: ['trees.png', 5], cherry: ['cherry.png', 5], house: ['house.png', 5], xmas: ['xmas.png', 5],
            campfire: ['campfire.png', 3], fire: ['fire.png', 2], chick: ['chicken-house.png', 4],
        };
        Promise.all(Object.entries(files).map(async ([k, [f, b]]) => [k, await loadSheet(f, b)] as const)).then((list) => {
            if (!alive) return;
            cleanup = buildScene(app, root, Object.fromEntries(list), fxRef, hourRef, seedRef);
        });
        return () => { alive = false; cleanup?.(); };
    });

    useEffect(() => {
        if (!run) return;
        const tick = () => setHour((h) => (h + gsap.ticker.deltaRatio() / 60 / 2) % 24);
        gsap.ticker.add(tick);
        return () => gsap.ticker.remove(tick);
    }, [run]);

    const toggle = (k: keyof Fx) => setFx((f) => ({ ...f, [k]: !f[k] }));
    const hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
    return (
        <div className="px-lab interactive">
            <label className="px-lab-hour">
                <span>{LAB.hour} <b>{String(hh).padStart(2, '0')}:{String(mm).padStart(2, '0')}</b></span>
                <input type="range" min={0} max={23.99} step={0.05} value={hour} onChange={(e) => setHour(Number(e.target.value))} />
            </label>
            <div className="px-lab-row">
                <button className={run ? 'on' : ''} onClick={() => setRun(!run)}>{LAB.run}</button>
                {(['light', 'rays', 'bloom', 'tilt', 'grade', 'normals'] as const).map((k) => (
                    <button key={k} className={fx[k] ? 'on' : ''} onClick={() => toggle(k)}>{LAB[k]}</button>
                ))}
                <button onClick={() => setSeed((s) => s + 1)}>{LAB.seed}</button>
            </div>
        </div>
    );
}
