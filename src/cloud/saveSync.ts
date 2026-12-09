import { activateProgress, completedLevels, PROGRESS_KEY, useProgress, type CompletedLevels } from '../store/progress';
import { activateFarmSave, farmSaveSnapshot, freshFarmSave, normalizeFarmSave, SAVE_KEY, useFarm, type FarmSave } from '../themes/03-nong-trai/store';
import { addVisitGifts } from '../themes/03-nong-trai/visitGifts';

export type GameSave = { farm: FarmSave; completed: CompletedLevels };
export type CloudSave = { save: GameSave; revision: number; farmOnly?: boolean };
export type SaveBaseline = { revision: number | null; synced: string | null };
export const newBaseline: SaveBaseline = { revision: null, synced: null };

export const accountSaveKey = (userId: string) => `kabigon.farm.account.${userId}.v1`;
const accountProgressKey = (userId: string) => `kabigon.progress.account.${userId}.v2`;
const baselineKey = (userId: string) => `${accountSaveKey(userId)}.sync`;

export const packSave = ({ farm, completed }: GameSave) => ({ version: 1, state: farm, completed });

export function unpackSave(value: unknown): GameSave {
    const envelope = value as { version?: unknown; state?: unknown; completed?: unknown } | null;
    if (envelope?.version !== 1) throw new Error('Unsupported game save');
    return { farm: normalizeFarmSave(envelope.state), completed: completedLevels(envelope.completed) };
}

function readFarm(key: string): FarmSave | null {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    const envelope = JSON.parse(raw) as { version?: unknown; state?: unknown } | null;
    if (key === SAVE_KEY && envelope?.version === 1) return normalizeFarmSave(envelope.state, true);
    return unpackSave(envelope).farm;
}

function readChapters(key: string): CompletedLevels {
    const raw = localStorage.getItem(key);
    if (raw === null) return {};
    const envelope = JSON.parse(raw) as { state?: { completed?: unknown } } | null;
    return completedLevels(envelope?.state?.completed);
}

export const guestChapters = () => readChapters(PROGRESS_KEY);
export const newGameSave = (): GameSave => ({ farm: freshFarmSave(), completed: {} });

export function readGameSave(userId?: string): GameSave | null {
    const farm = readFarm(userId ? accountSaveKey(userId) : SAVE_KEY);
    const completed = readChapters(userId ? accountProgressKey(userId) : PROGRESS_KEY);
    return farm || Object.keys(completed).length ? { farm: farm ?? freshFarmSave(), completed } : null;
}

export function activateGameSave(save: GameSave, userId?: string) {
    activateFarmSave(userId ? accountSaveKey(userId) : SAVE_KEY, save.farm, !!userId);
    activateProgress(userId ? accountProgressKey(userId) : PROGRESS_KEY, save.completed, !!userId);
}

export function snapshotGame(): GameSave {
    return {
        farm: farmSaveSnapshot(useFarm.getState()),
        completed: useProgress.getState().completed,
    };
}

// Postgres jsonb có thể đổi thứ tự khóa. So sánh nội dung thay vì thứ tự tuần tự hoá.
export const saveSignature = (save: GameSave | FarmSave): string =>
    JSON.stringify(save, (_key, value) => {
        if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
        return Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]]));
    });

export function readBaseline(userId: string): SaveBaseline {
    try {
        const raw = JSON.parse(localStorage.getItem(baselineKey(userId)) ?? 'null');
        if (!raw || !Number.isSafeInteger(raw.revision) || raw.revision < 1 || typeof raw.synced !== 'string') return newBaseline;
        return { revision: raw.revision, synced: raw.synced };
    } catch { return newBaseline; }
}

export function writeBaseline(userId: string, baseline: SaveBaseline) {
    localStorage.setItem(baselineKey(userId), JSON.stringify(baseline));
}

export const cloudBaseline = ({ save, revision }: CloudSave): SaveBaseline => ({ revision, synced: saveSignature(save) });

export type SaveSelection =
    | { kind: 'first' }
    | { kind: 'ready'; save: GameSave; baseline: SaveBaseline; chaptersOnDevice?: CompletedLevels }
    | { kind: 'conflict'; local: GameSave; remote: CloudSave; sameAccount: boolean };

export function baselineFarmSignature(baseline: SaveBaseline): string | null {
    if (!baseline.synced) return null;
    try {
        const saved = JSON.parse(baseline.synced);
        // Bản trước chỉ ghi nông trại trong mốc đồng bộ.
        const farm = saved.farm ?? saved;
        return saveSignature({ ...farm, visitGifts: farm.visitGifts ?? {} });
    } catch { return null; }
}

export function keepVisitGifts(chosen: GameSave, other: GameSave): GameSave {
    return { ...chosen, farm: addVisitGifts(chosen.farm, other.farm.visitGifts) };
}

export function selectSave(local: GameSave | null, baseline: SaveBaseline, remote: CloudSave | null): SaveSelection {
    if (!remote) {
        if (local && baseline.revision !== null) throw new Error('Cloud game save is missing');
        return local ? { kind: 'ready', save: local, baseline: newBaseline } : { kind: 'first' };
    }

    const remoteBaseline = cloudBaseline(remote);
    if (!local) return { kind: 'ready', save: remote.save, baseline: remoteBaseline };
    const completed = { ...remote.save.completed, ...local.completed };
    const localFarm = saveSignature(local.farm);
    const remoteFarm = saveSignature(remote.save.farm);
    const baselineFarm = baselineFarmSignature(baseline);

    if (localFarm === remoteFarm || localFarm === baselineFarm) {
        return { kind: 'ready', save: keepVisitGifts({ ...remote.save, completed }, local), baseline: remoteBaseline };
    }
    if (baseline.revision === remote.revision || remoteFarm === baselineFarm) {
        return { kind: 'ready', save: keepVisitGifts({ ...local, completed }, remote.save), baseline: remoteBaseline };
    }
    return { kind: 'conflict', local, remote, sameAccount: true };
}
