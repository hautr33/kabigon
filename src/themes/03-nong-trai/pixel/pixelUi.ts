import { assetUrl } from '../../../core/assets';

// Gán đường dẫn ảnh khung UI pixel (Sprout Lands UI Pack, public/assets/pixel/ui) vào biến CSS --ui-*,
// để farm-pixel.css dùng được mà vẫn đúng đường dẫn khi build lên GitHub Pages (base './').
const FRAMES = [
    'panel-cream', 'panel-cream-down', 'panel-white', 'panel-white-down', 'panel-wood',
    'panel-green', 'panel-green-down', 'panel-butter', 'panel-butter-down', 'panel-pink', 'panel-pink-down',
    'slot-light', 'slot-butter', 'cursor', 'cursor-point', 'cursor-hold',
];

// Font pixel tự host (OFL, public/assets/fonts). VT323 nét nhỏ hơn font thường cùng cỡ → phóng 118% (sizeAdjust)
// để giữ nguyên các cỡ chữ đang đặt trong farm.css.
const FONTS: [family: string, file: string, size: string][] = [
    ['FmPixel', 'VT323-Regular.ttf', '118%'],
    ['FmTitle', 'Tiny5-Regular.ttf', '100%'],
];

let done = false;
export function installPixelUi() {
    if (done) return;
    done = true;
    const root = document.documentElement.style;
    // đường dẫn tuyệt đối: url() trong biến CSS được hiểu theo file CSS dùng nó, không theo trang
    const abs = (f: string) => new URL(assetUrl(`pixel/ui/${f}.png`), document.baseURI).href;
    for (const f of FRAMES) root.setProperty(`--ui-${f}`, `url("${abs(f)}")`);
    if (typeof FontFace !== 'undefined') {
        for (const [family, file, size] of FONTS) {
            const url = new URL(assetUrl(`fonts/${file}`), document.baseURI).href;
            const face = new FontFace(family, `url("${url}")`, { sizeAdjust: size, display: 'swap' } as FontFaceDescriptors);
            document.fonts.add(face);
            face.load().catch(() => { /* mất mạng: dùng font dự phòng */ });
        }
    }
    // tải trước để lần đầu bấm nút không bị chớp khung
    for (const f of FRAMES) { const i = new Image(); i.src = abs(f); }
}
