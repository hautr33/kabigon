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

const px = (w: number, h: number, draw: (p: Pix) => void, outline = true) => {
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
        p.dot(9, 5 - b, C.ink).dot(5, 5 - b, C.ink);
        p.dot(7, 7 - b, C.orange).dot(8, 7 - b, C.orange);
        p.dot(4, 7 - b, '#f7a6a6').dot(10, 7 - b, '#f7a6a6');
        p.dot(7, 2 - b, Y).dot(8, 1 - b, Y);
        p.rect(5, 12, 1, 1, C.orange).rect(9, 12, 1, 1, C.orange);
    });
}

export function corgi(f: Frame) {
    return px(22, 16, (p) => {
        const O = '#f0a35c', D = '#d9874a', W = C.white;
        const legs = f === 'walk' ? [[5, 1], [8, 0], [14, 1], [17, 0]] : [[5, 0], [8, 0], [14, 0], [17, 0]];
        for (const [x, d] of legs) p.rect(x, 11, 2, 3 - d, O).dot(x, 14 - d, W).dot(x + 1, 14 - d, W);
        p.box(4, 6, 15, 6, O);
        p.rect(6, 10, 10, 2, W);
        p.ell(3, 6, 2, 1.6, O).dot(2, 5, W);
        // đầu
        p.ell(18, 5, 3.4, 3, O);
        p.rect(18, 6, 4, 2, W);
        p.dot(21, 6, C.ink);
        p.dot(19, 4, C.ink);
        p.rect(15, 0, 2, 3, O).rect(19, 0, 2, 3, O).dot(16, 1, '#f7c3a0').dot(20, 1, '#f7c3a0');
        p.dot(17, 9, '#f08f8f');
        void D;
    });
}

