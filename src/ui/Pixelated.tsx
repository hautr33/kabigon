import { cloneElement, createContext, useContext, useLayoutEffect, useRef, useState, type ReactElement, type Ref, type SVGProps } from 'react';

// Biến một hình vector (<svg>) thành pixel art ngay trên trình duyệt:
//   vẽ SVG xuống lưới nhỏ (1 ô = 1 "điểm ảnh" của khung UI, đọc từ biến CSS --u),
//   bỏ viền mờ (alpha cắt ngưỡng), dồn mỗi ô về màu gần nhất trong bảng màu của chính hình đó,
//   rồi phóng to bằng nearest-neighbour. Kết quả được cache theo nội dung + kích thước lưới.
// Thẻ <svg> bên ngoài giữ nguyên (className, viewBox) nên CSS cũ vẫn áp dụng; chỉ ruột đổi thành <image>.
// Chỉ bật khi nằm trong <PixelArtMode value> (nông trại); ngoài đó trả về SVG gốc.

export const PixelArtMode = createContext(false);

type SvgEl = ReactElement<SVGProps<SVGSVGElement> & { ref?: Ref<SVGSVGElement> }>;

const cache = new Map<string, string>();
const pending = new Map<string, Promise<string>>();
const OUT_SCALE = 8; // phóng sẵn ×8 để Safari có làm mượt khi thu nhỏ cũng không nhoè

type RGB = [number, number, number];
const NAMED: Record<string, RGB> = { white: [255, 255, 255], black: [0, 0, 0] };

function palette(markup: string): RGB[] {
    const out: RGB[] = [];
    const add = (c: RGB) => { if (!out.some((p) => p[0] === c[0] && p[1] === c[1] && p[2] === c[2])) out.push(c); };
    for (const m of markup.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
        const h = m[1].length === 3 ? m[1].replace(/./g, (x) => x + x) : m[1];
        add([parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
    }
    for (const m of markup.matchAll(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/gi)) add([+m[1], +m[2], +m[3]]);
    for (const m of markup.matchAll(/(?:fill|stroke|stop-color|color)="(white|black)"/gi)) add(NAMED[m[1].toLowerCase()]);
    return out;
}

async function rasterize(markup: string, w: number, h: number): Promise<string> {
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(img, 0, 0, w, h);
    const data = g.getImageData(0, 0, w, h);
    const d = data.data;
    const pal = palette(markup);
    for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 110) { d[i + 3] = 0; continue; }
        d[i + 3] = 255;
        if (!pal.length) continue;
        let best = pal[0], bd = Infinity;
        for (const p of pal) {
            const dr = p[0] - d[i], dg = p[1] - d[i + 1], db = p[2] - d[i + 2];
            const dist = dr * dr * 2 + dg * dg * 4 + db * db * 3; // gần với mắt người hơn khoảng cách RGB thuần
            if (dist < bd) { bd = dist; best = p; }
        }
        d[i] = best[0]; d[i + 1] = best[1]; d[i + 2] = best[2];
    }
    g.putImageData(data, 0, 0);
    const big = document.createElement('canvas');
    big.width = w * OUT_SCALE;
    big.height = h * OUT_SCALE;
    const bg = big.getContext('2d')!;
    bg.imageSmoothingEnabled = false;
    bg.drawImage(c, 0, 0, big.width, big.height);
    return big.toDataURL();
}

function unitOf(el: Element) {
    const v = parseFloat(getComputedStyle(el).getPropertyValue('--u'));
    return v > 0 ? v : 2;
}

export function Pixelated({ children, min = 8 }: { children: SvgEl; min?: number }) {
    const on = useContext(PixelArtMode);
    const vis = useRef<SVGSVGElement>(null);
    const tpl = useRef<HTMLSpanElement>(null);
    const [url, setUrl] = useState<string | null>(null);
    const vb = String(children.props.viewBox ?? '0 0 24 24').split(/[\s,]+/).map(Number);

    useLayoutEffect(() => {
        if (!on) return;
        const svg = vis.current, src = tpl.current?.querySelector('svg');
        if (!svg || !src) return;
        const r = svg.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return;
        // lưới theo đúng phần viewBox hiện trên màn (SVG mặc định "meet": co vừa khung, giữ tỉ lệ)
        const u = unitOf(svg);
        const s = Math.min(r.width / vb[2], r.height / vb[3]);
        const w = Math.max(min, Math.round((vb[2] * s) / u));
        const h = Math.max(1, Math.round((w * vb[3]) / vb[2]));
        const clone = src.cloneNode(true) as SVGSVGElement;
        clone.removeAttribute('class');
        clone.removeAttribute('style');
        clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        clone.setAttribute('width', String(w));
        clone.setAttribute('height', String(h));
        clone.setAttribute('color', getComputedStyle(svg).color); // currentColor
        const markup = new XMLSerializer().serializeToString(clone);
        const key = `${w}x${h}|${markup}`;
        const hit = cache.get(key);
        if (hit) { if (hit !== url) setUrl(hit); return; }
        let alive = true;
        let p = pending.get(key);
        if (!p) {
            p = rasterize(markup, w, h).then((s) => { cache.set(key, s); pending.delete(key); return s; });
            pending.set(key, p);
        }
        p.then((s) => alive && setUrl(s)).catch(() => { pending.delete(key); });
        return () => { alive = false; };
    });

    if (!on) return children;
    return (
        <>
            {cloneElement(children, {
                ref: vis,
                shapeRendering: undefined,
                children: url ? <image href={url} x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} preserveAspectRatio="none" style={{ imageRendering: 'pixelated' }} /> : null,
            })}
            <span hidden ref={tpl}>{children}</span>
        </>
    );
}
