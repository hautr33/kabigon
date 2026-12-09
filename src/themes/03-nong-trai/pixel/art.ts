// Sprite pixel tự vẽ bằng code cho những thứ bộ Sprout Lands không có (vật nuôi, sạp hàng, cối xay gió, đồ trang trí...).
// Vẽ bằng khối màu (chấm, hình chữ nhật, elip), rồi tự viền: điểm trong suốt sát mép → màu viền tối pha từ màu bên cạnh
// (giống cách Sprout Lands viền màu chứ không viền đen). Bảng màu bám theo tông pastel của Sprout Lands.
//
// Muốn chỉnh tay: xuất canvas ra PNG (DevTools: `__pxDump('cow')`), sửa trong Pixelorama rồi thay bằng file trong public/assets/pixel.

type RGBA = [number, number, number, number];
const hex = (h: string): RGBA => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), 255];
const INK: RGBA = hex('#4b3540');

export class Pix {
    readonly data: (RGBA | null)[];
    constructor(readonly w: number, readonly h: number) { this.data = new Array(w * h).fill(null); }
    dot(x: number, y: number, c: string | RGBA) {
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
        this.data[y * this.w + x] = typeof c === 'string' ? hex(c) : c;
        return this;
    }
    clear(x: number, y: number) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[y * this.w + x] = null; return this; }
    rect(x: number, y: number, w: number, h: number, c: string) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(x + i, y + j, c); return this; }
    /** hình chữ nhật bo góc 1 điểm */
    box(x: number, y: number, w: number, h: number, c: string) { this.rect(x + 1, y, w - 2, h, c); this.rect(x, y + 1, w, h - 2, c); return this; }
    ell(cx: number, cy: number, rx: number, ry: number, c: string) {
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
            const dx = (x - cx) / (rx + 0.35), dy = (y - cy) / (ry + 0.35);
            if (dx * dx + dy * dy <= 1) this.dot(x, y, c);
        }
        return this;
    }
    line(x0: number, y0: number, x1: number, y1: number, c: string) {
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
        for (let k = 0; k <= n; k++) this.dot(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, c);
        return this;
    }
    /** vẽ theo chuỗi: mỗi ký tự là một điểm, '.' là trống */
    rows(x: number, y: number, lines: string[], pal: Record<string, string>) {
        lines.forEach((ln, j) => [...ln].forEach((ch, i) => { if (pal[ch]) this.dot(x + i, y + j, pal[ch]); }));
        return this;
    }
    /** viền màu: điểm trống sát một điểm có màu → màu đó pha tối */
    outline(strength = 0.62) {
        const add: [number, RGBA][] = [];
        for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
            if (this.data[y * this.w + x]) continue;
            let near: RGBA | null = null;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const nx = x + dx, ny = y + dy;
                if (nx < 0 || ny < 0 || nx >= this.w || ny >= this.h) continue;
                const c = this.data[ny * this.w + nx];
                if (c && c[3] === 255) { near = c; break; }
            }
            if (near) add.push([y * this.w + x, [0, 1, 2].map((k) => Math.round(near![k] * (1 - strength) + INK[k] * strength)).concat(255) as RGBA]);
        }
        for (const [i, c] of add) this.data[i] = c;
        return this;
    }
    canvas(): HTMLCanvasElement {
        const c = document.createElement('canvas');
        c.width = this.w;
        c.height = this.h;
        const ctx = c.getContext('2d')!;
        const img = ctx.createImageData(this.w, this.h);
        this.data.forEach((p, i) => { if (p) img.data.set(p, i * 4); });
        ctx.putImageData(img, 0, 0);
        return c;
    }
}

export const px = (w: number, h: number, draw: (p: Pix) => void, outline = true) => {
    const p = new Pix(w, h);
    draw(p);
    if (outline) p.outline();
    return p.canvas();
};

// Bảng màu chung
const C = {
    white: '#fffaf0', cream: '#f6ead2', shade: '#e2d3bd', ink: '#4b3540',
    red: '#e8584f', pink: '#f4a0b5', pinkD: '#e07a98', orange: '#f2a33a', yellow: '#ffd765', yellowD: '#f0b84a',
    brown: '#b7805a', brownD: '#8f5d43', brownL: '#d9a878', wood: '#c98e5f', woodD: '#9c6542', woodL: '#e3b583',
    green: '#8fc26a', greenD: '#6b9e52', greenL: '#b8de8e', grey: '#a9a3ad', greyD: '#7d7684', blue: '#8fc7e8', blueD: '#5f98c2',
    teal: '#7fb7b4', tealD: '#5c9290', purple: '#a98fd6',
};

// =====================================================================
// Vật nuôi
// =====================================================================
export type Frame = 'stand' | 'walk' | 'eat';

export function chicken(f: Frame) {
    return px(18, 17, (p) => {
        const hy = f === 'eat' ? 5 : 0, hx = f === 'eat' ? 1 : 0;
        // đuôi
        p.ell(3.5, 7, 1.6, 2.6, C.white).dot(2, 4, C.white).dot(3, 4, C.shade);
        // thân
        p.ell(8, 9.5, 5, 3.8, C.white);
        p.ell(7.5, 10.5, 3.6, 2, C.shade).ell(7, 10, 2.6, 1.3, C.white);
        p.rect(4, 12, 8, 1, C.shade);
        p.line(5, 10, 7, 11, '#e9d6c9').dot(9, 10, '#fffdf4').dot(8, 8, '#fffdf4');
        // cổ + đầu
        if (!hy) p.rect(11, 5, 3, 4, C.white);
        p.ell(12.5 + hx, 4 + hy, 2.6, 2.6, C.white);
        p.dot(11 + hx, 1 + hy, C.red).dot(12 + hx, 0 + hy, C.red).dot(12 + hx, 1 + hy, C.red).dot(13 + hx, 1 + hy, C.red).dot(14 + hx, 2 + hy, C.red);
        p.dot(16 + hx, 4 + hy, C.orange).dot(16 + hx, 5 + hy, C.yellowD).dot(15 + hx, 5 + hy, C.orange);
        p.dot(14 + hx, 6 + hy, C.red).dot(14 + hx, 7 + hy, C.red);
        p.dot(13 + hx, 3 + hy, C.ink);
        // chân
        if (f === 'walk') { p.line(6, 13, 5, 15, C.orange).dot(4, 15, C.orange); p.line(10, 13, 11, 15, C.orange).dot(12, 15, C.orange); }
        else { p.rect(6, 13, 1, 3, C.orange).dot(5, 15, C.orange); p.rect(10, 13, 1, 3, C.orange).dot(11, 15, C.orange); }
    });
}

export function cow(f: Frame) {
    return px(30, 22, (p) => {
        const W = C.white, K = '#5b4a52', P = '#f1a7a7', H = '#efe2b8';
        const hy = f === 'eat' ? 4 : 0;
        // đuôi
        p.line(4, 7, 2, 12, W).ell(2, 13, 1, 1.2, K);
        // thân
        p.box(4, 5, 18, 10, W);
        p.rect(5, 13, 16, 2, C.shade);
        // đốm
        p.ell(9, 8, 2.6, 2, K).dot(12, 7, K).ell(16, 11, 2.2, 1.5, K).dot(6, 11, K).dot(6, 12, K);
        // chân
        const legs = f === 'walk' ? [[5, 1], [9, 0], [15, 1], [19, 0]] : [[5, 0], [9, 0], [15, 0], [19, 0]];
        for (const [x, d] of legs) { p.rect(x, 15, 2, 4 - d, W).rect(x, 19 - d, 2, 1, K); }
        // đầu
        p.box(21, 3 + hy, 7, 8, W);
        p.rect(21, 3 + hy, 2, 3, K);
        p.box(22, 9 + hy, 7, 4, P);
        p.dot(24, 10 + hy, '#c97b7b').dot(27, 10 + hy, '#c97b7b');
        p.dot(25, 6 + hy, C.ink).dot(25, 5 + hy, '#ffffff');
        // sừng, tai
        p.dot(22, 1 + hy, H).dot(22, 2 + hy, H).dot(27, 1 + hy, H).dot(27, 2 + hy, H);
        p.rect(19, 4 + hy, 2, 2, W).dot(28, 5 + hy, W).dot(29, 5 + hy, W);
        // chuông
        p.rect(22, 13 + hy, 2, 2, C.yellow).dot(23, 15 + hy, C.yellowD);
        p.rect(8, 6, 3, 1, '#7b6b75').rect(15, 10, 3, 1, '#7b6b75').dot(22, 13 + hy, '#fff2ae');
    });
}

