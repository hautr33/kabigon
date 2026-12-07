// Người chơi bật "giảm chuyển động" trong cài đặt máy → bỏ pháo giấy, icon bay, camera lia;
// chỉ giữ phản hồi tĩnh (chữ hiện/mờ tại chỗ). Theo dõi thay đổi lúc đang chơi.
let reduced = false;
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduced = mq.matches;
    mq.addEventListener?.('change', (e) => { reduced = e.matches; });
}
let forced: boolean | null = null; // menu cheat (dev / QA): giả lập cài đặt "giảm chuyển động"
export const reducedMotion = () => forced ?? reduced;
export function forceReducedMotion(v: boolean | null) {
    forced = v;
    document.documentElement.classList.toggle('qa-reduced-motion', v === true);
}
