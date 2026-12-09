// Mã quà: chuẩn hoá chữ bé gõ rồi băm SHA-256 để so với GIFT_CODES (data.ts).
// Chỉ lưu hash trong repo công khai: đọc source không thấy mã gốc. Game không có server
// nên đây là che giấu, không phải bảo mật thật — ai sửa bản lưu vẫn tự cộng được tài nguyên.
// scripts/giftcode.mjs phải dùng đúng cùng cách chuẩn hoá và tiền tố SALT.

import { CROP_ORDER, GIFT_LIMITS, ITEM_ORDER, type GiftCodeReward } from './data';

export const GIFT_SALT = 'kabigon-gift:';

// Bỏ dấu tiếng Việt, khoảng trắng, gạch nối; viết hoa. "Trăm iu - 2026" → "TRAMIU2026"
export function normalizeCode(raw: string): string {
    return raw
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[đĐ]/g, 'D')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '');
}

// null khi trình duyệt không có Web Crypto (trang mở qua http không bảo mật)
export async function hashCode(raw: string): Promise<string | null> {
    const code = normalizeCode(raw);
    const subtle = globalThis.crypto?.subtle;
    if (!code || !subtle) return null;
    const buf = await subtle.digest('SHA-256', new TextEncoder().encode(GIFT_SALT + code));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

// Mã ngẫu nhiên cho anh tạo nhanh: bỏ chữ dễ nhầm (O/0, I/1).
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function randomCode(len = 8): string {
    const bytes = new Uint8Array(len);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => CODE_ABC[b % CODE_ABC.length]).join('');
}

const amount = (v: unknown, cap: number) => (Number.isSafeInteger(v) && (v as number) >= 1 && (v as number) <= cap ? (v as number) : undefined);

function bag<K extends string>(v: unknown, keys: readonly K[]): Partial<Record<K, number>> | undefined {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
    const out: Partial<Record<K, number>> = {};
    for (const k of keys) {
        const n = amount((v as Record<string, unknown>)[k], GIFT_LIMITS.each);
        if (n) out[k] = n;
    }
    return Object.keys(out).length ? out : undefined;
}

// Quà từ máy chủ là dữ liệu ngoài: chỉ giữ khoá biết trước, số nguyên trong trần GIFT_LIMITS. Rỗng → null.
export function sanitizeGiftReward(raw: unknown): GiftCodeReward | null {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const r = raw as Record<string, unknown>;
    const gift: GiftCodeReward = {};
    const coins = amount(r.coins, GIFT_LIMITS.coins), hearts = amount(r.hearts, GIFT_LIMITS.hearts), fertilizer = amount(r.fertilizer, GIFT_LIMITS.fertilizer);
    if (coins) gift.coins = coins;
    if (hearts) gift.hearts = hearts;
    if (fertilizer) gift.fertilizer = fertilizer;
    const seeds = bag(r.seeds, CROP_ORDER), items = bag(r.items, ITEM_ORDER);
    if (seeds) gift.seeds = seeds;
    if (items) gift.items = items;
    return Object.keys(gift).length ? gift : null;
}