export function sheep(f: Frame) {
    return px(24, 19, (p) => {
        const W = '#fbf6ea', S = '#e6dccb', F = '#6f6170', hy = f === 'eat' ? 3 : 0;
        // chân
        const legs = f === 'walk' ? [[5, 1], [8, 0], [13, 1], [16, 0]] : [[5, 0], [8, 0], [13, 0], [16, 0]];
        for (const [x, d] of legs) p.rect(x, 13, 2, 4 - d, F);
        // lông xù: nhiều cục tròn
        for (const [x, y, r] of [[6, 7, 3.4], [10, 5, 3.6], [14, 6, 3.4], [16, 9, 3], [11, 10, 3.6], [6, 10, 3], [4, 8, 2.4]] as const) p.ell(x, y, r, r * 0.9, W);
        for (const [x, y] of [[6, 11], [10, 12], [14, 12], [16, 11], [8, 12], [12, 13]] as const) p.dot(x, y, S);
        p.dot(9, 3, '#ffffff').dot(13, 4, '#ffffff').dot(5, 6, '#ffffff');
        for (const [x, y] of [[6, 7], [11, 6], [14, 8], [9, 10]]) p.rows(x - 1, y, ['ss.', '..s'], { s: '#ede1d3' });
        // đầu
        p.ell(19.5, 6 + hy, 2.6, 3, F);
        p.ell(18.5, 3.5 + hy, 2.2, 1.6, W);
        p.dot(17, 6 + hy, F).dot(16, 6 + hy, F);
        p.dot(20, 6 + hy, '#ffffff').dot(21, 6 + hy, C.ink);
        p.dot(22, 8 + hy, '#e9a0a8');
    });
}

/** Gà Bông (linh vật) */
export function chick(f: Frame) {
    return px(14, 13, (p) => {
        const Y = '#ffe27a', D = '#f5c64a';
        const b = f === 'walk' ? 1 : 0;
        p.ell(7, 7 - b, 5, 4.6, Y);
        p.ell(5, 8 - b, 2, 1.6, D);
        p.rect(5, 4 - b, 3, 1, '#fff2a0').dot(4, 5 - b, '#fff2a0').dot(6, 9 - b, '#eaa846');
        p.dot(9, 5 - b, C.ink).dot(5, 5 - b, C.ink);
        p.dot(7, 7 - b, C.orange).dot(8, 7 - b, C.orange);
        p.dot(4, 7 - b, '#f7a6a6').dot(10, 7 - b, '#f7a6a6');
        p.dot(7, 2 - b, Y).dot(8, 1 - b, Y);
        p.rect(5, 12, 1, 1, C.orange).rect(9, 12, 1, 1, C.orange);
    });
}

// ---------------- Bé Corgi (chibi): đầu to, mắt long lanh, má hồng, ngực lông trắng, đuôi cụt ----------------
// Khung 26×21 (đã chừa 1 điểm cho viền), chân chạm đáy ở y = 19. Mặt quay phải; FarmScene lật scale.x khi đi trái.
export const CORGI_POSES = [
    'stand', 'breathe', 'walk1', 'walk2', 'walk3', 'walk4', 'run1', 'run2', 'sit', 'wag1', 'wag2',
    'sniff', 'bark', 'bow', 'jump', 'sleep', 'wake', 'eat1', 'eat2', 'pet',
] as const;
export type CorgiPose = (typeof CORGI_POSES)[number];

type Eyes = 'open' | 'happy' | 'closed' | 'wink';
type Mouth = 'smile' | 'open' | 'none';
const CO = { O: '#f0a35c', D: '#d9874a', W: '#fffaf0', P: '#f7b9a8', B: '#ffadbd', T: '#ff8fa3', M: '#c0505a' };

function corgiHead(p: Pix, dx: number, dy: number, eyes: Eyes, mouth: Mouth, ears: 'up' | 'flop', lion: boolean) {
    const { O, W, P, B, T, M } = CO;
    // tai to dựng đứng, lòng tai hồng (cụp xuống khi được xoa / đang ngủ)
    if (ears === 'up') {
        p.rect(15 + dx, 2 + dy, 2, 3, O).dot(16 + dx, 1 + dy, O).dot(16 + dx, 3 + dy, P).dot(16 + dx, 4 + dy, P);
        p.rect(21 + dx, 2 + dy, 2, 3, O).dot(22 + dx, 1 + dy, O).dot(21 + dx, 3 + dy, P).dot(21 + dx, 4 + dy, P);
    } else {
        p.rect(14 + dx, 4 + dy, 3, 2, O).dot(15 + dx, 5 + dy, P);
        p.rect(22 + dx, 4 + dy, 3, 2, O).dot(23 + dx, 5 + dy, P);
    }
    p.ell(19.5 + dx, 8.5 + dy, 4.6, 4, O);
    p.rect(19 + dx, 5 + dy, 1, 3, W); // vệt trắng giữa trán
    p.ell(21.5 + dx, 10.5 + dy, 2.6, 1.6, W); // mõm trắng
    p.dot(24 + dx, 9 + dy, C.ink); // mũi
    // mắt 2×2 có đốm sáng
    for (const ex of [16, 21]) {
        const x = ex + dx, y = 7 + dy;
        if (eyes === 'open' || (eyes === 'wink' && ex === 21)) p.rect(x, y, 2, 2, C.ink).dot(x, y, '#ffffff');
        else if (eyes === 'happy') p.dot(x, y + 1, C.ink).dot(x + 1, y, C.ink).dot(x + 2, y + 1, C.ink);
        else p.line(x, y + 1, x + 1, y + 1, C.ink);
    }
    p.rect(16 + dx, 10 + dy, 2, 1, B); // má hồng
    if (mouth === 'smile') p.dot(22 + dx, 11 + dy, C.ink);
    else if (mouth === 'open') p.rect(21 + dx, 11 + dy, 2, 1, M).dot(22 + dx, 12 + dy, T);
    if (lion) {
        // mũ lân: đỏ viền vàng, mắt lân, tua trắng sau gáy
        p.rect(14 + dx, 2 + dy, 11, 3, '#e8584f').rect(14 + dx, 5 + dy, 11, 1, C.yellow).dot(19 + dx, 1 + dy, C.yellow).dot(19 + dx, 2 + dy, '#ffef9e');
        p.dot(16 + dx, 3 + dy, C.white).dot(22 + dx, 3 + dy, C.white).dot(17 + dx, 3 + dy, C.ink).dot(23 + dx, 3 + dy, C.ink);
        p.rect(11 + dx, 4 + dy, 3, 2, C.white).dot(10 + dx, 5 + dy, C.white);
    }
}

/** Thân đứng: lifts = độ nhấc của 4 chân (sau-trái, sau-phải, trước-trái, trước-phải); oy = cả con nảy lên */
function corgiBody(p: Pix, lifts: number[], oy: number, tailUp: boolean) {
    const { O, W } = CO;
    [7, 10, 15, 18].forEach((x, k) => {
        const d = lifts[k] ?? 0;
        p.rect(x, 17 + oy - d, 2, 3 - (d > 1 ? 1 : 0), O).rect(x, 19 + oy - d, 2, 1, W);
    });
    p.box(6, 11 + oy, 14, 7, O);
    p.rect(8, 12 + oy, 5, 1, '#f4c18b').rect(9, 14 + oy, 4, 1, '#c98155');
    p.rect(8, 16 + oy, 9, 1, W); // bụng trắng
    p.ell(18, 14 + oy, 2.4, 2.4, W); // ngực lông trắng xù
    p.dot(17, 16 + oy, W).dot(19, 16 + oy, W);
    p.ell(5, (tailUp ? 10 : 12) + oy, 1.5, 1.3, O).dot(4, (tailUp ? 9 : 11) + oy, W); // đuôi cụt
}

