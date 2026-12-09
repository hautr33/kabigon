// Mã quà online: anh (giver) tạo / xem / xoá, bé (recipient) đổi. Máy chủ chỉ giữ hash (giftCode.hashCode).
// RPC ở supabase/migrations/202612090001_gift_codes.sql. Quà máy chủ trả về luôn lọc lại bằng sanitizeGiftReward.
import type { GiftCodeReward } from '../themes/03-nong-trai/data';
import { sanitizeGiftReward } from '../themes/03-nong-trai/giftCode';
import { farmClient } from './supabase';

export type OnlineGiftCode = { hash: string; reward: GiftCodeReward; note: string; createdAt: string; redeemedAt: string | null };
export type RedeemedGift = { reward: GiftCodeReward; note: string };

export const onlineGiftCodes = () => farmClient !== null;

async function rpc(name: string, args?: Record<string, unknown>): Promise<unknown> {
    if (!farmClient) throw new Error('Gift codes need sign-in');
    const { error, data } = await farmClient.rpc(name, args);
    if (error) throw error;
    return data;
}

/** Máy chủ từ chối vì không đúng vai trò / chưa đăng nhập (khác lỗi mạng) */
export const isDenied = (e: unknown) => (e as { code?: string } | null)?.code === '42501';

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

export async function createGiftCode(hash: string, reward: GiftCodeReward, note: string): Promise<'ok' | 'exists'> {
    try {
        await rpc('kabigon_create_gift_code', { p_hash: hash, p_reward: reward, p_note: note });
        return 'ok';
    } catch (e) {
        if ((e as { code?: string }).code === '23505') return 'exists';
        throw e;
    }
}

export async function listGiftCodes(): Promise<OnlineGiftCode[]> {
    const data = await rpc('kabigon_list_gift_codes');
    if (!Array.isArray(data)) throw new Error('Invalid gift code list');
    return data.flatMap((c): OnlineGiftCode[] => {
        const reward = sanitizeGiftReward(c?.reward);
        if (!reward || typeof c.hash !== 'string' || typeof c.createdAt !== 'string') return [];
        return [{ hash: c.hash, reward, note: text(c.note, 280), createdAt: c.createdAt, redeemedAt: typeof c.redeemedAt === 'string' ? c.redeemedAt : null }];
    });
}

export const deleteGiftCode = (hash: string) => rpc('kabigon_delete_gift_code', { p_hash: hash }).then(() => undefined);

// null = mã không có trên máy chủ (hoặc đã có người khác đổi)
export async function redeemGiftCode(hash: string): Promise<RedeemedGift | null> {
    const data = await rpc('kabigon_redeem_gift_code', { p_hash: hash }) as { reward?: unknown; note?: unknown } | null;
    if (!data) return null;
    const reward = sanitizeGiftReward(data.reward);
    return reward ? { reward, note: text(data.note, 280) } : null;
}
