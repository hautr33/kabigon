// Điểm sáng, gân lá và rãnh đất vẽ một lần khi chuẩn bị texture.
export function textureFoliage(canvas: HTMLCanvasElement, kind: 'crop' | 'canopy') {
    const { width, height } = canvas;
    const ctx = canvas.getContext('2d')!;
    const output = ctx.getImageData(0, 0, width, height);
    const source = output.data.slice();
    const stride = width * 4;
    for (let y = 1; y < height - 2; y++) for (let x = 1; x < width - 2; x++) {
        const i = (y * width + x) * 4;
        const [r, g, b, a] = source.subarray(i, i + 4);
        if (a !== 255 || g - r < 8 || g - b < 11 || g < 106) continue;
        const sameColor = (o: number) => source[o + 3] === 255 && source[o] === r && source[o + 1] === g && source[o + 2] === b;
        const tip = !sameColor(i - stride) && sameColor(i + stride) && sameColor(i + 4);
        const seam = sameColor(i - 4) && sameColor(i + 4) && sameColor(i + stride - 4);
        const pattern = (x * 7 + y * 13) % (kind === 'crop' ? 11 : 9);
        const lift = tip && pattern < 5 ? (kind === 'crop' ? 17 : 14) : seam && pattern === 0 ? -11 : 0;
        output.data[i] += lift * 1.25;
        output.data[i + 1] += lift;
        output.data[i + 2] += lift * 0.64;
    }
    ctx.putImageData(output, 0, 0);
    return canvas;
}

const SOIL_TONES = {
    tilled: ['#d3aa78', '#bd8f65', '#a77b59', '#edc899'],
    wet: ['#92705d', '#805f51', '#6b514a', '#ba9073'],
    dry: ['#dcb686', '#c89f74', '#b29069', '#f7d6a5'],
    wild: ['#baab76', '#a99b68', '#8f815a', '#d7c48e'],
} as const;

export function texturedSoil(canvas: HTMLCanvasElement, state: keyof typeof SOIL_TONES) {
    const ctx = canvas.getContext('2d')!;
    const img = ctx.getImageData(0, 0, 32, 32);
    const palette = SOIL_TONES[state].map(color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)));
    const base = img.data.slice();
    for (let y = 1; y < 31; y++) for (let x = 1; x < 31; x++) {
        const i = 4 * (y * 32 + x);
        if (!base[i + 3]) continue;
        const rim = base[i + 4 * 32 + 3] === 0 || base[i + 7] === 0;
        const furrow = state === 'wild' ? (Math.floor(x / 3) + y * 3) % 17 === 0 : (y - (x % 11 > 6 ? 1 : 0)) % 7 === 1;
        const crumb = (x * 13 + y * 17 + x * y) % 19;
        const [r, g, b] = palette[rim ? 2 : furrow ? 1 : crumb < 2 ? 3 : crumb === 13 ? 1 : 0];
        img.data[i] = r;
        img.data[i + 1] = g;
        img.data[i + 2] = b;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
}
