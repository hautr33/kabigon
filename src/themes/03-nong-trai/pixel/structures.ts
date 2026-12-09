import { px, type Pix } from './art';

const wood = ['#865447', '#b77a59', '#e2ac77', '#f5c997'] as const;
const plum = ['#704b5b', '#a95e75', '#d88c9b', '#f1b1b3'] as const;
const sage = ['#485b5b', '#678479', '#8eb298', '#b4caa4'] as const;

function boards(p: Pix, x: number, y: number, w: number, h: number, base: string, grain: string, glint: string) {
    p.rect(x, y, w, h, base);
    for (let row = 2; row < h - 1; row += 5) {
        const knot = x + 2 + (row * 13) % (w - 10);
        p.rect(x, y + row, w, 1, grain);
        p.rect(knot, y + row - 1, 5, 1, glint).dot(knot + 6, y + row - 1, glint);
        p.rect(x + 1 + row % 3, y + row + 1, 3, 1, glint);
    }
}

function roof(p: Pix, top: number, eave: number, halfAt: (dy: number) => number, palette: readonly [string, string, string, string]) {
    const [edge, shade, fill, light] = palette;
    const mid = p.w / 2;
    for (let y = top; y <= eave; y++) {
        const row = y - top, half = halfAt(row), left = mid - half, right = mid + half;
        p.rect(left, y, half * 2, 1, fill).dot(left, y, edge).dot(right - 1, y, edge);
        if (row % 5 === 4) p.rect(left + 1, y, half * 2 - 2, 1, shade);
        else {
            const offset = Math.floor(row / 5) % 2 ? 4 : 0;
            for (let x = 2 + offset; x < p.w; x += 8) {
                if (x < left + 2 || x >= right - 2) continue;
                p.dot(x, y, shade);
                if (row % 5 === 0) p.rect(x + 1, y, Math.min(4, right - x - 2), 1, light);
            }
            p.dot(left + 1, y, light).dot(right - 2, y, shade);
        }
    }
    const half = halfAt(eave - top);
    p.box(mid - half - 1, eave - 1, 2 * half + 2, 4, wood[0]);
    p.rect(mid - half, eave - 1, 2 * half, 1, wood[3]).rect(mid - half, eave, 2 * half, 1, wood[2]);
}

function windowPane(p: Pix, x: number, y: number, w: number, h: number) {
    p.box(x - 2, y - 2, w + 4, h + 4, wood[0]);
    p.box(x - 1, y - 1, w + 2, h + 2, wood[3]);
    p.rect(x, y, w, h, '#8a777e').rect(x + 1, y + 1, w - 2, h - 2, '#e9b875');
    p.rect(x + 1, y + 1, 2, h - 2, '#ffe3aa').rect(x, y + h - 2, w, 1, '#bc8867');
    p.rect(x + Math.floor(w / 2), y, 1, h, wood[0]).rect(x, y + Math.floor(h / 2), w, 1, wood[0]);
    p.rect(x - 3, y + h + 1, w + 6, 2, wood[1]).rect(x - 2, y + h + 1, w + 4, 1, wood[3]);
}

function flowerBox(p: Pix, x: number, y: number, w: number) {
    p.rect(x, y, w, 3, wood[1]).rect(x + 1, y + 2, w - 2, 1, wood[0]);
    for (let dx = 2; dx < w - 1; dx += 4) {
        p.line(x + dx, y - 3, x + dx + 1, y, '#6a945a').dot(x + dx - 1, y - 1, '#a4bd6b');
        p.rect(x + dx - 1, y - 4, 3, 1, dx % 3 ? '#efadc0' : '#ffdf8d').dot(x + dx, y - 5, '#fff1d4');
    }
    p.rect(x + 1, y, w - 2, 1, wood[3]);
}