export function duck(f: Frame) {
    return px(14, 10, (p) => {
        const b = f === 'walk' ? 1 : 0;
        p.ell(6, 6 + b, 5, 2.6, C.white);
        p.rect(2, 6 + b, 8, 1, C.shade);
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
        // tai tròn
        p.ell(10, 9, 3, 3, B).ell(34, 9, 3, 3, B).dot(10, 9, D).dot(34, 9, D);
        // mặt
        p.ell(22, 12, 9, 6, B);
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

export function scarecrow() {
    return px(22, 32, (p) => {
        p.rect(10, 10, 2, 22, C.woodD);
        p.rect(1, 13, 20, 2, C.woodD);
        p.box(5, 12, 12, 11, '#7fb3d9').rect(6, 16, 10, 1, '#6a9ec4');
        p.rect(9, 13, 4, 9, '#e8584f');
        p.dot(1, 15, C.yellow).dot(0, 16, C.yellow).dot(21, 15, C.yellow).dot(21, 16, C.yellow);
        p.ell(11, 7, 4, 4, '#f6e3b0');
        p.dot(9, 7, C.ink).dot(13, 7, C.ink).line(10, 9, 12, 9, C.ink);
        p.rect(4, 3, 14, 2, C.yellowD).box(7, 0, 8, 4, C.yellow);
        p.rect(7, 3, 8, 1, C.red);
    });
}

export function bench() {
    return px(34, 18, (p) => {
        p.rect(3, 10, 2, 8, C.woodD).rect(29, 10, 2, 8, C.woodD);
        p.box(1, 0, 32, 4, C.wood).rect(2, 5, 30, 2, C.wood);
        p.box(0, 8, 34, 4, C.woodL).rect(1, 11, 32, 1, C.wood);
    });
}

export function arch() {
    return px(48, 48, (p) => {
        p.rect(4, 14, 4, 34, '#fbf3e4').rect(40, 14, 4, 34, '#fbf3e4');
        for (let a = 0; a <= Math.PI; a += 0.02) {
            const x = 24 - Math.cos(a) * 18, y = 16 - Math.sin(a) * 14;
            p.rect(x - 2, y - 1, 4, 3, '#fbf3e4');
        }
        const flowers = ['#f4a0b5', '#ffd765', '#ffffff', '#e8584f'];
        for (let k = 0; k <= 22; k++) {
            const a = (k / 22) * Math.PI;
            const x = 24 - Math.cos(a) * 18, y = 16 - Math.sin(a) * 14;
            p.ell(x, y, 1.6, 1.6, k % 3 ? C.green : C.greenD);
            if (k % 2) p.dot(x, y - 1, flowers[k % 4]);
        }
        for (let y = 18; y < 46; y += 4) { p.dot(3, y, C.green).dot(8, y + 2, C.green).dot(39, y + 1, C.green).dot(44, y + 3, C.green); p.dot(3, y + 1, flowers[y % 4]); p.dot(44, y, flowers[(y + 1) % 4]); }
    });
}

export function swing() {
    return px(16, 30, (p) => {
        p.rect(2, 0, 1, 24, '#d9c39c').rect(13, 0, 1, 24, '#d9c39c');
        p.box(0, 23, 16, 4, C.wood).rect(1, 26, 14, 1, C.woodD);
        p.dot(7, 22, '#f4a0b5').dot(8, 22, '#f4a0b5');
    });
}

export function doghouse() {
    return px(30, 28, (p) => {
        p.box(3, 10, 24, 17, '#e9c99a').rect(4, 12, 22, 1, '#d8b37f').rect(4, 18, 22, 1, '#d8b37f');
        for (let y = 0; y < 12; y++) { const half = 3 + y; p.rect(15 - half, y, half * 2, 1, y > 9 ? '#c0504a' : '#e8584f'); }
        p.ell(15, 20, 5, 6, '#5b4a52');
        p.rect(10, 26, 10, 1, '#5b4a52');
        p.box(11, 7, 8, 4, C.woodL).dot(13, 9, '#c0504a').dot(16, 9, '#c0504a');
    });
}

export function lantern() {
    return px(8, 12, (p) => {
        p.rect(3, 0, 2, 2, C.greyD);
        p.box(1, 2, 6, 8, '#ffffff');
        p.rect(2, 3, 4, 6, '#fff3d4');
        p.rect(0, 2, 8, 1, '#c9b9a6').rect(0, 9, 8, 1, '#c9b9a6');
        p.dot(3, 11, '#c9b9a6').dot(4, 11, '#c9b9a6');
    });
}

export function balloons() {
    return px(28, 50, (p) => {
        const cols = ['#f4a0b5', '#8fc7e8', '#ffd765', '#b8de8e', '#c9b5f0'];
        const pts: [number, number][] = [[8, 8], [19, 7], [13, 15], [5, 18], [22, 17]];
        pts.forEach(([x, y]) => p.line(x, y + 4, 14, 44, '#d9c39c'));
        pts.forEach(([x, y], k) => { p.ell(x, y, 4, 5, cols[k]); p.dot(x - 1, y - 2, '#ffffff'); p.dot(x, y + 5, cols[k]); });
        p.box(10, 43, 8, 7, '#e8584f').rect(13, 43, 2, 7, '#ffd765');
    });
}

export function bike() {
    return px(36, 24, (p) => {
        const wheel = (cx: number) => {
            for (let a = 0; a < Math.PI * 2; a += 0.08) p.dot(cx + Math.cos(a) * 6, 16 + Math.sin(a) * 6, '#5b4a52');
            p.line(cx - 5, 16, cx + 5, 16, '#c9b9a6').line(cx, 11, cx, 21, '#c9b9a6');
        };
        wheel(8); wheel(28);
        p.line(8, 16, 15, 8, '#7fb3d9').line(15, 8, 25, 8, '#7fb3d9').line(25, 8, 28, 16, '#7fb3d9').line(15, 8, 18, 16, '#7fb3d9').line(8, 16, 18, 16, '#7fb3d9');
        p.rect(12, 5, 5, 2, C.woodD).line(25, 8, 26, 3, C.greyD).rect(24, 2, 5, 1, C.greyD);
        p.box(27, 4, 8, 6, '#e3b583').ell(31, 4, 3, 1.6, '#f4a0b5').dot(29, 3, C.yellow).dot(33, 3, '#e8584f');
    });
}

export function hammock() {
    return px(60, 34, (p) => {
        p.rect(2, 0, 4, 34, C.woodD).rect(54, 0, 4, 34, C.woodD);
        for (let x = 6; x < 54; x++) {
            const y = 10 + Math.sin(((x - 6) / 48) * Math.PI) * 9;
            p.rect(x, y, 1, 4, x % 4 < 2 ? '#f4a0b5' : '#fbf3e4');
        }
        p.line(6, 8, 10, 11, '#d9c39c').line(54, 8, 50, 11, '#d9c39c');
        p.ell(24, 16, 4, 2, '#ffd765');
    });
}

export function telescope() {
    return px(24, 30, (p) => {
        p.line(12, 16, 4, 29, C.woodD).line(12, 16, 20, 29, C.woodD).line(12, 16, 12, 29, C.woodD);
        for (let k = 0; k < 16; k++) { const x = 4 + k, y = 16 - k * 0.7; p.rect(x, y - 2, 1, 4 - (k > 10 ? 1 : 0), k > 12 ? '#e3b583' : '#7fb3d9'); }
        p.ell(20, 5, 2, 2.4, '#5f98c2').dot(20, 5, '#e6f4ff');
    });
}

export function pond() {
    return px(84, 50, (p) => {
        p.ell(42, 25, 41, 23, '#c7b892');
        p.ell(42, 24, 39, 21, '#7cc3dc');
        p.ell(42, 26, 36, 17, '#6fb6d2');
        for (const [x, y, w] of [[22, 16, 6], [52, 22, 8], [34, 34, 5], [60, 34, 6], [28, 26, 4]] as const) p.rect(x, y, w, 1, '#bfe6f2');
        for (const [x, y] of [[14, 30], [66, 16], [48, 38]] as const) { p.ell(x, y, 3, 2, '#8fc26a'); p.dot(x + 1, y, '#6fb6d2'); p.dot(x - 1, y - 1, '#f4a0b5'); }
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
/** Héo: ngả nâu, nhạt màu */
export const withered = (r: number, g: number, b: number): [number, number, number] => {
    const l = (r * 0.3 + g * 0.59 + b * 0.11);
    return [Math.round(l * 0.72 + 50), Math.round(l * 0.58 + 34), Math.round(l * 0.4 + 24)];
};
