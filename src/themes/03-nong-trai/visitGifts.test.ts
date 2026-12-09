import { expect, it } from 'vitest';
import { cloudBaseline, keepVisitGifts, newGameSave, selectSave } from '../../cloud/saveSync';
import { addVisitGifts, visitGiftReceipts } from './visitGifts';

const coins = 'e63ccad4-12eb-4697-9dc5-16830ce55f87';
const seeds = '53197972-89da-4611-a555-16a7717f5216';

it('credits a gift once even if the account reads the same requests again after spending it', () => {
    const { farm } = newGameSave();
    const gifted = addVisitGifts(farm, { [coins]: 'coins', [seeds]: 'radish' });
    expect(gifted.coins).toBe(farm.coins + 100);
    expect(gifted.seeds.radish).toBe(8);
    const spent = { ...gifted, coins: farm.coins, seeds: {} };
    expect(addVisitGifts(spent, { [coins]: 'coins', [seeds]: 'radish' })).toBe(spent);
});

it('preserves the other save’s receipts through a farm conflict without re-crediting gifts already in the chosen save', () => {
    const original = newGameSave();
    const cloud = { ...original, farm: addVisitGifts(original.farm, { [coins]: 'coins', [seeds]: 'rice' }) };
    const local = { ...original, farm: { ...addVisitGifts(original.farm, { [coins]: 'coins' }), coins: 7 } };
    expect(keepVisitGifts(local, cloud).farm).toMatchObject({ coins: 7, seeds: { rice: 8 } });
});

it('loads earned gifts with a newer cloud revision and rejects malformed saved receipts', () => {
    const original = newGameSave();
    const old = { revision: 1, save: original };
    const remote = { revision: 2, save: { ...original, farm: addVisitGifts(original.farm, { [coins]: 'coins' }) } };
    expect(selectSave(original, cloudBaseline(old), remote)).toMatchObject({
        kind: 'ready', save: { farm: { coins: original.farm.coins + 100, visitGifts: { [coins]: 'coins' } } },
    });
    expect(visitGiftReceipts({ [coins]: 'coins', [seeds]: 'unknown', invalid: 'rice' })).toEqual({ [coins]: 'coins' });
});
