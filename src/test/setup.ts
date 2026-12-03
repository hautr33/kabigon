// Vitest chạy trên Node (không có trình duyệt). Vài module đọc `window.location.search`
// ngay lúc import (?date=, ?farmdev...) nên giả lập một `window` tối thiểu.
if (typeof window === 'undefined') {
    (globalThis as any).window = { location: { search: '' } };
}
