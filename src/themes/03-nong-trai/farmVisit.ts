import { hourOfDay } from './clock';
import { ANIMALS, CROPS, DECOR_ORDER, MAX_LEVEL, PLOT_CELLS, TREE } from './data';
import type { FarmSceneState } from './FarmScene';
import { SEASON_COUNT, seasonIndex } from './seasons';
import type { FarmSave, FarmState, Plot } from './store';

export const FARM_VISIT_NOTE_LIMIT = 280;
export const FARM_VISIT_FILE_LIMIT = 32 * 1024;

export type FarmVisit = {
    kind: 'kabigon-farm-visit';
    version: 1;
    capturedAt: number;
    farmTime: number;
    hour: number;
    season: number;
    note: string;
    farm: Omit<FarmSceneState, 'secrets'>;
};

export function createFarmVisit(s: FarmState, note: string, at = new Date()): FarmVisit {
    return createFarmSnapshot(s, note, at, s.now());
}

export function createFarmSnapshot(s: FarmSave, note = '', at = new Date(), farmTime = at.getTime() + s.clockOffset): FarmVisit {
    return {
        kind: 'kabigon-farm-visit',
        version: 1,
        capturedAt: at.getTime(),
        farmTime,
        hour: hourOfDay(at),
        season: seasonIndex(),
        note: note.trim().slice(0, FARM_VISIT_NOTE_LIMIT),
        farm: {
            plots: s.plots.map(({ s, crop, at, ready, dry, weeds, bugs, regrow }) => ({ s, crop, at, ready, dry, weeds, bugs, regrow })),
            animals: s.animals.map(({ kind, fed }, i) => ({ id: i + 1, kind, fed })),
            decor: Object.fromEntries(DECOR_ORDER.filter((id) => s.decor[id]).map((id) => [id, true])),
            level: s.level,
            tree: { picked: s.tree.picked, ready: s.tree.ready },
        },
    };
}

const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const int = (v: unknown, min: number, max: number): v is number =>
    typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;
const timestamp = (v: unknown): v is number => typeof v === 'number' && v >= 0 && v <= 8.64e15;
const booleanOrMissing = (v: unknown) => v === undefined || typeof v === 'boolean';
const timestampOrMissing = (v: unknown) => v === undefined || timestamp(v);
const PLOT_STATES = new Set(['locked', 'wild', 'tilled', 'planted', 'withered']);

function validPlot(p: unknown): p is Plot {
    return record(p) && typeof p.s === 'string' && PLOT_STATES.has(p.s)
        && (p.crop === undefined || (typeof p.crop === 'string' && Object.hasOwn(CROPS, p.crop)))
        && timestampOrMissing(p.at) && timestampOrMissing(p.ready)
        && booleanOrMissing(p.dry) && booleanOrMissing(p.regrow)
        && (p.weeds === undefined || int(p.weeds, 0, 3))
        && (p.bugs === undefined || int(p.bugs, 0, 3));
}

function validFarm(farm: unknown): farm is FarmVisit['farm'] {
    if (!record(farm) || !int(farm.level, 1, MAX_LEVEL)) return false;
    const { plots, animals, decor, tree } = farm;
    return Array.isArray(plots) && plots.length === PLOT_CELLS.length && plots.every(validPlot)
        && Array.isArray(animals) && animals.length <= Object.values(ANIMALS).reduce((n, a) => n + a.max, 0)
        && animals.every((a, i) => record(a) && a.id === i + 1 && typeof a.kind === 'string'
            && Object.hasOwn(ANIMALS, a.kind) && timestampOrMissing(a.fed))
        && record(decor) && Object.entries(decor).every(([id, on]) => Object.hasOwn(DECOR_KEYS, id) && on === true)
        && record(tree) && int(tree.picked, 0, TREE.total) && typeof tree.ready === 'boolean';
}

const DECOR_KEYS = Object.fromEntries(DECOR_ORDER.map((id) => [id, true]));

export function parseFarmVisit(raw: string): FarmVisit {
    const visit: unknown = JSON.parse(raw);
    if (!record(visit) || visit.kind !== 'kabigon-farm-visit' || visit.version !== 1
        || !timestamp(visit.capturedAt) || !timestamp(visit.farmTime)
        || typeof visit.hour !== 'number' || !(visit.hour >= 0 && visit.hour < 24)
        || !int(visit.season, 0, SEASON_COUNT - 1)
        || typeof visit.note !== 'string' || visit.note.length > FARM_VISIT_NOTE_LIMIT
        || !validFarm(visit.farm)) {
        throw new Error('Invalid farm visit');
    }
    const { plots, animals, decor, level, tree } = visit.farm;
    return {
        kind: visit.kind, version: visit.version, capturedAt: visit.capturedAt,
        farmTime: visit.farmTime, hour: visit.hour, season: visit.season, note: visit.note,
        farm: { plots, animals, decor, level, tree },
    };
}