export function farmhouse() {
    return px(64, 64, p => {
        // Hiên và vách ván màu kem.
        p.box(8, 30, 48, 31, wood[0]);
        boards(p, 10, 32, 44, 27, '#f1d4a7', '#dcb38e', '#ffe5bf');
        p.rect(10, 32, 44, 4, '#c89b7c').rect(10, 33, 1, 24, wood[3]).rect(53, 33, 1, 24, wood[1]);
        p.box(7, 58, 50, 4, wood[1]).rect(9, 58, 46, 1, wood[3]);
        p.box(30, 60, 22, 3, '#a18984').rect(33, 60, 16, 1, '#d5bc9e');
        // Ống khói, mái ngói, gác mái gỗ.
        p.box(44, 2, 8, 17, '#a77c79').rect(45, 4, 6, 1, '#dfb6a4').rect(44, 8, 7, 1, '#80595d');
        p.box(43, 1, 10, 4, '#b78d86').rect(44, 1, 8, 1, '#edc7ae');
        roof(p, 9, 29, row => 13 + Math.floor(row * 0.86), plum);
        for (let y = 16; y <= 35; y++) {
            const half = Math.min(19, y - 14);
            p.rect(32 - half, y, half * 2 + 1, 1, '#e8bf91');
            p.dot(32 - half, y, wood[0]).dot(32 + half, y, wood[0]);
            if (half > 2) p.dot(33 - half, y, '#ffe3ac').dot(31 + half, y, '#c48a64');
        }
        p.rect(14, 33, 36, 1, wood[1]).rect(15, 34, 34, 1, wood[3]);
        p.rows(29, 24, ['.hh.hh.', 'hhhhhhh', '.hhhhh.', '..hhh..', '...h...'], { h: '#b56077' });
        p.dot(30, 24, '#f6b9bb').dot(33, 24, '#f6b9bb');
        windowPane(p, 17, 42, 14, 10);
        flowerBox(p, 15, 55, 18);
        p.box(35, 38, 15, 22, wood[0]).box(37, 39, 11, 20, wood[1]);
        p.rect(38, 41, 3, 15, wood[2]).rect(43, 41, 2, 15, '#a26d55').rect(37, 48, 11, 1, wood[0]);
        p.rect(39, 42, 6, 5, '#614e61').rect(40, 43, 4, 3, '#d0a579').dot(41, 44, '#ffe6ab');
        p.dot(46, 51, '#fee4a2').rect(36, 57, 13, 1, wood[3]);
    });
}

export function seedBarn() {
    return px(96, 80, p => {
        p.box(7, 33, 82, 45, '#74645f');
        p.rect(9, 41, 78, 35, '#a79e86');
        for (let y = 42; y < 76; y += 6) {
            p.rect(9, y + 4, 78, 1, '#7f8270');
            for (let x = 10 + (y % 4) * 2; x < 86; x += 9) {
                p.rect(x, y, 1, 4, '#828373');
                p.rect(x + 1, y, Math.min(5, 87 - x), 1, '#c5bea2');
            }
        }
        roof(p, 5, 43, row => Math.min(45, 25 + Math.floor(row * 0.91)), sage);
        // Xà gỗ và biển ở giữa phía trên cửa kho.
        p.rect(9, 42, 4, 33, wood[1]).rect(10, 42, 1, 32, wood[3]);
        p.rect(83, 42, 4, 33, wood[1]).rect(84, 42, 1, 32, wood[2]);
        p.box(33, 23, 30, 14, wood[0]).box(35, 24, 26, 11, '#eac596');
        p.rect(37, 25, 22, 1, '#ffe1b2').dot(35, 30, wood[1]).dot(60, 30, wood[1]);
        windowPane(p, 16, 56, 12, 11);
        windowPane(p, 68, 56, 12, 11);
        p.box(33, 47, 30, 32, '#684b45').box(35, 49, 26, 29, '#ad7355');
        for (let x = 37; x < 60; x += 5) p.rect(x, 51, 1, 26, '#835547').rect(x + 1, 51, 1, 26, '#ca9066');
        p.rect(47, 49, 2, 29, '#624b43');
        p.line(36, 74, 46, 57, '#ddab78').line(49, 57, 59, 74, '#ddab78');
        p.dot(45, 63, '#ffda91').dot(50, 63, '#ffda91');
        p.box(12, 72, 11, 6, '#b57c50').rect(13, 73, 8, 1, '#e5b378').dot(14, 75, '#815344');
        p.box(72, 72, 11, 6, '#b57c50').rect(73, 73, 8, 1, '#e5b378').dot(80, 75, '#815344');
    });
}

export function chickenCoop() {
    return px(48, 48, p => {
        p.rect(9, 28, 4, 15, wood[0]).rect(34, 28, 4, 15, wood[0]);
        p.rect(10, 31, 1, 12, wood[1]).rect(34, 31, 1, 12, wood[1]);
        p.box(6, 18, 36, 18, wood[0]);
        boards(p, 8, 19, 32, 15, '#e3b485', '#c8946e', '#f7d2a0');
        roof(p, 3, 20, row => 7 + Math.floor(row * 0.88), sage);
        p.box(17, 14, 14, 7, wood[0]).box(18, 15, 12, 5, '#fad5a0');
        p.ell(24, 17, 2, 1.35, '#fff3d8').dot(24, 18, '#dec3a2');
        p.box(18, 24, 12, 12, wood[0]).box(20, 25, 8, 11, '#715549');
        windowPane(p, 10, 25, 4, 4);
        windowPane(p, 34, 25, 4, 4);
        p.box(17, 33, 14, 14, wood[0]).rect(18, 33, 12, 12, wood[2]);
        for (let y = 35; y < 45; y += 3) p.rect(19, y, 10, 1, wood[1]).rect(19, y - 1, 10, 1, wood[3]);
        p.rect(17, 44, 14, 1, wood[0]);
        p.line(6, 42, 9, 39, '#ddbc78').line(7, 42, 12, 41, '#f2d592');
        p.line(35, 42, 40, 40, '#f2d592').line(37, 42, 41, 42, '#d9b675');
    });
}
