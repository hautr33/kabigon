// Tham số thử nghiệm qua URL (?date=, ?all, ?farmdev, ?farmhour=, ?farmseason=, ?farmreset).
// Chỉ có hiệu lực khi chạy dev (`npm run dev`, vitest) hoặc bản build QA riêng (`npm run build:qa`, không deploy).
// Bản phát cho bé (production) luôn bỏ qua: không xoá save, không lệch giờ nông trại, không mở quà trước ngày.
export const QA_ENABLED = import.meta.env.DEV || import.meta.env.MODE === 'qa';

const params = new URLSearchParams(QA_ENABLED ? window.location.search : '');

export const qaHas = (key: string) => params.has(key);
export const qaParam = (key: string) => params.get(key);