export function corgi(pose: CorgiPose, lion = false) {
    return px(26, 21, (p) => {
        const { O, W } = CO;
        const walk: Record<string, number[]> = { walk1: [1, 0, 0, 1], walk2: [0, 0, 0, 0], walk3: [0, 1, 1, 0], walk4: [0, 0, 0, 0] };
        switch (pose) {
            case 'stand': corgiBody(p, [0, 0, 0, 0], 0, false); corgiHead(p, 0, 0, 'open', 'smile', 'up', lion); break;
            case 'breathe': corgiBody(p, [0, 0, 0, 0], 0, false); corgiHead(p, 0, 1, 'open', 'smile', 'up', lion); break;
            case 'walk1': case 'walk2': case 'walk3': case 'walk4': {
                const bob = pose === 'walk2' || pose === 'walk4' ? -1 : 0;
                corgiBody(p, walk[pose], bob, false); corgiHead(p, 0, bob, 'open', 'smile', 'up', lion); break;
            }
            case 'run1': corgiBody(p, [0, 2, 2, 0], -1, true); corgiHead(p, 1, -1, 'happy', 'open', 'flop', lion); break;
            case 'run2': corgiBody(p, [2, 0, 0, 2], -2, true); corgiHead(p, 1, -2, 'happy', 'open', 'flop', lion); break;
            case 'jump': corgiBody(p, [1, 1, 2, 2], -2, true); corgiHead(p, 0, -2, 'happy', 'open', 'up', lion); break;
            case 'bark': corgiBody(p, [0, 0, 0, 0], 0, true); corgiHead(p, 0, -1, 'open', 'open', 'up', lion); break;
            case 'pet': corgiBody(p, [0, 0, 0, 0], 0, true); corgiHead(p, 0, 1, 'happy', 'smile', 'flop', lion); p.rect(15, 10, 2, 1, CO.B); break;
            case 'sniff': corgiBody(p, [0, 0, 0, 0], 0, true); corgiHead(p, 1, 4, 'closed', 'none', 'up', lion); break;
            case 'eat1': case 'eat2': {
                corgiBody(p, [0, 0, 0, 0], 0, true);
                corgiHead(p, 1, pose === 'eat1' ? 4 : 3, 'happy', pose === 'eat1' ? 'open' : 'smile', 'up', lion);
                break;
            }
            case 'sit': case 'wag1': case 'wag2': {
                // ngồi: mông tròn chạm đất phía sau, lưng dựng, ngực ưỡn, hai chân trước thẳng
                p.ell(12, 13.5, 4, 4.6, O);
                p.ell(9.5, 16.5, 3.4, 3, O);
                p.rect(7, 19, 5, 1, W);
                p.rect(14, 15, 2, 5, O).rect(17, 15, 2, 5, O).rect(14, 19, 2, 1, W).rect(17, 19, 2, 1, W);
                p.ell(16, 13.5, 2.4, 3, W);
                const up = pose === 'wag1' ? -1 : pose === 'wag2' ? 1 : 0;
                p.ell(6, 18 + up, 1.5, 1.3, O).dot(5, 17 + up, W);
                corgiHead(p, -1, -1, pose === 'sit' ? 'open' : 'happy', pose === 'sit' ? 'smile' : 'open', 'up', lion);
                break;
            }
            case 'bow': {
                // cúi rủ chơi: chân trước rạp xuống, mông chổng lên, đuôi ngoe nguẩy
                p.rect(7, 13, 2, 7, O).rect(10, 13, 2, 7, O).rect(7, 19, 2, 1, W).rect(10, 19, 2, 1, W);
                p.ell(11, 12, 6, 3.4, O);
                p.ell(15, 15, 4, 2.6, O);
                p.rect(15, 18, 6, 2, O).rect(19, 18, 2, 2, W);
                p.ell(18, 16, 2, 1.6, W);
                p.ell(5, 9, 1.5, 1.3, O).dot(4, 8, W);
                corgiHead(p, 0, 4, 'open', 'open', 'up', lion);
                break;
            }
            case 'sleep': case 'wake': {
                // nằm cuộn tròn, đầu gối lên chân trước
                p.ell(12, 16, 8, 3.4, O);
                p.rect(7, 19, 11, 1, W);
                p.ell(5, 16, 1.5, 1.3, O);
                p.rect(17, 18, 5, 2, O).rect(20, 18, 2, 2, W);
                corgiHead(p, 0, 7, pose === 'wake' ? 'wink' : 'closed', 'none', 'flop', lion);
                break;
            }
        }
    });
}

/** Dấu chân trong bong bóng "Gâu!" */
export function paw() {
    return px(9, 9, (p) => {
        const K = '#e07a98';
        p.ell(4, 5.5, 2.4, 2, K);
        p.dot(1, 2, K).dot(3, 1, K).dot(5, 1, K).dot(7, 2, K);
    }, false);
}

/** Bánh quy xương thưởng cho Corgi (hiện khi đang ăn) */
export function treat() {
    return px(8, 5, (p) => {
        p.rect(2, 1, 4, 3, C.woodL).dot(1, 1, C.woodL).dot(1, 3, C.woodL).dot(6, 1, C.woodL).dot(6, 3, C.woodL);
    });
}

/** Corgi trốn mưa trong nhà, chỉ ló đầu với cái mũi ra cửa */
export function corgiPeek() {
    return px(10, 8, (p) => {
        const O = '#f0a35c';
        p.rect(1, 0, 2, 3, O).rect(7, 0, 2, 3, O).dot(2, 1, '#f7c3a0').dot(8, 1, '#f7c3a0');
        p.ell(5, 4.5, 3.6, 2.8, O);
        p.rect(3, 5, 5, 3, C.white);
        p.dot(3, 4, C.ink).dot(7, 4, C.ink).dot(5, 6, C.ink);
    });
}

/** Corgi nằm ngửa đòi gãi bụng (cùng nét chibi với corgi(): má hồng, mắt cười, lè lưỡi) */
export function corgiBelly() {
    return px(26, 18, (p) => {
        const { O, W, B, T } = CO;
        p.box(4, 8, 15, 6, O);
        p.ell(11, 9, 6, 2.4, W);
        p.dot(9, 9, '#f7c3a0').dot(13, 9, '#f7c3a0');
        // bốn chân nhỏ chổng lên trời, bàn chân trắng
        for (const [x, up] of [[5, 0], [8, 1], [14, 0], [17, 1]]) p.rect(x, 4 + up, 2, 4 - up, O).rect(x, 4 + up, 2, 1, W);
        p.ell(3, 12, 1.5, 1.3, O).dot(2, 13, W);
        // đầu ngửa ra sau: mắt cười, má hồng, lưỡi
        p.ell(20.5, 11, 4, 3.4, O);
        p.rect(14, 14, 3, 2, O).dot(15, 15, CO.P); // tai cụp xuống đất
        p.ell(21.5, 13, 2.4, 1.4, W);
        p.dot(18, 9, C.ink).dot(19, 10, C.ink).dot(20, 9, C.ink);
        p.rect(17, 11, 2, 1, B);
        p.dot(24, 12, C.ink).dot(22, 15, T).dot(23, 15, T);
    });
}

/** Mèo Mun cuộn tròn ngủ (đen tuyền, mắt khép, đuôi quấn) */
export function catLoaf(f: Frame) {
    return px(16, 12, (p) => {
        const K = '#3d3442', L = '#5a4f62';
        const up = f === 'walk' ? 1 : 0;
        p.ell(8, 8 - up * 0.5, 6, 3.6 + up * 0.4, K);
        p.ell(12, 5, 3, 2.6, K);
        p.dot(10, 2, K).dot(10, 3, K).dot(14, 2, K).dot(14, 3, K).dot(10, 3, '#f4a7b5').dot(14, 3, '#f4a7b5');
        p.line(11, 5, 12, 5, C.yellow).dot(14, 5, C.yellow);
        p.dot(13, 6, '#f4a7b5');
        p.line(2, 10, 7, 11, L).dot(8, 11, L);
        p.dot(5, 6, L).dot(7, 5, L);
    });
}

/** Hộp quà nhỏ Mèo Mun giấu, dấu chân mèo xung quanh */
export function catStash() {
    return px(20, 14, (p) => {
        p.box(5, 4, 10, 9, '#f4a0b5').rect(6, 4, 8, 1, '#ffc2d4');
        p.rect(9, 4, 2, 9, C.yellow).rect(5, 7, 10, 2, C.yellow);
        p.dot(8, 2, C.yellow).dot(7, 1, C.yellow).dot(11, 2, C.yellow).dot(12, 1, C.yellow).dot(9, 3, C.yellowD).dot(10, 3, C.yellowD);
        for (const [x, y] of [[1, 10], [3, 12], [17, 11], [18, 13]]) p.dot(x, y, '#5a4f62');
    }, false);
}

export function duck(f: Frame) {
    return px(14, 10, (p) => {
        const b = f === 'walk' ? 1 : 0;
        p.ell(6, 6 + b, 5, 2.6, C.white);
        p.rect(2, 6 + b, 8, 1, C.shade);
        p.line(4, 6 + b, 7, 7 + b, '#e8d4c4').rect(3, 5 + b, 3, 1, '#fffdf6');
        p.ell(10, 3 + b, 2, 2, C.white);
        p.dot(12, 3 + b, C.orange).dot(13, 3 + b, C.orange).dot(11, 2 + b, C.ink);
        p.dot(1, 5 + b, C.white);
    });
}

