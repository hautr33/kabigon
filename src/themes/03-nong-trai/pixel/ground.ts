import { FIELD, FIELD_SIZE, MAP, OBJ, PATHS, PEN, T } from '../layout';

const EARTH = 1, PEN_GRASS = 2, FIELD_BORDER = 3;
const earth = ['#e7c795', '#ceab79', '#ebcfa0', '#e1bf8f'] as const;
const meadow = ['#a9c974', '#95b765', '#b3cf7c', '#a1c06e'] as const;
const pasture = ['#bdd38a', '#a5bf76', '#ccdba0', '#b3c983'] as const;
const field = ['#a0bc70', '#85a65e', '#adc784', '#96b069'] as const;
const rgb = (color: string) => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
const palettes = [meadow, earth, pasture, field].map(palette => palette.map(rgb));

export function farmGround() {
    const canvas = document.createElement('canvas');
    canvas.width = MAP.w;
    canvas.height = MAP.h;
    const ctx = canvas.getContext('2d')!;
    const mask = new Uint8Array(MAP.w * MAP.h);
    const index = (x: number, y: number) => y * MAP.w + x;

    const rect = (x: number, y: number, w: number, h: number, kind: number) => {
        for (let row = Math.round(y); row < Math.round(y + h); row++) {
            mask.fill(kind, index(Math.round(x), row), index(Math.round(x + w), row));
        }
    };
    const oval = (x: number, y: number, rx: number, ry: number, kind: number) => {
        for (let dy = -ry; dy <= ry; dy++) {
            const half = Math.floor(rx * Math.sqrt(1 - (dy / ry) ** 2));
            rect(x - half, y + dy, half * 2 + 1, 1, kind);
        }
    };

    PATHS.forEach(([x, y, w, h]) => rect(x * T, y * T, w * T, h * T, EARTH));
    oval(OBJ.tree.x + 9, OBJ.tree.y - 1, 66, 25, EARTH);
    oval(OBJ.house.x, OBJ.house.y + 4, 44, 14, EARTH);
    oval(OBJ.teaShop.x - 1, OBJ.teaShop.y + 1, 33, 12, EARTH);
    oval(OBJ.barn.x, OBJ.barn.y + 2, 48, 13, EARTH);
    oval(OBJ.coop.x, OBJ.coop.y - 1, 28, 13, EARTH);
    oval(OBJ.shop.x, OBJ.shop.y + 1, 32, 12, EARTH);
    rect(FIELD.x - 5, FIELD.y - 5, FIELD_SIZE + 10, FIELD_SIZE + 10, FIELD_BORDER);
    rect(PEN.x - PEN.rx - 4, PEN.y - PEN.ry - 4, PEN.rx * 2 + 8, PEN.ry * 2 + 8, PEN_GRASS);

    const img = ctx.createImageData(MAP.w, MAP.h);
    const random = seeded(20261206);
    for (let y = 0; y < MAP.h; y++) for (let x = 0; x < MAP.w; x++) {
        const i = index(x, y), type = mask[i];
        const edge = (!type || x === 0 || y === 0 || x === MAP.w - 1 || y === MAP.h - 1) ? 0
            : Number(mask[i - 1] !== type || mask[i + 1] !== type || mask[i - MAP.w] !== type || mask[i + MAP.w] !== type);
        const dither = ((x ^ y) & 1) * 0.11 - 0.055;
        const tint = Math.sin(x * 0.043 + Math.cos(y * 0.046)) + Math.cos(y * 0.037 + x * 0.018) + dither;
        const shift = type === EARTH ? 0.16 : 0.34;
        const tone = edge ? 1 : tint > 1.35 - shift ? 2 : tint < -1.14 ? 3 : 0;
        const [r, g, b] = palettes[type][tone];
        const offset = i * 4;
        img.data[offset] = r;
        img.data[offset + 1] = g;
        img.data[offset + 2] = b;
        img.data[offset + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);

    const pixel = (x: number, y: number, color: string, w = 1, h = 1) => {
        ctx.fillStyle = color;
        ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
    };
    const grass = (x: number, y: number, bright: boolean) => {
        const shade = bright ? '#86a763' : '#94af67';
        pixel(x - 2, y - 2, shade, 1, 2);
        pixel(x - 1, y, shade, 4, 1);
        pixel(x + 2, y - 2, shade, 1, 2);
        pixel(x, y - 3, bright ? '#d3e59a' : '#bdd884', 1, 3);
        if (bright) pixel(x + 3, y + 1, '#8cab63', 2, 1);
    };
    const blossom = (x: number, y: number, color: string) => {
        pixel(x, y + 1, '#87a564', 1, 3);
        pixel(x - 1, y + 2, '#759956');
        pixel(x - 1, y, color, 3);
        pixel(x, y - 1, '#fff1cb');
        pixel(x, y, '#d9a457');
    };
    for (let y = 4; y < MAP.h - 4; y += 8) for (let x = 4; x < MAP.w - 4; x += 8) {
        const px = x + Math.floor(random() * 6) - 3;
        const py = y + Math.floor(random() * 6) - 3;
        const type = mask[index(px, py)];
        const toss = random();
        if (type === EARTH) {
            if (toss < 0.53) {
                pixel(px, py, '#cba772', toss < 0.12 ? 3 : 1);
                pixel(px + 1, py - 1, '#f9deb0', toss < 0.12 ? 2 : 1);
            }
        } else if (toss < 0.14) {
            grass(px, py, toss < 0.055);
        } else if (toss < 0.155 && !type) {
            blossom(px, py, ['#f6d599', '#f2abc0', '#eee0fb'][Math.floor(random() * 3)]);
        } else if (toss < 0.2) {
            pixel(px, py, '#c4d88f', 2);
        }
    }

    // Những phiến đá thấp dẫn vào cửa nhà và nối sân cây với quầy trà.
    const stone = (x: number, y: number, n: number) => {
        pixel(x - 4, y, '#b69b77', 9, 3);
        pixel(x - 4, y - 2, '#d1bfab', 8, 4);
        pixel(x - 3, y - 3, '#e9d5bc', 6);
        pixel(x - 3, y + 1, '#baa792', 7);
        pixel(x + n - 2, y - 1, '#e9d5bc', 2);
    };
    for (let k = 0; k < 4; k++) stone(OBJ.house.x + 11 - 2 * k, OBJ.house.y + 3 + 6 * k, k % 3);
    for (let k = 0; k < 5; k++) stone(OBJ.tree.x + 17 + 8 * k, OBJ.tree.y + 2 + 3 * (k % 2), k % 3);

    // Cụm hoa quanh sân để viền cỏ có nhịp, giữ lối đất và ô ruộng dễ đọc.
    for (const [cx, cy, rx, ry] of [
        [OBJ.house.x, OBJ.house.y + 4, 46, 15],
        [OBJ.tree.x + 10, OBJ.tree.y + 4, 64, 23],
        [OBJ.pond.x, OBJ.pond.y, 48, 26],
    ]) {
        for (const a of [0.12, 0.22, 0.59, 1.1, 1.18, 2.68, 2.81, 3.2, 3.31]) {
            const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
            if (mask[index(x, y)] === EARTH) continue;
            blossom(x, y, '#edabc1');
            grass(x - 3, y + 1, true);
            if (random() > 0.4) blossom(x + 3, y + 2, '#f9dda2');
        }
    }
    return canvas;
}

// Số ngẫu nhiên có hạt giống (cỏ hoa, cây cối lần nào cũng y như nhau)
export function seeded(seed: number) {
    return () => {
        seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
