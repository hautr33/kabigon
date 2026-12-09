import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { createFarmVisit, parseFarmVisit } from '../themes/03-nong-trai/farmVisit';
import { activeFarmSaveKey, useFarm } from '../themes/03-nong-trai/store';
import { addVisitGifts, isVisitGift, isVisitId, type VisitGiftKind } from '../themes/03-nong-trai/visitGifts';
import { accountSaveKey } from './saveSync';
import { farmClient } from './supabase';

export type VisitRequest = { id: string; kind: VisitGiftKind; note: string; createdAt: string; sentAt: string | null };
type VisitStatus = { invitedAt: string | null; requests: VisitRequest[] };

const noVisit: VisitStatus = { invitedAt: null, requests: [] };

function readStatus(value: unknown): VisitStatus {
    if (!value || typeof value !== 'object') throw new Error('Invalid farm visit status');
    const status = value as Partial<VisitStatus>;
    if (!(status.invitedAt === null || typeof status.invitedAt === 'string') || !Array.isArray(status.requests)) {
        throw new Error('Invalid farm visit status');
    }
    return {
        invitedAt: status.invitedAt,
        requests: status.requests.filter((r) => r && isVisitId(r.id) && isVisitGift(r.kind)
            && typeof r.note === 'string' && typeof r.createdAt === 'string' && (r.sentAt === null || typeof r.sentAt === 'string')),
    };
}

async function rpc(name: string, args?: Record<string, unknown>): Promise<unknown> {
    const { error, data } = await farmClient!.rpc(name, args);
    if (error) throw error;
    return data;
}

export async function openOnlineVisit() {
    const snapshot = await rpc('kabigon_open_visit');
    if (!snapshot) throw new Error('No farm visit invitation');
    return parseFarmVisit(JSON.stringify(snapshot));
}

export function useFarmSocial(userId: string, role: 'recipient' | 'giver', enabled = true) {
    const [status, setStatus] = useState(noVisit);
    const [loading, setLoading] = useState(enabled);
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);
    const generation = useRef(0);
    const busyRef = useRef(false);

    const refresh = useCallback(async () => {
        const seq = ++generation.current;
        try {
            const visit = readStatus(await rpc('kabigon_visit_status'));
            if (generation.current !== seq) return;
            if (role === 'recipient' && activeFarmSaveKey() === accountSaveKey(userId)) {
                const farm = useFarm.getState();
                const receipts = Object.fromEntries(visit.requests.filter((r) => r.sentAt).map((r) => [r.id, r.kind]));
                const next = addVisitGifts(farm, receipts);
                if (next !== farm) useFarm.setState(next);
            }
            setStatus(visit);
            setFailed(false);
        } catch {
            if (generation.current === seq) setFailed(true);
        } finally {
            if (generation.current === seq) setLoading(false);
        }
    }, [role, userId]);

    useEffect(() => {
        if (!enabled) return;
        const update = () => { if (!busyRef.current && navigator.onLine) void refresh(); };
        void refresh();
        const timer = window.setInterval(update, 12_000);
        window.addEventListener('online', update);
        window.addEventListener('focus', update);
        return () => {
            generation.current++;
            clearInterval(timer);
            window.removeEventListener('online', update);
            window.removeEventListener('focus', update);
        };
    }, [enabled, refresh]);

    async function change(name: string, args: Record<string, unknown>) {
        if (busyRef.current || !enabled) return false;
        busyRef.current = true;
        setBusy(true);
        const seq = ++generation.current;
        try {
            await rpc(name, args);
            if (generation.current === seq) await refresh();
            return true;
        } catch {
            if (generation.current === seq) setFailed(true);
            return false;
        } finally {
            busyRef.current = false;
            setBusy(false);
        }
    }

    return {
        ...status, loading, busy, failed, refresh,
        invite: () => change('kabigon_invite_visit', { p_snapshot: createFarmVisit(useFarm.getState(), '') }),
        request: (id: string, kind: VisitGiftKind, note: string) => change('kabigon_request_gift', {
            p_id: id, p_kind: kind, p_note: note.trim(),
        }),
        send: (id: string) => change('kabigon_send_gift', { p_id: id }),
    };
}

export type FarmSocial = ReturnType<typeof useFarmSocial>;
export const FarmSocialContext = createContext<FarmSocial | null>(null);