/** Một sinh vật tròn ủm say ngủ (Kabigon của bé) — thở phồng xẹp */
export function sleepy(f: Frame) {
    return px(44, 34, (p) => {
        const B = '#6f9fb3', D = '#5a8597', L = '#f3e6c9';
        const up = f === 'walk' ? 1 : 0;
        p.ell(22, 21 - up, 18, 12 + up, B);
        p.ell(22, 24 - up, 12, 8 + up, L);
        p.ell(22, 28 - up, 10, 3.5, '#e2caa7').ell(19, 23 - up, 6, 3.2, '#fff1d2');
        // tai tròn
        p.ell(10, 9, 3, 3, B).ell(34, 9, 3, 3, B).dot(10, 9, D).dot(34, 9, D);
        // mặt
        p.ell(22, 12, 9, 6, B);
        p.line(15, 9, 19, 7, '#8ab5c0').rect(19, 7, 4, 1, '#8ab5c0');
        p.line(16, 12, 18, 13, C.ink).line(26, 13, 28, 12, C.ink);
        p.dot(22, 15, C.ink).dot(21, 16, C.ink).dot(23, 16, C.ink);
        p.dot(14, 14, '#f4a7b5').dot(30, 14, '#f4a7b5');
        // tay chân
        p.ell(6, 26, 3, 4, B).ell(38, 26, 3, 4, B);
        p.ell(12, 32, 5, 2, D).ell(32, 32, 5, 2, D);
        p.dot(11, 32, L).dot(13, 32, L).dot(31, 32, L).dot(33, 32, L);
    });
}

// =====================================================================
// Nhà cửa, đồ vật
// =====================================================================
export function stall() {
    return px(52, 46, (p) => {
        // cột
        p.rect(4, 12, 3, 30, C.woodD).rect(45, 12, 3, 30, C.woodD);
        // mái sọc
        for (let x = 1; x < 51; x++) {
            const c = Math.floor((x - 1) / 5) % 2 ? '#fdf7ea' : '#86c06a';
            p.rect(x, 4, 1, 9, c);
            if ((x % 5) === 3) p.dot(x, 13, c);
        }
        p.rect(1, 3, 50, 1, '#6aa652');
        p.rect(0, 13, 52, 1, '#6aa652');
        // bảng tên
        p.box(14, 0, 24, 5, C.woodL).rect(15, 4, 22, 1, C.wood);
        // quầy
        p.box(3, 30, 46, 13, C.wood).rect(4, 32, 44, 1, C.woodL).rect(4, 37, 44, 1, C.woodD).rect(4, 41, 44, 1, C.woodD);
        p.rect(6, 34, 11, 1, '#d8a779').rect(23, 35, 12, 1, '#d8a779').rect(33, 39, 8, 1, '#d8a779');
        // thùng hàng
        const crates: [number, string, string][] = [[6, '#e8584f', '#f58f7c'], [17, '#f2a33a', '#ffc46b'], [28, '#86c06a', '#b8de8e'], [39, '#a98fd6', '#c9b5f0']];
        for (const [x, c1, c2] of crates) {
            p.box(x, 24, 9, 7, C.woodD);
            p.ell(x + 2.5, 23, 1.8, 1.6, c1).ell(x + 6, 23, 1.8, 1.6, c1).ell(x + 4.3, 21.5, 1.8, 1.6, c2);
        }
    });
}

export function board() {
    return px(34, 34, (p) => {
        p.rect(4, 8, 3, 26, C.woodD).rect(27, 8, 3, 26, C.woodD);
        p.box(1, 4, 32, 20, C.wood);
        p.rect(3, 6, 28, 16, '#b97d52');
        p.rect(1, 3, 32, 2, C.woodD);
        p.rect(3, 4, 28, 1, C.woodL).rect(5, 22, 24, 1, C.woodD).dot(3, 6, '#f8cc9c').dot(30, 6, '#f8cc9c');
        const notes: [number, number, string][] = [[5, 8, '#fffaf0'], [14, 7, '#fde7a6'], [23, 9, '#ffe0e8'], [9, 14, '#e6f4ff']];
        for (const [x, y, c] of notes) { p.rect(x, y, 7, 7, c); p.dot(x + 3, y, C.red); p.rect(x + 1, y + 3, 5, 1, '#c9b9a6'); p.rect(x + 1, y + 5, 4, 1, '#c9b9a6'); }
    });
}

export function mailbox(flag: boolean) {
    return px(16, 24, (p) => {
        p.rect(6, 10, 3, 14, C.woodD);
        p.box(1, 3, 13, 9, '#7fb3d9');
        p.ell(7.5, 4, 6, 2.4, '#9ccbea');
        p.rect(2, 7, 11, 1, '#6a9ec4');
        p.rect(4, 3, 5, 1, '#d0e9ef').rect(6, 9, 4, 1, '#508aaf').dot(10, 9, '#eed795').rect(6, 13, 1, 9, C.wood);
        p.ell(4, 9, 1.4, 1.4, '#f4a7b5');
        if (flag) { p.rect(13, 0, 1, 7, C.greyD); p.rect(14, 0, 2, 3, C.red); }
        else { p.rect(12, 6, 4, 1, C.greyD); p.rect(14, 7, 2, 2, C.red); }
    });
}

export function sign() {
    return px(62, 26, (p) => {
        p.rect(6, 14, 3, 12, C.woodD).rect(53, 14, 3, 12, C.woodD);
        p.box(0, 1, 62, 16, C.wood);
        p.rect(2, 3, 58, 12, C.woodL);
        p.rect(2, 8, 58, 1, '#d8a676');
        p.rect(6, 3, 49, 1, '#efc79a').rect(7, 13, 17, 1, '#d8a676').rect(39, 13, 13, 1, '#d8a676');
        p.dot(4, 5, C.woodD).dot(57, 5, C.woodD).dot(4, 12, C.woodD).dot(57, 12, C.woodD);
        p.ell(3, 1, 2, 1.4, '#f4a0b5').ell(59, 1, 2, 1.4, '#f4a0b5').dot(3, 1, C.yellow).dot(59, 1, C.yellow);
    });
}

export function windmill() {
    return px(34, 60, (p) => {
        for (let y = 10; y < 58; y++) {
            const half = 7 + Math.floor((y - 10) * 0.18);
            p.rect(17 - half, y, half * 2, 1, y % 6 === 0 ? '#e7dcc8' : '#f4ecdc');
        }
        p.rect(5, 57, 24, 3, '#d8cbb2');
        for (const [x, y, w] of [[11, 20, 8], [21, 24, 6], [8, 33, 7], [19, 38, 9], [11, 43, 7], [22, 51, 5]]) p.rect(x, y, w, 1, '#ded0bd').rect(x + 1, y - 1, w - 2, 1, '#fff3de');
        for (let y = 2; y < 12; y++) { const half = Math.floor((y - 1) * 0.9); p.rect(17 - half, y, half * 2, 1, '#d86a5c'); }
        p.rect(7, 11, 20, 1, '#b8544a');
        p.box(13, 46, 8, 12, C.woodD).rect(14, 47, 6, 1, C.wood);
        p.box(14, 24, 6, 7, '#8fc7e8').rect(17, 24, 1, 7, C.woodL).rect(14, 27, 6, 1, C.woodL);
        p.ell(17, 13, 2, 2, C.greyD);
    });
}

export function windmillBlades() {
    return px(48, 48, (p) => {
        for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            const ca = Math.cos(a), sa = Math.sin(a);
            for (let r = 3; r < 23; r++) {
                for (let w = -3; w <= 3; w++) {
                    const x = 24 + ca * r - sa * (w + 3), y = 24 + sa * r + ca * (w + 3);
                    p.dot(x, y, w === -3 || w === 3 || r % 5 === 0 ? C.woodD : '#fbf3e4');
                }
            }
        }
        p.ell(24, 24, 2.5, 2.5, C.greyD);
    });
}

