import { pond } from './art';
import { sheetImg } from './assets';

// Ảnh nền cho bảng câu cá (100×56 điểm ảnh): bờ cỏ, cái ao giống hệt ao trong cảnh, lá sen Sprout Lands.
// Phao, dây câu vẽ đè bằng SVG nét sắc trong FishingModal (cùng hệ toạ độ 100×56).
export const POND_W = 100, POND_H = 56;

let url = '';
export function fishPondUrl() {
    if (url) return url;
    const c = document.createElement('canvas');
    c.width = POND_W;
    c.height = POND_H;
    const g = c.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#a9d16f';
    g.fillRect(0, 0, POND_W, POND_H);
    // cỏ & hoa nhỏ quanh bờ
    let s = 7;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 70; k++) {
        const x = Math.floor(r() * POND_W), y = Math.floor(r() * POND_H);
        if (r() < 0.75) { g.fillStyle = '#86b858'; g.fillRect(x, y, 1, 2); g.fillRect(x + 2, y, 1, 2); g.fillStyle = '#c3e38a'; g.fillRect(x + 1, y - 1, 1, 2); }
        else { g.fillStyle = ['#ffffff', '#ffe27a', '#ffc2d4'][k % 3]; g.fillRect(x, y, 1, 1); }
    }
    g.drawImage(pond(), 8, 3);
    const lily = sheetImg('biom');
    if (lily) for (const [x, y] of [[18, 22], [66, 12], [70, 34]]) g.drawImage(lily, 112, 64, 16, 16, x, y, 16, 16);
    url = c.toDataURL();
    return url;
}
