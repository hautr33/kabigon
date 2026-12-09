import { createClient } from '@supabase/supabase-js';
import { qaHas } from '../core/qa';
import { createFarmSnapshot } from '../themes/03-nong-trai/farmVisit';
import { packSave, unpackSave, type CloudSave, type GameSave } from './saveSync';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const localQaSave = import.meta.env.MODE === 'qa'
    || ['cheat', 'farmdev', 'farmreset', 'farmhour', 'farmseason', 'farmweather', 'date'].some(qaHas);

export const farmClient = url && key
    ? createClient(url, key, { auth: { storageKey: 'kabigon.supabase.auth', detectSessionInUrl: false } })
    : null;

export async function fetchCloudSave(userId: string): Promise<CloudSave | null> {
    const { data, error } = await farmClient!.from('farm_saves')
        .select('save,revision').eq('user_id', userId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    if (!Number.isSafeInteger(data.revision) || data.revision < 1) throw new Error('Invalid farm save revision');
    return {
        save: unpackSave(data.save), revision: data.revision,
        farmOnly: !Object.hasOwn(data.save, 'completed'),
    };
}

export async function writeCloudSave(userId: string, save: GameSave, revision: number | null): Promise<number | null> {
    const table = farmClient!.from('farm_saves');
    const payload = { ...packSave(save), visit: createFarmSnapshot(save.farm) };
    if (revision === null) {
        const { error } = await table.insert({ user_id: userId, save: payload });
        if (error?.code === '23505') return null;
        if (error) throw error;
        return 1;
    }
    const next = revision + 1;
    const { data, error } = await table.update({ save: payload, revision: next, updated_at: new Date().toISOString() })
        .eq('user_id', userId).eq('revision', revision).select('revision').maybeSingle();
    if (error) throw error;
    return data?.revision ?? null;
}