/** acc: đồ theo mùa (mũ len mùa Đông / cành mai ngày Tết) · wink: nháy mắt (trứng màu) */
export function scarecrow(acc: 'none' | 'beanie' | 'mai' = 'none', wink = false) {
    return px(22, 32, (p) => {
        p.rect(10, 10, 2, 22, C.woodD);
        p.rect(1, 13, 20, 2, C.woodD);
        p.box(5, 12, 12, 11, '#7fb3d9').rect(6, 16, 10, 1, '#6a9ec4');
        p.rect(9, 13, 4, 9, '#e8584f');
        p.rect(6, 13, 2, 1, '#b4d6e8').rect(14, 13, 2, 1, '#b4d6e8').dot(11, 14, '#ffb2a3').rect(6, 20, 3, 1, '#6794b8');
        p.dot(1, 15, C.yellow).dot(0, 16, C.yellow).dot(21, 15, C.yellow).dot(21, 16, C.yellow);
        p.ell(11, 7, 4, 4, '#f6e3b0');
        p.dot(9, 7, C.ink).line(10, 9, 12, 9, C.ink);
        if (wink) p.line(12, 7, 14, 7, C.ink).dot(8, 8, '#f4a7b5').dot(14, 8, '#f4a7b5');
        else p.dot(13, 7, C.ink);
        if (acc === 'beanie') {
            // mũ len đỏ, viền trắng, quả bông trên chóp
            p.ell(11, 3.5, 4.5, 2.5, '#d9534f').rect(6, 4, 11, 2, C.white).dot(8, 2, '#f08a85').dot(11, 2, '#f08a85');
            p.ell(11, 0.6, 1.4, 1.2, C.white);
        } else {
            p.rect(4, 3, 14, 2, C.yellowD).box(7, 0, 8, 4, C.yellow);
            p.rect(7, 3, 8, 1, C.red);
        }
        if (acc === 'mai') {
            // cành mai vàng cầm ở tay trái
            p.line(1, 15, 3, 8, C.woodD).line(2, 11, 0, 9, C.woodD);
            for (const [x, y] of [[3, 7], [0, 8], [4, 10], [1, 11]]) p.dot(x, y, C.yellow).dot(x + 1, y, C.yellowD).dot(x, y - 1, C.yellow);
            p.dot(3, 7, C.orange);
        }
    });
}

export function bench() {
    return px(34, 18, (p) => {
        p.rect(3, 10, 2, 8, C.woodD).rect(29, 10, 2, 8, C.woodD);
        p.box(1, 0, 32, 4, C.wood).rect(2, 5, 30, 2, C.wood);
        p.box(0, 8, 34, 4, C.woodL).rect(1, 11, 32, 1, C.wood);
        p.rect(3, 1, 27, 1, '#f2c78e').rect(5, 9, 11, 1, '#ffcfa1').rect(20, 9, 7, 1, '#ffcfa1');
    });
}

export function arch() {
    return px(48, 48, (p) => {
        p.rect(4, 14, 4, 34, '#f5e8d6').rect(40, 14, 4, 34, '#f5e8d6');
        p.rect(4, 19, 1, 26, '#fff8eb').rect(40, 19, 1, 26, '#fff8eb');
        p.rect(7, 18, 1, 28, '#d5bca2').rect(43, 18, 1, 28, '#d5bca2');
        for (let a = 0; a <= Math.PI; a += 0.02) {
            const x = 24 - Math.cos(a) * 18, y = 16 - Math.sin(a) * 14;
            p.rect(x - 2, y - 1, 4, 3, '#fbf3e4');
        }
        const flowers = ['#f4a0b5', '#ffd765', '#ffffff', '#e8584f'];
        for (let k = 0; k <= 22; k++) {
            const a = (k / 22) * Math.PI;
            const x = 24 - Math.cos(a) * 18, y = 16 - Math.sin(a) * 14;
            p.ell(x, y, 1.6, 1.6, k % 3 ? C.green : C.greenD);
            if (k % 2) p.dot(x, y - 1, flowers[k % 4]).dot(x + 1, y, '#fff1d4');
        }
        for (let y = 18; y < 46; y += 4) { p.dot(3, y, C.green).dot(8, y + 2, C.green).dot(39, y + 1, C.green).dot(44, y + 3, C.green); p.dot(3, y + 1, flowers[y % 4]); p.dot(44, y, flowers[(y + 1) % 4]); }
    });
}

export const TEA_POSES = ['idle', 'blink', 'smile'] as const;
export const TEA_CUP = [12, -16] as const; // miệng tách chính, tính từ điểm chân quầy

export function teaShop(pose: (typeof TEA_POSES)[number]) {
    return px(58, 48, (p) => {
        // Mái vải màu dâu sữa, khung gỗ và bảng hiệu ấm trà.
        p.rect(5, 10, 3, 31, C.woodD).rect(50, 10, 3, 31, C.woodD);
        p.rect(7, 14, 1, 20, C.woodL).rect(51, 14, 1, 20, C.woodL);
        p.box(1, 4, 56, 10, '#e295a8');
        for (let x = 3; x < 55; x += 12) {
            p.rect(x, 5, 5, 8, '#ffe6d6').ell(x + 2, 13, 2, 1, '#ffe6d6');
            p.ell(x + 8, 13, 2, 1, '#da829a');
        }
        p.rect(3, 5, 51, 1, '#fff2e2');
        p.rect(3, 10, 51, 1, '#efb6bc');
        for (let x = 4; x < 54; x += 4) p.dot(x, 10, '#ffe4d2');
        p.box(34, 1, 14, 13, '#f6deb3').rect(37, 12, 8, 1, C.woodL);
        p.ell(41, 8, 3, 2, C.tealD).line(37, 7, 38, 8, C.tealD)
            .line(44, 7, 45, 8, C.tealD).dot(41, 5, C.tealD).rect(39, 6, 5, 1, C.teal);

        // Thỏ Bông: tai cụp màu caramel, lông kem, má hồng và tạp dề bạc hà.
        const fur = '#fff2db', furShade = '#e6c6a9', ear = '#d5a589';
        p.ell(15, 20, 3, 7, furShade).ell(15, 19, 2.8, 5.7, fur).ell(15, 19, 1.3, 4, '#eda9ab');
        p.ell(24, 21, 3.6, 4.7, ear).ell(28, 22, 3, 3.1, ear).ell(30, 24, 2.6, 3.4, ear);
        p.line(26, 20, 29, 22, '#f2c3a1').dot(30, 23, '#f2c3a1');
        p.ell(20, 34, 8, 6, furShade).box(15, 31, 11, 8, C.tealD)
            .box(16, 32, 9, 7, '#9dcec1').dot(21, 36, '#fff2cc');
        p.ell(20, 26, 10, 7, furShade).ell(20, 25, 9, 6, fur);
        p.ell(29, 23, 2.5, 2.5, ear).dot(31, 24, ear).dot(30, 25, ear);
        p.rect(12, 27, 3, 1, '#f4b3b1').rect(25, 27, 3, 1, '#f4b3b1');
        for (const x of [15, 23]) {
            if (pose === 'idle') {
                p.box(x, 22, 3, 4, C.ink).dot(x + 1, 22, C.ink).dot(x + 1, 23, '#fff8e9');
            } else if (pose === 'blink') {
                p.rect(x, 25, 3, 1, C.ink);
            } else {
                p.rows(x, 23, ['.e.', 'e.e'], { e: C.ink });
            }
        }
        p.dot(20, 26, '#be777c');
        if (pose === 'smile') p.box(18, 28, 5, 3, C.ink).dot(20, 29, '#eb9fae');
        else p.rows(18, 28, ['e.e.e', '.e.e.'], { e: '#935e62' });

        // Quầy gỗ và hai tách lệch màu.
        p.box(5, 35, 48, 11, C.woodD).rect(8, 38, 42, 6, C.woodL).rect(9, 42, 40, 1, C.wood);
        p.box(2, 34, 54, 4, C.woodL).rect(4, 37, 50, 1, C.wood);
        p.rect(6, 35, 17, 1, '#f9d2a5').rect(31, 35, 7, 1, '#f9d2a5').rect(11, 40, 9, 1, '#f1c595').rect(35, 41, 11, 1, '#f1c595');
        p.ell(16, 34, 2.5, 1.5, fur).ell(25, 34, 2.5, 1.5, fur);
        for (const [x, y, cup] of [[41, 32, '#87c9c2'], [49, 33, '#f6a7b9']] as const) {
            p.rect(x - 3, y + 3, 7, 1, '#fbe5c7');
            p.rows(x + 2, y, ['.cc', '..c', '.cc'], { c: cup });
            p.box(x - 2, y - 1, 5, 5, cup).rect(x - 1, y - 1, 3, 1, '#fff2e2').dot(x, y, '#95614b');
        }
        p.rect(24, 39, 11, 5, '#edd19c');
        p.rows(27, 40, ['h.h', 'hhh', '.h.'], { h: '#c57589' });
    });
}

export function doghouse() {
    return px(30, 28, (p) => {
        p.box(3, 10, 24, 17, '#e9c99a').rect(4, 12, 22, 1, '#d8b37f').rect(4, 18, 22, 1, '#d8b37f');
        for (let y = 0; y < 12; y++) { const half = 3 + y; p.rect(15 - half, y, half * 2, 1, y > 9 ? '#c0504a' : '#e8584f'); }
        p.ell(15, 20, 5, 6, '#5b4a52');
        p.rect(10, 26, 10, 1, '#5b4a52');
        p.box(11, 7, 8, 4, C.woodL).dot(13, 9, '#c0504a').dot(16, 9, '#c0504a');
        p.line(6, 8, 12, 2, '#fa9482').line(18, 2, 24, 8, '#fa9482').rect(4, 20, 5, 1, '#f5dbad').rect(21, 23, 4, 1, '#f5dbad');
    });
}

