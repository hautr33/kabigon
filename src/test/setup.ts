// Vitest chạy trên Node (không có trình duyệt). Vài module đọc `window.location.search`
// ngay lúc import (?date=, ?farmdev...) nên giả lập một `window` tối thiểu.
if (typeof window === 'undefined') {
    (globalThis as any).window = { location: { search: '' } };
}

// localStorage tối thiểu trong bộ nhớ (store nông trại tự lưu qua zustand persist)
if (typeof (globalThis as any).localStorage === 'undefined') {
    const mem = new Map<string, string>();
    (globalThis as any).localStorage = {
        getItem: (k: string) => mem.get(k) ?? null,
        setItem: (k: string, v: string) => { mem.set(k, String(v)); },
        removeItem: (k: string) => { mem.delete(k); },
        clear: () => mem.clear(),
    };
}
if ((globalThis as any).window && !(globalThis as any).window.localStorage) (globalThis as any).window.localStorage = (globalThis as any).localStorage;
