import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { openOnlineVisit, useFarmSocial } from '../../cloud/farmSocial';
import { localQaSave } from '../../cloud/supabase';
import { PixiHost, useMetrics, usePixiScene } from '../../core/pixi/PixiHost';
import { CLOUD_SAVE } from '../../home/text';
import { lighting, sunPath } from './clock';
import { FARM_VISIT } from './dialogue';
import { FarmScene, type SceneEvents } from './FarmScene';
import { FARM_VISIT_FILE_LIMIT, parseFarmVisit } from './farmVisit';
import { loadPixelArt } from './pixel/assets';
import { installPixelUi } from './pixel/pixelUi';
import { SEASONS } from './seasons';
import { VisitConnection, VisitRequestList } from './ui/VisitRequests';
import './farm-visit.css';

type Visit = ReturnType<typeof parseFarmVisit>;
const ignore = () => {};
const visitEvents: SceneEvents = {
    plotDrag: ignore, tap: ignore, hover: ignore, butterfly: ignore, secret: ignore,
};
const visitDate = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' });

function VisitScenery({ visit }: { visit: Visit }) {
    const m = useMetrics();
    const scene = useRef<FarmScene | null>(null);
    const [attempt, setAttempt] = useState(0);
    const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
    useEffect(() => {
        let alive = true;
        installPixelUi();
        loadPixelArt().then(
            () => { if (alive) setStatus('ready'); },
            () => { if (alive) setStatus('failed'); },
        );
        return () => { alive = false; };
    }, [attempt]);

    usePixiScene((app, root) => {
        if (status !== 'ready') return;
        const farm = new FarmScene(m, visitEvents, app.renderer, visit.season);
        const { day, dusk } = lighting(visit.hour);
        farm.setLighting(day, dusk, sunPath(visit.hour));
        farm.setWeather(SEASONS[visit.season].weather);
        farm.sync(visit.farm, visit.farmTime, {
            tutorial: null, ordersReady: false, unread: false, canWaterTree: false, hoverPlot: null, waterMode: false,
        });
        scene.current = farm;
        root.addChild(farm.view);
        const tick = (t: { deltaMS: number }) => farm.update(Math.min(t.deltaMS, 50));
        app.ticker.add(tick);
        return () => {
            app.ticker.remove(tick);
            farm.destroy();
            scene.current = null;
        };
    }, [status, visit]);

    useEffect(() => { scene.current?.resize(m); }, [m]);

    if (status === 'ready') return null;
    return (
        <div className="fv-scene-status">
            <span role="status">{status === 'loading' ? FARM_VISIT.loading : FARM_VISIT.loadFailed}</span>
            {status === 'failed' && <button type="button" onClick={() => { setStatus('loading'); setAttempt((n) => n + 1); }}>{FARM_VISIT.retry}</button>}
        </div>
    );
}

type VisitAccount = {
    userId: string;
    name: string;
    email: string | undefined;
    busy: boolean;
    message: string;
    onPlay: () => void;
    onSignOut: () => void;
};

export default function FarmVisitPage({ account }: { account?: VisitAccount } = {}) {
    const [visit, setVisit] = useState<{ snapshot: Visit; fromFile: boolean } | null>(null);
    const [status, setStatus] = useState<'idle' | 'reading' | 'invalid' | 'online-reading' | 'online-error'>('idle');
    const onlineEnabled = !!account && !localQaSave;
    const social = useFarmSocial(account?.userId ?? '', 'giver', onlineEnabled);
    const fileInput = useRef<HTMLInputElement>(null);
    const closeButton = useRef<HTMLButtonElement>(null);

    const open = async (e: ChangeEvent<HTMLInputElement>) => {
        const input = e.currentTarget;
        const file = input.files?.[0];
        if (!file) return;
        setStatus('reading');
        try {
            if (file.size > FARM_VISIT_FILE_LIMIT) throw new Error('File too large');
            setVisit({ snapshot: parseFarmVisit(await file.text()), fromFile: true });
            setStatus('idle');
        } catch {
            setStatus('invalid');
        } finally {
            input.value = '';
        }
    };

    const visitOnline = async () => {
        setStatus('online-reading');
        try {
            setVisit({ snapshot: await openOnlineVisit(), fromFile: false });
            setStatus('idle');
        } catch { setStatus('online-error'); }
    };

    useEffect(() => {
        if (visit) closeButton.current?.focus();
        else fileInput.current?.focus();
    }, [visit]);

    return (
        <main className={`fv-page${visit ? ' fv-visiting' : ''}${account && !visit ? ' fv-giver' : ''}`}>
            {visit && <PixiHost><VisitScenery visit={visit.snapshot} /></PixiHost>}
            <section className="fv-card" aria-labelledby="farm-visit-title">
                <h1 id="farm-visit-title">{account && !visit ? FARM_VISIT.giverTitle(account.name) : FARM_VISIT.title}</h1>
                {visit ? (
                    <>
                        <p className="fv-meta">{FARM_VISIT.date(visitDate.format(visit.snapshot.capturedAt))}</p>
                        {visit.fromFile && (
                            <details open>
                                <summary>{FARM_VISIT.request}</summary>
                                <p className="fv-note">{visit.snapshot.note || FARM_VISIT.emptyNote}</p>
                            </details>
                        )}
                        <p className="fv-meta">{FARM_VISIT.controls}</p>
                        <button ref={closeButton} type="button" onClick={() => setVisit(null)}>{FARM_VISIT.close}</button>
                    </>
                ) : (
                    <>
                        {onlineEnabled && (
                            <section aria-label={FARM_VISIT.title} className="fv-online">
                                <VisitConnection social={social} />
                                {social.invitedAt ? (
                                    <>
                                        <button type="button" onClick={visitOnline} disabled={status === 'online-reading' || status === 'reading'}>
                                            {status === 'online-reading' ? FARM_VISIT.onlineBusy : FARM_VISIT.openOnline}
                                        </button>
                                        {status === 'online-error' && <p role="alert">{FARM_VISIT.onlineFailed}</p>}
                                        <VisitRequestList social={social} />
                                    </>
                                ) : !social.loading && !social.failed && <p>{FARM_VISIT.waitingInvite}</p>}
                            </section>
                        )}
                        {(!onlineEnabled || social.failed) && <p>{FARM_VISIT.prompt}</p>}
                        <label htmlFor="farm-visit-file">{FARM_VISIT.file}</label>
                        <input ref={fileInput} id="farm-visit-file" type="file" accept=".json,application/json" onChange={open}
                            disabled={status === 'reading' || status === 'online-reading'} />
                        {status === 'reading' && <p role="status">{FARM_VISIT.reading}</p>}
                        {status === 'invalid' && <p role="alert">{FARM_VISIT.invalidFile}</p>}
                    </>
                )}
                {account && !visit && (
                    <footer className="fv-account">
                        <p className="fv-meta">{account.email}</p>
                        {account.message && <p role="alert">{account.message}</p>}
                        <button type="button" onClick={account.onPlay} disabled={account.busy}>{CLOUD_SAVE.giverPlay}</button>
                        <button type="button" onClick={account.onSignOut} disabled={account.busy}>{CLOUD_SAVE.signOut}</button>
                    </footer>
                )}
            </section>
        </main>
    );
}