export function lantern() {
    return px(8, 12, (p) => {
        p.rect(3, 0, 2, 2, C.greyD);
        p.box(1, 2, 6, 8, '#ffffff');
        p.rect(2, 3, 4, 6, '#fff3d4');
        p.rect(3, 4, 2, 3, '#fffdf0').dot(2, 7, '#f8d998');
        p.rect(0, 2, 8, 1, '#c9b9a6').rect(0, 9, 8, 1, '#c9b9a6');
        p.dot(3, 11, '#c9b9a6').dot(4, 11, '#c9b9a6');
    });
}

export function balloons() {
    return px(28, 50, (p) => {
        const cols = ['#f4a0b5', '#8fc7e8', '#ffd765', '#b8de8e', '#c9b5f0'];
        const pts: [number, number][] = [[8, 8], [19, 7], [13, 15], [5, 18], [22, 17]];
        pts.forEach(([x, y]) => p.line(x, y + 4, 14, 44, '#d9c39c'));
        pts.forEach(([x, y], k) => {
            p.ell(x, y, 4, 5, mixHex(cols[k], C.ink, 0.17)).ell(x - 0.3, y - 0.6, 3.6, 4.3, cols[k]);
            p.line(x - 2, y - 2, x - 1, y - 3, '#fff6ed').dot(x, y + 5, cols[k]);
        });
        p.box(10, 43, 8, 7, '#e8584f').rect(13, 43, 2, 7, '#ffd765');
        p.rect(10, 43, 8, 1, '#ffe199').dot(15, 48, '#a75163');
    });
}

export function bike() {
    return px(36, 24, (p) => {
        const wheel = (cx: number) => {
            for (let a = 0; a < Math.PI * 2; a += 0.08) p.dot(cx + Math.cos(a) * 6, 16 + Math.sin(a) * 6, '#5b4a52');
            p.line(cx - 5, 16, cx + 5, 16, '#c9b9a6').line(cx, 11, cx, 21, '#c9b9a6');
            p.line(cx - 3, 12, cx + 3, 20, '#ae9f9d').line(cx + 3, 12, cx - 3, 20, '#ae9f9d');
            p.dot(cx - 3, 11, '#e1c7b8').dot(cx, 16, '#f4d6a3');
        };
        wheel(8); wheel(28);
        p.line(8, 16, 15, 8, '#7fb3d9').line(15, 8, 25, 8, '#7fb3d9').line(25, 8, 28, 16, '#7fb3d9').line(15, 8, 18, 16, '#7fb3d9').line(8, 16, 18, 16, '#7fb3d9');
        p.rect(12, 5, 5, 2, C.woodD).line(25, 8, 26, 3, C.greyD).rect(24, 2, 5, 1, C.greyD);
        p.box(27, 4, 8, 6, '#e3b583').ell(31, 4, 3, 1.6, '#f4a0b5').dot(29, 3, C.yellow).dot(33, 3, '#e8584f');
        p.rows(28, 6, ['.v.v.', 'v.v.v', '.v.v.'], { v: '#b78566' });
    });
}

export function hammock() {
    return px(60, 34, (p) => {
        p.rect(2, 0, 4, 34, C.woodD).rect(54, 0, 4, 34, C.woodD);
        p.rect(2, 1, 1, 31, C.wood).rect(54, 1, 1, 31, C.wood);
        for (let x = 6; x < 54; x++) {
            const y = 10 + Math.sin(((x - 6) / 48) * Math.PI) * 9;
            p.rect(x, y, 1, 4, x % 4 < 2 ? '#f4a0b5' : '#fbf3e4');
            p.dot(x, y + 3, x % 4 < 2 ? '#db87a3' : '#e3cfbb');
        }
        p.line(6, 8, 10, 11, '#d9c39c').line(54, 8, 50, 11, '#d9c39c');
        p.ell(24, 16, 4, 2, '#ffd765');
        p.rect(22, 15, 4, 1, '#ffe5a7').dot(26, 17, '#e2a95b');
    });
}

export function telescope() {
    return px(24, 30, (p) => {
        p.line(12, 16, 4, 29, C.woodD).line(12, 16, 20, 29, C.woodD).line(12, 16, 12, 29, C.woodD);
        for (let k = 0; k < 16; k++) { const x = 4 + k, y = 16 - k * 0.7; p.rect(x, y - 2, 1, 4 - (k > 10 ? 1 : 0), k > 12 ? '#e3b583' : '#7fb3d9'); }
        p.ell(20, 5, 2, 2.4, '#5f98c2').dot(20, 5, '#e6f4ff');
        p.line(7, 13, 17, 6, '#aee1e5').dot(19, 4, '#fcf0b7').dot(12, 16, '#d5a36c');
    });
}

export function pond() {
    return px(84, 50, p => {
        p.ell(42, 26, 41, 22, '#988a70');
        p.ell(42, 24, 40, 22, '#d2bf92');
        p.ell(42, 24, 37, 19, '#94d1c9').ell(42, 24, 35, 17, '#77bfc5');
        p.ell(42, 25, 28, 15, '#60a5ba').ell(44, 28, 20, 10, '#5799b0');
        for (const [x, y, w] of [[33, 8, 10], [14, 17, 11], [24, 19, 6], [52, 11, 10], [55, 23, 7], [26, 30, 12], [39, 36, 7], [53, 39, 7], [61, 30, 7], [14, 29, 5]]) {
            p.rect(x, y + 1, w + 2, 1, '#79bbcb').rect(x + 1, y, w, 1, '#aededa');
            p.dot(x + w + 3, y, '#aededa');
        }
        for (const [x, y, size] of [[8, 16, 3], [18, 9, 3], [60, 7, 3], [74, 14, 4], [78, 30, 3], [59, 44, 3], [31, 44, 5], [13, 37, 3]]) {
            p.ell(x, y + 1, size, 2, '#a39685').ell(x, y, size, 1.5, '#cec3ac');
            p.rect(x - size + 1, y - 1, size, 1, '#eee1bd');
        }
        for (const [x, y] of [[9, 29], [15, 34], [71, 36], [75, 32], [24, 42]]) {
            p.line(x - 1, y, x - 2, y - 3, '#72995f').line(x, y, x + 1, y - 5, '#638954');
            p.line(x + 2, y, x + 4, y - 2, '#8eb971').dot(x + 1, y - 5, '#d4d498');
        }
    }, false);
}

export function pondLily(bloom: boolean) {
    return px(16, 16, p => {
        p.ell(8, 10, 6, 4, '#51917e').ell(7, 9, 5.6, 3.4, '#81b98b');
        p.line(3, 9, 6, 7, '#b1d59b').line(6, 10, 10, 8, '#639d81');
        p.clear(13, 10).clear(12, 11).clear(13, 11);
        if (bloom) {
            p.ell(7, 8, 4, 2, '#ce799f').ell(7, 7, 3, 2, '#ebabc1');
            p.line(4, 6, 6, 7, '#fbdacb').dot(8, 5, '#fbdacb').dot(7, 7, '#f6ce81');
        }
    }, false);
}

// ---------- ô đất bị khoá: cọc bảng giá ----------
export function priceSign() {
    return px(26, 20, (p) => {
        p.rect(12, 10, 2, 10, C.woodD);
        p.box(0, 1, 26, 11, '#fdf3dc');
        p.ell(5, 6, 2.6, 2.6, C.yellow).dot(5, 6, C.yellowD);
    });
}

// =====================================================================
// Bong bóng, hạt hiệu ứng
// =====================================================================
export function bubble() {
    return px(18, 18, (p) => {
        p.box(1, 1, 16, 13, '#ffffff');
        p.rect(7, 14, 4, 1, '#ffffff').rect(8, 15, 2, 1, '#ffffff');
    });
}

export function dropIcon() {
    return px(9, 11, (p) => {
        p.dot(4, 0, C.blue).rect(3, 1, 3, 2, C.blue).rect(2, 3, 5, 2, C.blue).ell(4, 6.5, 3, 2.6, C.blue);
        p.dot(3, 5, '#ffffff').dot(3, 6, '#ffffff');
    });
}

export function heartIcon(big = false) {
    const s = big ? 2 : 1;
    return px(7 * s + 2, 6 * s + 2, (p) => {
        const rows = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
        rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'x') p.rect(1 + x * s, 1 + y * s, s, s, '#f27a9a'); }));
        p.rect(1 + s, 1 + s, s, s, '#ffd0dc');
    });
}

