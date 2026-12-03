import { bake, tex } from '../../core/pixi/art';

// Hình nền cho ảnh polaroid nông trại ở trang home (world.ts): bầu trời và mây.
// Cảnh nông trại thật dùng pixel art (pixel/assets.ts), không cần mấy hình này.
export function ensureSceneArt() {
    try { tex('fm-sky-day'); return; } catch { /* vẽ lần đầu */ }
    bake('fm-sky-day', 4, 512, (ctx) => {
        const g = ctx.createLinearGradient(0, 0, 0, 512);
        g.addColorStop(0, '#6fc0ff'); g.addColorStop(0.55, '#a8dcff'); g.addColorStop(1, '#e6f7ff');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 4, 512);
    }, 1);
    bake('fm-cloud', 220, 110, (ctx) => {
        const puffs: [number, number, number][] = [[50, 70, 32], [90, 48, 42], [140, 52, 38], [175, 72, 28], [110, 78, 36], [70, 82, 26]];
        ctx.beginPath();
        for (const [x, y, r] of puffs) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
        const g = ctx.createLinearGradient(0, 10, 0, 110);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#f7fbff'); g.addColorStop(1, '#dcebfa');
        ctx.fillStyle = g;
        ctx.fill();
    });
}
