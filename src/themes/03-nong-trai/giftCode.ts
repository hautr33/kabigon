// Mã quà: chuẩn hoá chữ bé gõ rồi băm SHA-256 để so với GIFT_CODES (data.ts).
// Chỉ lưu hash trong repo công khai: đọc source không thấy mã gốc. Game không có server
// nên đây là che giấu, không phải bảo mật thật — ai sửa bản lưu vẫn tự cộng được tài nguyên.
// scripts/giftcode.mjs phải dùng đúng cùng cách chuẩn hoá và tiền tố SALT.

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