export function wool() {
    return px(16, 16, (p) => {
        for (const [x, y, r] of [[5, 7, 3.4], [9, 5, 3.6], [11, 9, 3.4], [7, 10, 3.2]] as const) p.ell(x, y, r, r, '#fbf6ea');
        p.dot(6, 5, '#ffffff').dot(10, 4, '#ffffff').dot(9, 11, '#e6dccb').dot(5, 10, '#e6dccb');
    });
}

export function moth(wingsOpen: boolean) {
    const wings = wingsOpen ? [
        '....a.a....',
        '....aba....',
        '.ddccbccdd.',
        'dcdcbbbcdcd',
        '.dccbcbccd.',
        '..ddcbcdd..',
        '....dbd....',
    ] : [
        '....a.a....',
        '....aba....',
        '...dcbcd...',
        '..dcbbbcd..',
        '..dcbcbcd..',
        '...dcbcd...',
        '....dbd....',
    ];
    return px(11, 7, (p) => p.rows(0, 0, wings, {
        a: '#be9a7d', b: '#806252', c: '#f0d6a9', d: '#c29678',
    }), false);
}

// Côn trùng đêm (bắt được, xem data.ts → NIGHT_BUGS): mỗi con 2 khung cánh mở / khép
const NIGHT_BUG_ART = {
    firefly: {
        pal: { a: '#6b5a52', b: '#7a5c6b', w: '#dff3ff', c: '#9b7a6a', g: '#e9ff8a' },
        open: ['..a...a..', '...bbb...', '.ww.c.ww.', 'wwwwcwwww', '.ww.c.ww.', '...ggg...', '....g....'],
        folded: ['..a...a..', '...bbb...', '...wcw...', '..wwcww..', '...wcw...', '...ggg...', '....g....'],
    },
    luna: {
        pal: { a: '#c9b48a', b: '#f6f0d8', c: '#f6f0d8', l: '#b8f0c8', m: '#f4a0b5' },
        open: ['...a...a...', '....aba....', '.lllcbclll.', 'llmllbllmll', '.llllbllll.', '..lll.lll..', '...ll.ll...', '...l...l...', '..l.....l..'],
        folded: ['...a...a...', '....aba....', '...lcbcl...', '..lmlblml..', '...llbll...', '...ll.ll...', '....l.l....', '....l.l....', '...l...l...'],
    },
    rosy: {
        pal: { a: '#e07a98', y: '#ffe27a', p: '#ffb3cf' },
        open: ['..a.....a..', '...a.y.a...', '.pppyyyppp.', 'pyypyyypyyp', '.ppp.y.ppp.', '..pp.y.pp..', '.....y.....'],
        folded: ['...a...a...', '....aya....', '...pyyyp...', '..pyyyyyp..', '..pp.y.pp..', '...p.y.p...', '.....y.....'],
    },
    star: {
        pal: { a: '#9a7cc9', b: '#fff6b0', v: '#c9b3ff', s: '#fff6b0' },
        open: ['..a.....a..', '...a.b.a...', '.vvvvbvvvv.', 'vsvvvbvvvsv', 'vvvvvbvvvvv', '.vvsvbvsvv.', '..vv.b.vv..', '.....b.....'],
        folded: ['...a...a...', '....aba....', '...vvbvv...', '..vsvbvsv..', '..vvvbvvv..', '...vvbvv...', '....vbv....', '.....b.....'],
    },
};
export function nightBug(kind: keyof typeof NIGHT_BUG_ART, open: boolean) {
    const a = NIGHT_BUG_ART[kind], rows = open ? a.open : a.folded;
    return px(rows[0].length, rows.length, (p) => p.rows(0, 0, rows, a.pal));
}

export function sparkle() {
    return px(9, 9, (p) => {
        p.rect(4, 0, 1, 9, '#fff6b0').rect(0, 4, 9, 1, '#fff6b0');
        p.rect(3, 3, 3, 3, '#ffe066').dot(4, 4, '#ffffff');
    }, false);
}

/** Hạt nhỏ cho bộ phát hạt (không viền) */
export function dot(w: number, h: number, color: string) {
    return px(w, h, (p) => p.rect(0, 0, w, h, color), false);
}

export function leafDot() {
    return px(4, 3, (p) => p.rows(0, 0, ['.gg.', 'gGg.', '.g..'], { g: C.green, G: C.greenD }), false);
}

export function petalDot() {
    return px(3, 3, (p) => p.rows(0, 0, ['.p.', 'pPp', '.p.'], { p: '#ffd6e2', P: '#ffffff' }), false);
}

export function heartDot() {
    return px(5, 4, (p) => p.rows(0, 0, ['h.h..', 'hhhhh', '.hhh.', '..h..'].map((r) => r.slice(0, 5)), { h: '#ffffff' }), false);
}

export function snowDot() {
    return px(3, 3, (p) => p.rows(0, 0, ['.w.', 'www', '.w.'], { w: '#ffffff' }), false);
}

export function rainDot() {
    return px(2, 6, (p) => { p.rect(1, 0, 1, 3, '#d8ecfb'); p.rect(0, 3, 1, 3, '#d8ecfb'); }, false);
}

/** Đổi màu: thay các tông hồng của sprite (vd cây anh đào → cây mai vàng, hoa hồng → hoa cúc) */
export function recolor(src: CanvasImageSource & { width: number; height: number }, map: (r: number, g: number, b: number) => [number, number, number] | null) {
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(src, 0, 0);
    const img = ctx.getImageData(0, 0, c.width, c.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const m = map(d[i], d[i + 1], d[i + 2]);
        if (m) { d[i] = m[0]; d[i + 1] = m[1]; d[i + 2] = m[2]; }
    }
    ctx.putImageData(img, 0, 0);
    return c;
}

/** Hồng → vàng (giữ độ sáng) — dùng cho cây mai, hoa cúc */
export const pinkToYellow = (r: number, g: number, b: number): [number, number, number] | null => {
    if (!(r > g + 25 && r >= b)) return null;
    const l = (r + g + b) / 3 / 255;
    return [Math.min(255, 200 + l * 70), Math.min(255, 140 + l * 110), Math.max(0, 40 + l * 60)];
};
/** Xanh dương → hồng (tulip) */
export const blueToPink = (r: number, g: number, b: number): [number, number, number] | null => {
    if (!(b > r + 20 && b > g - 10)) return null;
    const l = (r + g + b) / 3 / 255;
    return [Math.min(255, 180 + l * 90), Math.min(255, 70 + l * 120), Math.min(255, 110 + l * 110)];
};
// =====================================================================
// Cây Thương Thương: tán hình trái tim, đổi theo 6 mùa, có 36 chỗ treo trái tim đã hái
// =====================================================================
export const TREE_W = 72;
export const TREE_H = 80;
// Tán cây = hợp các elip: hai thuỳ trên + thân thon dần xuống → hình trái tim
const HEART_BLOBS: [number, number, number, number][] = [
    [22, 22, 17, 14], [50, 22, 17, 14], [36, 36, 26, 13], [36, 46, 17, 8], [36, 53, 8, 4],
];
type TreePal = { leaf: string; leafD: string; leafL: string; deco: string; decoC: string; kind: 'blossom' | 'fruit' | 'snow' };
// Mùa: Đông Ấm · Hoa Tết · Xuân Hồng · Nắng Ấm · Trái Ngọt · Hè Oải Hương
const TREE_PAL: TreePal[] = [
    { leaf: '#7fb88a', leafD: '#5e9a72', leafL: '#a9d7a4', deco: '#ff8fab', decoC: '#fffaf0', kind: 'snow' },
    { leaf: '#8fc26a', leafD: '#6b9e52', leafL: '#b8de8e', deco: '#ffd765', decoC: '#f2a33a', kind: 'blossom' },
    { leaf: '#f4b6c8', leafD: '#e08fa9', leafL: '#ffd9e4', deco: '#fffaf0', decoC: '#ffd765', kind: 'blossom' },
    { leaf: '#96cc6c', leafD: '#73aa55', leafL: '#c2e597', deco: '#fff3a8', decoC: '#ffffff', kind: 'blossom' },
    { leaf: '#7fb45e', leafD: '#5f9447', leafL: '#aad37f', deco: '#f2a33a', decoC: '#ffd765', kind: 'fruit' },
    { leaf: '#8fc26a', leafD: '#6b9e52', leafL: '#b8de8e', deco: '#b39ae0', decoC: '#e9ddff', kind: 'blossom' },
];
// Màu trái tim đã hái theo mùa (6 trái mỗi mùa): đỏ ấm · vàng mai · hồng đào · san hô · mâm xôi · oải hương
export const TREE_HEART_COLORS: [string, string][] = [
    ['#e8584f', '#ffb3a8'], ['#f2b632', '#fff0a8'], ['#f27a9a', '#ffd0dc'], ['#ff8a5c', '#ffd2b8'], ['#d9507a', '#ffb8cc'], ['#a98fd6', '#e9ddff'],
];

