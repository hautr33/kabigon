import { pond, pondLily } from './art';

// Ảnh nền cho bảng câu cá (100×56 điểm ảnh): bờ cỏ, cái ao giống hệt ao trong cảnh, hoa sen pixel.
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
    g.drawImage(pondLily(true), 18, 22);
    g.drawImage(pondLily(false), 66, 12);
    g.drawImage(pondLily(true), 68, 30);
    url = c.toDataURL();
    return url;
}
