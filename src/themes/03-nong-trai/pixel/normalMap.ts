// Tự tạo normal map cho sprite pixel (giống cách Laigter làm), để đèn chiếu vào sprite có khối như vật 3D.
// Ý tưởng: độ cao của mỗi điểm = khoảng cách tới mép trong suốt gần nhất (giữa sprite phồng lên, mép thấp xuống)
// cộng một chút theo độ sáng màu → lấy đạo hàm độ cao ra hướng bề mặt (normal), mã hoá vào RGB.
//
// Quy ước (khớp với lightFilter.ts): toạ độ màn hình, trục y hướng xuống.
// N = normalize(-dh/dx, -dh/dy, 1) → RGB = N * 0.5 + 0.5. Alpha giữ nguyên alpha của sprite.

export type ImgLike = CanvasImageSource & { width: number; height: number };

export function toCanvas(img: ImgLike): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    c.getContext('2d')!.drawImage(img, 0, 0);
    return c;
}

/**
 * @param bevel  số pixel tính từ mép mà sprite "phồng" lên (mép bo tròn). 3–5 hợp với sprite 16px.
 * @param strength  độ dốc: lớn thì khối rõ hơn.
 * @param detail  phần độ cao lấy theo độ sáng màu (vân gỗ, lá cây nổi lên nhẹ).
 */
export function makeNormalMap(img: ImgLike, bevel = 4, strength = 2.4, detail = 0.35): HTMLCanvasElement {
    const src = toCanvas(img);
    const w = src.width, h = src.height;
    const data = src.getContext('2d')!.getImageData(0, 0, w, h).data;
    const n = w * h;

    // 1) Khoảng cách tới điểm trong suốt gần nhất (BFS nhiều nguồn, 4 hướng), chặn ở `bevel`
    const dist = new Float32Array(n).fill(bevel);
    const queue = new Int32Array(n);
    let qh = 0, qt = 0;
    for (let i = 0; i < n; i++) if (data[i * 4 + 3] < 8) { dist[i] = 0; queue[qt++] = i; }
    while (qh < qt) {
        const i = queue[qh++], x = i % w, y = (i / w) | 0, d = dist[i] + 1;
        if (d >= bevel) continue;
        const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
        for (const j of nb) if (j >= 0 && dist[j] > d) { dist[j] = d; queue[qt++] = j; }
    }

    // 2) Độ cao: mép bo tròn (dạng cung) + chi tiết theo độ sáng
    const height = new Float32Array(n);
    for (let i = 0; i < n; i++) {
        if (data[i * 4 + 3] < 8) continue;
        const t = Math.min(1, dist[i] / bevel);
        const round = Math.sqrt(1 - (1 - t) * (1 - t));
        const lum = (data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114) / 255;
        height[i] = round + lum * detail;
    }

    // 3) Đạo hàm → normal
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const octx = out.getContext('2d')!;
    const od = octx.createImageData(w, h);
    const H = (x: number, y: number) => height[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const i = y * w + x;
            const a = data[i * 4 + 3];
            let nx = 0, ny = 0, nz = 1;
            if (a >= 8) {
                nx = (H(x - 1, y) - H(x + 1, y)) * strength;
                ny = (H(x, y - 1) - H(x, y + 1)) * strength;
                const len = Math.hypot(nx, ny, nz);
                nx /= len; ny /= len; nz /= len;
            }
            od.data[i * 4] = (nx * 0.5 + 0.5) * 255;
            od.data[i * 4 + 1] = (ny * 0.5 + 0.5) * 255;
            od.data[i * 4 + 2] = (nz * 0.5 + 0.5) * 255;
            od.data[i * 4 + 3] = a;
        }
    }
    octx.putImageData(od, 0, 0);
    return out;
}

/** Normal map phẳng (mặt đất): cùng kích thước, hướng thẳng lên màn hình */
export function flatNormal(w: number, h: number): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgb(128,128,255)';
    ctx.fillRect(0, 0, w, h);
    return c;
}