const lcg = (seed: number) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const heartCanopy = (p: Pix, dx: number, dy: number, c: string, shrink = 0) => {
    for (const [cx, cy, rx, ry] of HEART_BLOBS) p.ell(cx + dx, cy + dy, rx - shrink, ry - shrink, c);
};
const isCol = (p: Pix, x: number, y: number, cols: string[]) => {
    const v = x >= 0 && y >= 0 && x < p.w && y < p.h ? p.data[y * p.w + x] : null;
    return !!v && cols.some((c) => { const h = hex(c); return h[0] === v[0] && h[1] === v[1] && h[2] === v[2]; });
};

/** Cây Thương Thương theo mùa (0..5). bloom: đã đủ 6 trái tim đầu → nở hoa dày */
export function loveTree(season: number, bloom: boolean) {
    const P = TREE_PAL[Math.max(0, Math.min(5, season))];
    const leaves = [P.leaf, P.leafD, P.leafL];
    return px(TREE_W, TREE_H, (p) => {
        const r = lcg(20261206 + season * 31 + (bloom ? 7 : 0));
        // cành + thân
        for (const [x0, y0, x1, y1] of [[35, 60, 23, 44], [36, 60, 24, 44], [37, 59, 49, 44], [38, 59, 50, 44]] as const) p.line(x0, y0, x1, y1, C.brownD);
        // gốc loe tròn + thân thon dần lên
        p.ell(36, 77, 8, 2.4, C.brownD).ell(36, 76, 7, 2.2, C.brown);
        p.rect(31, 66, 10, 10, C.brown).rect(32, 50, 8, 18, C.brown);
        p.rect(33, 52, 1, 22, C.brownL).rect(38, 52, 2, 22, C.brownD).rect(39, 66, 2, 9, C.brownD);
        p.line(35, 55, 35, 61, '#aa6f54').line(36, 68, 33, 75, '#aa6f54');
        p.line(38, 70, 39, 73, '#d7a27c').dot(38, 74, '#d7a27c');
        p.dot(29, 77, C.brown).dot(43, 77, C.brown).dot(30, 76, C.brownL);
        p.rows(34, 62, ['x.x', 'xxx', '.x.'], { x: C.pinkD }); // trái tim khắc trên thân
        // tán: lớp tối (đổ bóng xuống) → lớp chính → vệt sáng phía trên trái
        heartCanopy(p, 0, 2, P.leafD);
        heartCanopy(p, 0, 0, P.leaf, 1);
        const light = mixHex(P.leaf, P.leafL, 0.56);
        const shadow = mixHex(P.leaf, P.leafD, 0.57);
        leaves.push(light, shadow);
        // Các cụm lá chồng nhau, mỗi cụm có mép sáng hướng lên trái.
        for (const [x, y, w] of [[17, 17, 6], [28, 16, 5], [45, 16, 6], [55, 18, 5], [14, 25, 5], [34, 25, 6], [47, 25, 7], [59, 29, 5], [23, 33, 7], [36, 33, 6], [51, 35, 6], [23, 41, 4], [34, 43, 6], [43, 46, 4], [36, 51, 4]]) {
            p.ell(x, y + 2, w, 3, shadow);
            p.ell(x - 1, y, w, 3, light);
            p.rect(x - 3, y - 2, 4, 1, P.leafL).dot(x - 4, y - 1, P.leafL);
            p.rect(x + 1, y + 1, 3, 1, P.leaf).dot(x + 4, y + 2, P.leaf);
        }
        for (let k = 0; k < 125; k++) {
            const x = Math.floor(r() * TREE_W), y = Math.floor(r() * 58);
            if (!isCol(p, x, y, leaves) || !isCol(p, x + 1, y + 1, leaves)) continue;
            const color = y < 34 && r() < 0.52 ? P.leafL : shadow;
            p.dot(x, y, color).dot(x + 1, y + 1, color);
        }
        // tuyết đọng trên tán (mùa Đông)
        if (P.kind === 'snow') {
            for (let x = 0; x < TREE_W; x++) {
                for (let y = 0; y < 58; y++) {
                    if (!isCol(p, x, y, leaves)) continue;
                    if (x % 15 > 12) break;
                    p.dot(x, y, '#fff7e9');
                    if (isCol(p, x, y + 1, leaves)) p.dot(x, y + 1, '#e1ebd6');
                    if (isCol(p, x, y + 2, leaves) && x % 10 < 6) p.dot(x, y + 2, '#bfded0');
                    break;
                }
            }
        }
        // hoa / trái nhỏ trên tán (đủ 6 trái tim thì nở dày hơn, thêm hoa hồng phấn)
        const inside = (x: number, y: number) => [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].every(([dx, dy]) => isCol(p, x + dx, y + dy, leaves));
        const sprinkle = (n: number, arm: string, center: string, fruit: boolean) => {
            for (let k = 0, tries = 0; k < n && tries < 600; tries++) {
                const x = Math.floor(r() * TREE_W), y = Math.floor(r() * 58);
                if (!inside(x, y)) continue;
                if (fruit) p.rect(x, y, 2, 2, arm).dot(x, y, center);
                else p.dot(x - 1, y, arm).dot(x + 1, y, arm).dot(x, y - 1, arm).dot(x, y + 1, arm)
                    .dot(x, y, center).dot(x - 1, y - 1, mixHex(arm, '#fff9e7', 0.55));
                k++;
            }
        };
        const deco = P.kind === 'snow' ? 0 : bloom ? 14 : 6;
        sprinkle(deco, P.deco, P.decoC, P.kind === 'fruit');
        if (bloom) sprinkle(P.kind === 'snow' ? 16 : 12, season === 2 ? '#ff8fab' : '#ffc2d4', season === 2 ? '#fffaf0' : '#ff8fab', false);
    });
}

/** 36 chỗ treo trái tim đã hái (so với gốc cây, giữa cạnh dưới). Trái đầu ở giữa tán, các mùa sau lan dần ra ngoài */
export function loveTreeSlots(): [number, number][] {
    const m = new Pix(TREE_W, TREE_H);
    heartCanopy(m, 0, 0, '#000000', 3);
    const cand: [number, number][] = [];
    for (let y = 0; y < TREE_H; y++) for (let x = 0; x < TREE_W; x++) if (m.data[y * TREE_W + x]) cand.push([x, y]);
    const r = lcg(36);
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
    let out: [number, number][] = [];
    for (let d = 8; d >= 4 && out.length < 36; d -= 0.25) {
        out = [];
        for (const c of cand) {
            if (out.every((o) => Math.hypot(o[0] - c[0], o[1] - c[1]) >= d)) out.push(c);
            if (out.length >= 36) break;
        }
    }
    const cx = TREE_W / 2, cy = 32;
    out.sort((a, b) => Math.hypot(a[0] - cx, (a[1] - cy) * 1.3) - Math.hypot(b[0] - cx, (b[1] - cy) * 1.3));
    return out.slice(0, 36).map(([x, y]) => [x - TREE_W / 2, y - TREE_H]);
}

// Dáng trái tim chín (sprite heart-fruit 7×6 trong trees.png): h điểm sáng · l thân · m bóng dưới · d viền sáng · o viền tối
const HEART_ROWS = ['.dd.dd.', 'dhhdhld', 'dhllllo', 'dllllmo', '.ommmo.', '..ooo..'];
export const TREE_HEART_W = 7;
export const TREE_HEART_H = 6;
const mixHex = (a: string, b: string, t: number) => {
    const x = hex(a), y = hex(b);
    return '#' + [0, 1, 2].map((k) => Math.round(x[k] * (1 - t) + y[k] * t).toString(16).padStart(2, '0')).join('');
};
/** Trái tim đã hái treo trên Cây Thương Thương: cùng dáng, cùng cách đổ bóng với trái tim chín, tô màu theo mùa */
export function treeHeart(color: string, light: string) {
    const pal = {
        h: mixHex(light, '#ffffff', 0.55),
        l: mixHex(color, light, 0.68),
        m: mixHex(color, light, 0.22),
        d: mixHex(color, '#5a2a3a', 0.22),
        o: mixHex(color, '#4b2335', 0.4),
    };
    return px(TREE_HEART_W, TREE_HEART_H, (p) => p.rows(0, 0, HEART_ROWS, pal), false);
}

/** Héo: ngả nâu, nhạt màu */
export const withered = (r: number, g: number, b: number): [number, number, number] => {
    const l = (r * 0.3 + g * 0.59 + b * 0.11);
    return [Math.round(l * 0.72 + 50), Math.round(l * 0.58 + 34), Math.round(l * 0.4 + 24)];
};
