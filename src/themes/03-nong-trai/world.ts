import { Container, Sprite, Texture } from 'pixi.js';
import type { Metrics } from '../../core/metrics';
import type { NightSky } from '../../core/pixi/sky';
import type { ThemeWorld } from '../index';
import { chick, chicken } from './pixel/art';
import { loadDioramaArt, paintDiorama, paintSky, pixelCloud } from './pixel/diorama';

// "Thế giới" của theme nông trại ở trang home (hiện dần khi rê chuột vào ảnh polaroid).
// Cùng phong cách pixel với game (sprite Sprout Lands + sprite tự vẽ): trời, đồi, ruộng, nhà mái hồng,
// Cây Thương Thương đúng mùa và đúng số trái tim bé đã hái, Gà Bông, gà mái. Phóng số nguyên cho pixel sắc nét.
export function farmWorld(m: Metrics, sky: NightSky): ThemeWorld {
    const { W, H } = m;
    const root = new Container();
    sky.front.addChild(root); // trên cùng các tầng trời → che hẳn trời đêm

    const s = Math.max(2, Math.round(Math.min(W, H) / 220)); // 1 điểm ảnh = s điểm màn hình
    const cw = Math.ceil(W / s) + 2, ch = Math.ceil(H / s) + 2;
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d')!;
    paintSky(ctx, cw, ch, ch); // vẽ trời ngay (chưa cần ảnh), cảnh đầy đủ vẽ sau
    const texture = Texture.from(canvas);
    texture.source.scaleMode = 'nearest';
    const bg = new Sprite(texture);
    bg.scale.set(s);
    bg.position.set(-s, -s);
    root.addChild(bg);

    // mây trôi (toạ độ làm tròn theo điểm ảnh → không nhoè)
    const clouds: { s: Sprite; x: number; speed: number }[] = [];
    for (let i = 0; i < 4; i++) {
        const t = Texture.from(pixelCloud(i + 1));
        t.source.scaleMode = 'nearest';
        const c = new Sprite(t);
        c.scale.set(s);
        const x = Math.random() * cw;
        c.position.set(Math.round(x) * s, Math.round(ch * (0.06 + i * 0.07)) * s);
        root.addChild(c);
        clouds.push({ s: c, x, speed: 1.5 + Math.random() * 2 });
    }

    // Gà Bông nhún nhảy, gà mái mổ thóc (đổi khung hình, không xoay → giữ pixel sắc)
    const life: { sp: Sprite; frames: Texture[]; every: number; t: number; k: number }[] = [];
    let alive = true;
    let artRequested = false;
    const loadArt = () => {
        if (artRequested) return;
        artRequested = true;
        clearTimeout(artTimer);
        loadDioramaArt().then((img) => {
            if (!alive) return;
            // vẽ cảnh không kèm Gà Bông / gà mái tĩnh: hai bạn ấy là sprite động bên dưới
            paintDiorama(ctx, cw, ch, img, { noCritters: true });
            texture.source.update();
            const g = paintDioramaCritters(cw, ch);
            for (const c of g) {
                const frames = c.frames.map((f) => { const t = Texture.from(f); t.source.scaleMode = 'nearest'; return t; });
                const sp = new Sprite(frames[0]);
                sp.anchor.set(0.5, 1);
                sp.scale.set(s);
                sp.position.set((Math.round(c.x) - 1) * s, (Math.round(c.y) - 1) * s);
                root.addChild(sp);
                life.push({ sp, frames, every: c.every, t: Math.random() * c.every, k: 0 });
            }
        }).catch(() => { /* thiếu ảnh: giữ bầu trời */ });
    };
    // Đợi hoạt ảnh mở đầu của home chạy xong rồi mới vẽ (đỡ khựng trên điện thoại) — trừ khi bé rê / chạm vào ảnh sớm hơn.
    const artTimer = window.setTimeout(loadArt, 2000);

    return {
        setVisibility: (a) => { root.alpha = a; root.visible = a > 0.001; if (a > 0) loadArt(); },
        update: (dt) => {
            const sec = dt / 1000;
            for (const c of clouds) {
                c.x += c.speed * sec;
                if (c.x > cw + 4) c.x = -40;
                c.s.x = Math.round(c.x) * s;
            }
            for (const l of life) {
                l.t += sec;
                if (l.t >= l.every) { l.t = 0; l.k = (l.k + 1) % l.frames.length; l.sp.texture = l.frames[l.k]; }
            }
        },
        destroy: () => { alive = false; clearTimeout(artTimer); root.destroy({ children: true }); },
    };
}

// Vị trí Gà Bông / gà mái khớp với paintDiorama (bản đầy đủ)
function paintDioramaCritters(w: number, h: number) {
    const groundY = Math.round(h - Math.min(64, h * 0.32));
    const base = groundY + 28;
    const houseX = w * 0.18, fieldX = w * 0.5 - 48;
    return [
        { frames: [chick('stand'), chick('walk')], x: houseX + 30, y: base + 6, every: 0.35 },
        { frames: [chicken('stand'), chicken('eat'), chicken('stand'), chicken('stand')], x: fieldX + 3 * 32 + 14, y: h - 8, every: 0.5 },
    ];
}
