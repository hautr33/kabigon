import { today } from '../../core/dates';
import { qaHas, qaParam } from '../../core/qa';

// Thời gian của nông trại = giờ thật (cây vẫn lớn khi bé thoát game).
// Thử nghiệm qua URL (chỉ dev / build QA — xem core/qa.ts):
//   ?farmdev      → thời gian trong nông trại chạy nhanh gấp 30 lần, Cây Thương Thương tưới bao nhiêu lần cũng được
//   ?farmdev=120  → nhanh gấp 120 lần
//   ?farmhour=20  → giả làm 20 giờ (xem nông trại ban đêm / hoàng hôn)
export const FARM_DEV = qaHas('farmdev');
export const FARM_SPEED = FARM_DEV ? Math.max(1, Number(qaParam('farmdev')) || 30) : 1;
const fh = qaParam('farmhour');
export const FORCE_HOUR = fh !== null && fh !== '' && Number.isFinite(Number(fh)) ? ((Number(fh) % 24) + 24) % 24 : null;

export const MIN = 60_000;

const pad = (n: number) => String(n).padStart(2, '0');

// Khoá theo ngày (lịch) — dùng cho việc "mỗi ngày tưới cây một lần". Theo `?date=` nếu có.
export const dayKey = (d = today()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Giờ trong ngày, số thực 0..24
export function hourOfDay(d = new Date()) {
    return FORCE_HOUR ?? d.getHours() + d.getMinutes() / 60;
}

// Ánh sáng theo giờ: day 0 (đêm) → 1 (ngày) · dusk 0..1: độ ửng cam của bình minh / hoàng hôn
export const NIGHT_LIGHT_THRESHOLD = 0.25;
const KEYS: [hour: number, day: number, dusk: number][] = [
    [0, 0, 0], [4.6, 0, 0], [5.4, 0.3, 0.75], [6.3, 0.85, 0.45], [7.2, 1, 0], [16.4, 1, 0],
    [17.3, 0.9, 0.6], [18.1, 0.55, 1], [18.9, 0.18, 0.45], [19.6, 0, 0], [24, 0, 0],
];

export function lighting(h = hourOfDay()) {
    for (let i = 1; i < KEYS.length; i++) {
        const [h1, d1, k1] = KEYS[i];
        if (h <= h1) {
            const [h0, d0, k0] = KEYS[i - 1];
            const t = (h - h0) / (h1 - h0 || 1);
            const e = t * t * (3 - 2 * t);
            return { day: d0 + (d1 - d0) * e, dusk: k0 + (k1 - k0) * e };
        }
    }
    return { day: 0, dusk: 0 };
}

// Vị trí mặt trời trên bầu trời: 0 (mọc, bên trái) → 1 (lặn, bên phải); ngoài 5..19.5 giờ thì đã lặn
export const sunPath = (h = hourOfDay()) => Math.min(1, Math.max(0, (h - 5.2) / (19.4 - 5.2)));

// Đếm ngược: "45 giây", "02:15", "1:20:05"
export function fmtLeft(ms: number) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    if (s < 60) return `${s} giây`;
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

// Thời gian lớn của cây (ghi trên thẻ hạt giống): "1 phút", "40 phút", "2 giờ"
export function fmtDuration(min: number) {
    if (min < 60) {
        const m = Math.floor(min), s = Math.round((min - m) * 60);
        return s ? (m ? `${m} phút ${s} giây` : `${s} giây`) : `${m} phút`;
    }
    const h = Math.floor(min / 60), m = Math.round(min % 60);
    return m ? `${h} giờ ${m} phút` : `${h} giờ`;
}
