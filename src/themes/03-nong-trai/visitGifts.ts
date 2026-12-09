import type { FarmSave } from './store';

export const VISIT_GIFTS = {
    coins: 100, hearts: 2, fertilizer: 3, radish: 8, carrot: 8, rice: 8, corn: 8,
} as const;
export type VisitGiftKind = keyof typeof VISIT_GIFTS;
export type VisitGiftReceipts = Record<string, VisitGiftKind>;

export const isVisitGift = (kind: unknown): kind is VisitGiftKind =>
    typeof kind === 'string' && Object.hasOwn(VISIT_GIFTS, kind);
export const isVisitId = (id: unknown): id is string => typeof id === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

export function visitGiftReceipts(value: unknown): VisitGiftReceipts {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([id, kind]) => isVisitId(id) && isVisitGift(kind)));
}

// Giữ dấu nhận trong cùng bản lưu với số dư. Nếu két quà đã dùng rồi, dấu nhận vẫn còn.
export function addVisitGifts(farm: FarmSave, incoming: VisitGiftReceipts): FarmSave {
    const gifts = Object.entries(incoming).filter(([id]) => !Object.hasOwn(farm.visitGifts, id));
    if (!gifts.length) return farm;
    const next = { ...farm, seeds: { ...farm.seeds }, visitGifts: { ...farm.visitGifts } };
    for (const [id, kind] of gifts) {
        const amount = VISIT_GIFTS[kind];
        if (kind === 'coins' || kind === 'hearts' || kind === 'fertilizer') next[kind] += amount;
        else next.seeds[kind] = (next.seeds[kind] ?? 0) + amount;
        next.visitGifts[id] = kind;
    }
    return next;
}
