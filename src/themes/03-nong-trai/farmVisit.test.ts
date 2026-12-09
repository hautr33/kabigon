import { describe, expect, it } from 'vitest';
import { createFarmVisit, FARM_VISIT_NOTE_LIMIT, parseFarmVisit } from './farmVisit';
import { useFarm } from './store';

describe('farm visit files', () => {
    const initial = useFarm.getInitialState();
    const at = new Date('2026-12-07T12:00:00Z');

    it('round-trips a snapshot and a request without including private progress', () => {
        const snapshot = createFarmVisit({
            ...initial,
            now: () => at.getTime() + 0.5,
            plots: initial.plots.map((p, i) => i === 1 ? { ...p, ready: at.getTime() + 2500.5, next: 123, events: 1 } : p),
            animals: [{ id: 42, kind: 'chicken', fed: at.getTime() + 0.5 }],
        }, '  Tưới củ cải giúp em nhé.\nCảm ơn anh!  ', at);
        const parsed = parseFarmVisit(JSON.stringify(snapshot));

        expect(parsed.note).toBe('Tưới củ cải giúp em nhé.\nCảm ơn anh!');
        expect(parsed.farm).toEqual({
            plots: snapshot.farm.plots.map((p) => JSON.parse(JSON.stringify(p))),
            animals: [{ id: 1, kind: 'chicken', fed: at.getTime() + 0.5 }],
            decor: snapshot.farm.decor,
            level: initial.level,
            tree: { picked: initial.tree.picked, ready: initial.tree.ready },
        });
        expect(parsed.farm.plots[1]).not.toHaveProperty('next');
        expect(parsed.farm).not.toHaveProperty('letters');
        expect(parsed.farm).not.toHaveProperty('secrets');
        expect(parsed.farm.tree).not.toHaveProperty('order');
    });

    it('rejects full saves, unsupported versions, and invalid scene values', () => {
        const visit = createFarmVisit(initial, '', at);
        expect(() => parseFarmVisit(JSON.stringify({ state: initial, version: 1 }))).toThrow();
        expect(() => parseFarmVisit(JSON.stringify({ ...visit, version: 2 }))).toThrow();
        expect(() => parseFarmVisit(JSON.stringify({ ...visit, note: 'a'.repeat(FARM_VISIT_NOTE_LIMIT + 1) }))).toThrow();
        for (const plot of [{ s: 'planted', crop: 'constructor' }, { s: 'wild', weeds: 4 }]) {
            expect(() => parseFarmVisit(JSON.stringify({
                ...visit, farm: { ...visit.farm, plots: [plot, ...visit.farm.plots.slice(1)] },
            }))).toThrow();
        }
        expect(() => parseFarmVisit(JSON.stringify({ ...visit, farm: { ...visit.farm, animals: [{ id: 1, kind: 'fox' }] } }))).toThrow();
    });
});
