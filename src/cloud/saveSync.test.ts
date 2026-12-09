import { describe, expect, it } from 'vitest';
import { PROGRESS_KEY, useProgress } from '../store/progress';
import { SAVE_KEY, useFarm } from '../themes/03-nong-trai/store';
import { activateGameSave, cloudBaseline, newBaseline, newGameSave, packSave, readGameSave, saveSignature, selectSave, unpackSave } from './saveSync';

describe('cloud game save selection', () => {
    const initial = newGameSave();
    const remote = { save: initial, revision: 4 };
    const newerRemote = { save: { ...initial, farm: { ...initial.farm, coins: 301 } }, revision: 5 };
    const local = { ...initial, farm: { ...initial.farm, coins: 200 } };

    it('asks before opening a new account without progress', () => {
        expect(selectSave(null, newBaseline, null)).toEqual({ kind: 'first' });
        expect(selectSave(local, newBaseline, null)).toEqual({ kind: 'ready', save: local, baseline: newBaseline });
    });

    it('keeps offline farm changes when the cloud revision matches and asks if it has moved', () => {
        const baseline = cloudBaseline(remote);
        expect(selectSave(local, baseline, remote)).toEqual({ kind: 'ready', save: local, baseline });
        expect(selectSave(local, baseline, newerRemote)).toEqual({ kind: 'conflict', local, remote: newerRemote, sameAccount: true });
        expect(() => selectSave(local, baseline, null)).toThrow();
    });

    it('loads a newer cloud farm and keeps locally completed chapters', () => {
        const localWithStars = { ...initial, completed: { 'sao-bang-12': true } };
        const newerWithStars = { ...newerRemote, save: { ...newerRemote.save, completed: { 'banh-cong-thuc': true } } };
        expect(selectSave(localWithStars, cloudBaseline(remote), newerWithStars)).toEqual({
            kind: 'ready',
            save: { ...newerWithStars.save, completed: { 'sao-bang-12': true, 'banh-cong-thuc': true } },
            baseline: cloudBaseline(newerWithStars),
        });
    });

    it('keeps local farm work when only chapter progress changed remotely, including with an old baseline', () => {
        const cloudWithStars = { revision: 5, save: { ...initial, completed: { 'banh-cong-thuc': true } } };
        expect(selectSave(local, { revision: 4, synced: saveSignature(initial.farm) }, cloudWithStars)).toEqual({
            kind: 'ready',
            save: { ...local, completed: { 'banh-cong-thuc': true } },
            baseline: cloudBaseline(cloudWithStars),
        });
    });

    it('reads a farm-only payload and round-trips new chapters', () => {
        const reordered = { ...initial.farm, tree: { ready: false, drops: 0, picked: 0 } };
        expect(saveSignature(reordered)).toBe(saveSignature(initial.farm));
        const old = { ...initial.farm, seeds: undefined, codes: undefined };
        const decoded = unpackSave(JSON.parse(JSON.stringify({ version: 1, state: old })));
        expect(decoded.farm.seeds).toEqual({});
        expect(decoded.farm.codes).toEqual({});
        expect(decoded.completed).toEqual({});
        const newSave = { ...initial, completed: { 'sao-bang-12': true, 'banh-cong-thuc': true } };
        expect(unpackSave(packSave(newSave)).completed).toEqual(newSave.completed);
        expect(() => unpackSave({ version: 2, state: initial.farm })).toThrow();
    });

    it('imports a partial pre-login save with chapter progress and leaves the original on the device', () => {
        const old = JSON.stringify({ version: 1, state: { coins: 1234, level: 5, tree: { picked: 4, ready: true } } });
        localStorage.setItem(SAVE_KEY, old);
        localStorage.setItem(PROGRESS_KEY, JSON.stringify({ state: { completed: { 'sao-bang-12': true } } }));
        try {
            const imported = readGameSave();
            expect(imported?.farm).toMatchObject({ coins: 1234, level: 5, tree: { picked: 4, ready: true, drops: 0 } });
            expect(imported?.completed).toEqual({ 'sao-bang-12': true });
            expect(localStorage.getItem(SAVE_KEY)).toBe(old);
        } finally {
            localStorage.removeItem(SAVE_KEY);
            localStorage.removeItem(PROGRESS_KEY);
        }
    });

    it('keeps guest, account and other-account progress separate', () => {
        const guest = { ...initial, completed: { 'sao-bang-12': true } };
        const guestFarmRaw = JSON.stringify({ version: 1, state: guest.farm });
        const guestProgressRaw = JSON.stringify({ version: 0, state: { completed: guest.completed } });
        localStorage.setItem(SAVE_KEY, guestFarmRaw);
        localStorage.setItem(PROGRESS_KEY, guestProgressRaw);
        try {
            const account = { ...initial, completed: { 'banh-cong-thuc': true } };
            activateGameSave(account, 'alice');
            useProgress.getState().markCompleted('sao-bang-24');
            expect(readGameSave('alice')?.completed).toEqual({ 'banh-cong-thuc': true, 'sao-bang-24': true });
            activateGameSave(initial, 'bob');
            expect(useProgress.getState().completed).toEqual({});
            expect(useFarm.getState().coins).toBe(initial.farm.coins);
            expect(localStorage.getItem(SAVE_KEY)).toBe(guestFarmRaw);
            expect(localStorage.getItem(PROGRESS_KEY)).toBe(guestProgressRaw);
        } finally {
            activateGameSave(guest);
            localStorage.clear();
        }
    });
});
