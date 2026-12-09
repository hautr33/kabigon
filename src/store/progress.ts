import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Tiến độ người chơi (màn nào đã qua) — tự lưu vào localStorage.
export const PROGRESS_KEY = 'kabigon.progress.v2';
export type CompletedLevels = Record<string, boolean>;
type ProgressState = {
    completed: CompletedLevels;
    markCompleted: (levelId: string) => void;
};

export const useProgress = create<ProgressState>()(
    persist(
        (set) => ({
            completed: {},
            markCompleted: (id) => set((s) => ({ completed: { ...s.completed, [id]: true } })),
        }),
        { name: PROGRESS_KEY, partialize: ({ completed }) => ({ completed }) },
    ),
);

export function completedLevels(value: unknown): CompletedLevels {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([id, done]) => /^[a-z0-9-]+$/.test(id) && done === true));
}

export function activateProgress(key: string, completed: CompletedLevels, write = true) {
    const storage = useProgress.persist.getOptions().storage;
    if (!write) useProgress.persist.setOptions({ storage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } });
    useProgress.persist.setOptions({ name: key });
    try { useProgress.setState({ completed }); }
    finally { if (!write) useProgress.persist.setOptions({ storage }); }
}

if (typeof window.addEventListener === 'function') {
    window.addEventListener('storage', (e) => {
        if (e.key === useProgress.persist.getOptions().name) void useProgress.persist.rehydrate();
    });
}
