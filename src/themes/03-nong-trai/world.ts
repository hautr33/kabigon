import gsap from 'gsap';
import { Container, Graphics, Sprite } from 'pixi.js';
import type { Metrics } from '../../core/metrics';
import { tex } from '../../core/pixi/art';
import type { NightSky } from '../../core/pixi/sky';
import type { ThemeWorld } from '../index';
import { ensureSceneArt } from './FarmScene';
import { ensureFarmArt, fsprite } from './textures';

// "Thế giới" của theme nông trại ở trang home (hiện dần khi rê chuột vào ảnh polaroid):
// trời xanh nắng đẹp phủ lên trời đêm, đồi xanh, luống rau, ngôi nhà mái hồng, Cây Thương Thương, cối xay gió.
export function farmWorld(m: Metrics, sky: NightSky): ThemeWorld {
    ensureSceneArt();
    const { W, H, u } = m;
    const root = new Container();
    sky.front.addChild(root); // trên cùng các tầng trời → che hẳn trời đêm
    const pad = 80 * u;

    const bg = new Sprite(tex('fm-sky-day'));
    bg.width = W + pad * 2;
    bg.height = H + pad * 2;
    bg.position.set(-pad, -pad);
    root.addChild(bg);

    const sunX = W * 0.86, sunY = H * 0.15;
    const sunGlow = new Sprite(tex('soft-glow'));
    sunGlow.anchor.set(0.5); sunGlow.tint = 0xfff1b8; sunGlow.alpha = 0.9;
    sunGlow.position.set(sunX, sunY); sunGlow.scale.set((230 * u) / 128);
    const sun = new Graphics().circle(0, 0, 36 * u).fill(0xfff6c9).circle(0, 0, 27 * u).fill(0xffe57a);
    sun.position.set(sunX, sunY);
    root.addChild(sunGlow, sun);

    const clouds: { s: Sprite; speed: number }[] = [];
    for (let i = 0; i < 6; i++) {
        const s = new Sprite(tex('fm-cloud'));
        s.anchor.set(0.5);
        s.scale.set((0.45 + Math.random() * 0.55) * u);
        s.position.set(Math.random() * W, H * (0.06 + Math.random() * 0.34));
        root.addChild(s);
        clouds.push({ s, speed: (6 + Math.random() * 10) * u });
    }

    // đồi xanh 3 lớp
    const hill = (base: number, amp: number, f: number, ph: number, color: number, rim: number) => {
        const g = new Graphics();
        const y = (x: number) => base + Math.sin((x * f) / u + ph) * amp + Math.sin((x * f * 2.6) / u + ph * 2) * amp * 0.35;
        const pts: number[] = [-pad, H + pad];
        for (let x = -pad; x <= W + pad; x += 8) pts.push(x, y(x));
        pts.push(W + pad, H + pad);
        g.poly(pts, true).fill(color);
        g.moveTo(-pad, y(-pad));
        for (let x = -pad; x <= W + pad; x += 8) g.lineTo(x, y(x));
        g.stroke({ width: 3 * u, color: rim, alpha: 0.9 });
        root.addChild(g);
        return y;
    };
    hill(H - 210 * u, 26 * u, 0.0028, 0.8, 0xcfeab4, 0xe4f5d3);
    hill(H - 150 * u, 20 * u, 0.0038, 2.4, 0xbae29a, 0xd6f0bf);
    const ground = hill(H - 92 * u, 12 * u, 0.0047, 4.1, 0xa9db74, 0xc6ea98);

    // luống rau chéo ở chân đồi
    const rows = new Graphics();
    for (let r = 0; r < 5; r++) {
        const y0 = H - 40 * u + r * 16 * u;
        rows.moveTo(W * 0.3 - r * 30 * u, y0).lineTo(W * 0.7 - r * 30 * u, y0 - 46 * u);
    }
    rows.stroke({ width: 10 * u, color: 0xb47a4a, cap: 'round' });
    for (let r = 0; r < 5; r++) {
        for (let k = 0; k < 9; k++) {
            const t = k / 8;
            const x = W * 0.3 - r * 30 * u + (W * 0.4) * t, y = H - 40 * u + r * 16 * u - 46 * u * t - 7 * u;
            rows.circle(x, y, 5 * u).fill(0x7cc24f).stroke({ width: 1.6 * u, color: 0x4a3322 });
            if (k % 2) rows.circle(x + 2 * u, y + 3 * u, 3.2 * u).fill(r % 2 ? 0xff5f7e : 0xff9437).stroke({ width: 1.2 * u, color: 0x4a3322 });
        }
    }
    root.addChild(rows);

    // nhà cửa, cây (vẽ xong texture mới gắn vào). Đợi hoạt ảnh mở đầu của home chạy xong rồi mới vẽ
    // (đỡ khựng trên điện thoại) — trừ khi bé rê / chạm vào ảnh nông trại sớm hơn.
    let alive = true;
    const tweens: gsap.core.Animation[] = [];
    let blades: Sprite | null = null;
    let mascot: Sprite | null = null;
    let artRequested = false;
    const loadArt = () => {
        if (artRequested) return;
        artRequested = true;
        clearTimeout(artTimer);
        ensureFarmArt().then(placeArt);
    };
    const artTimer = window.setTimeout(loadArt, 2000);
    const placeArt = () => {
        if (!alive) return;
        const place = (key: string, x: number, s: number, flip = false, dy = 0) => {
            const sp = fsprite(key);
            sp.position.set(x, ground(x) + dy);
            sp.scale.set(s * (flip ? -1 : 1), s);
            root.addChild(sp);
            return sp;
        };
        const wm = place('windmill', W * 0.7, 0.5 * u, false, -60 * u);
        blades = fsprite('windmill-blades');
        blades.position.set(wm.x, wm.y - 164 * 0.5 * u);
        blades.scale.set(0.5 * u);
        root.addChild(blades);
        place('tree-round-1', W * 0.04, 0.8 * u, false, 6 * u);
        place('house', W * 0.15, 0.62 * u, false, 18 * u);
        place('tree-apple', W * 0.97, 0.8 * u, true, 10 * u);
        place('tree-bloom', W * 0.87, 0.55 * u, false, 20 * u);
        place('bush-flower', W * 0.26, 0.7 * u, false, 30 * u);
        mascot = place('mascot', W * 0.24, 0.36 * u, false, 40 * u);
        tweens.push(gsap.to(mascot, { y: mascot.y - 6 * u, duration: 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
        const chick = place('animal-chicken', W * 0.8, 0.8 * u, true, 44 * u);
        tweens.push(gsap.to(chick, { rotation: -0.15, duration: 0.25, ease: 'sine.inOut', yoyo: true, repeat: -1, repeatDelay: 1.2 }));
    };

    tweens.push(gsap.to(sunGlow.scale, { x: sunGlow.scale.x * 1.1, y: sunGlow.scale.y * 1.1, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 }));

    return {
        setVisibility: (a) => { root.alpha = a; root.visible = a > 0.001; if (a > 0) loadArt(); },
        update: (dt) => {
            for (const c of clouds) {
                c.s.x += c.speed * (dt / 1000);
                if (c.s.x - c.s.width / 2 > W + pad) c.s.x = -pad - c.s.width / 2;
            }
            if (blades) blades.rotation += (dt / 1000) * 0.8;
        },
        destroy: () => { alive = false; clearTimeout(artTimer); tweens.forEach((t) => t.kill()); root.destroy({ children: true }); },
    };
}
