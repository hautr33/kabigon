import { useProgress } from '../store/progress';
import { useFarm } from '../themes/03-nong-trai/store';
import { baselineFarmSignature, cloudBaseline, readBaseline, saveSignature, snapshotGame, writeBaseline, type GameSave, type CloudSave, type SaveBaseline } from './saveSync';
import { fetchCloudSave, writeCloudSave } from './supabase';

type Event =
    | { kind: 'conflict'; local: GameSave; remote: CloudSave; sameAccount: true }
    | { kind: 'missing' }
    | { kind: 'local' }
    | { kind: 'synced' };

export function startGameSync(userId: string, startingBaseline: SaveBaseline, onChange: (event: Event) => void) {
    let baseline = startingBaseline;
    let latest = snapshotGame();
    let current = saveSignature(latest);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let inFlight = false;
    let closed = false;
    let blocked = false;

    const remember = (next: SaveBaseline) => {
        baseline = next;
        try {
            if ((readBaseline(userId).revision ?? 0) <= (next.revision ?? 0)) writeBaseline(userId, next);
        } catch {
            // Lần mở sau sẽ so lại hai bản nếu trình duyệt không ghi được mốc đồng bộ.
        }
    };

    const schedule = (delay = 2200) => {
        if (timer || inFlight || closed || blocked || current === baseline.synced || !navigator.onLine) return;
        timer = setTimeout(() => { timer = undefined; void flush(); }, delay);
    };

    async function flush() {
        if (inFlight || blocked || current === baseline.synced || !navigator.onLine) return;
        inFlight = true;
        const sent = latest;
        const signature = current;
        let failed = false;
        try {
            const revision = await writeCloudSave(userId, sent, baseline.revision);
            if (revision !== null) {
                remember({ revision, synced: signature });
            } else {
                const remote = await fetchCloudSave(userId);
                if (remote && [signature, current].includes(saveSignature(remote.save))) {
                    // Có thể lần ghi trước đã thành công nhưng trình duyệt không nhận được phản hồi.
                    remember(cloudBaseline(remote));
                } else if (!closed && remote && [saveSignature(latest.farm), baselineFarmSignature(baseline)].includes(saveSignature(remote.save.farm))) {
                    // Hai thiết bị có thể vượt các màn khác nhau mà vẫn giữ nguyên cùng một nông trại.
                    remember(cloudBaseline(remote));
                    if (Object.keys(remote.save.completed).some((id) => !latest.completed[id])) {
                        useProgress.setState({ completed: { ...remote.save.completed, ...latest.completed } });
                    }
                } else {
                    blocked = true;
                    if (!closed) onChange(remote ? { kind: 'conflict', local: latest, remote, sameAccount: true } : { kind: 'missing' });
                }
            }
            if (!closed && !blocked && current === baseline.synced) onChange({ kind: 'synced' });
        } catch {
            failed = true;
            if (!closed) onChange({ kind: 'local' });
        } finally {
            inFlight = false;
            schedule(failed ? 10_000 : undefined);
            if (closed && !failed && current !== signature && !blocked) void flush();
        }
    }

    const changed = () => {
        latest = snapshotGame();
        current = saveSignature(latest);
        schedule();
    };
    const unsubscribeFarm = useFarm.subscribe(changed);
    const unsubscribeProgress = useProgress.subscribe(changed);
    const onOnline = () => {
        clearTimeout(timer);
        timer = undefined;
        if (current === baseline.synced) onChange({ kind: 'synced' });
        else schedule(0);
    };
    const onOffline = () => onChange({ kind: 'local' });
    const onHidden = () => { if (document.visibilityState === 'hidden') void flush(); };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onHidden);
    if (!navigator.onLine) onOffline();
    schedule();

    return () => {
        closed = true;
        unsubscribeFarm();
        unsubscribeProgress();
        clearTimeout(timer);
        window.removeEventListener('online', onOnline);
        window.removeEventListener('offline', onOffline);
        document.removeEventListener('visibilitychange', onHidden);
        void flush();
    };
}
