import { lazy, Suspense, useCallback, useEffect, useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { App } from '../App';
import { CLOUD_SAVE } from '../home/text';
import { startGameSync } from './runSync';
import { FarmSocialContext, useFarmSocial } from './farmSocial';
import { AccountRole } from './accountRole';
import {
    accountSaveKey, activateGameSave, newGameSave, guestChapters, cloudBaseline, newBaseline, packSave, readBaseline,
    keepVisitGifts, readGameSave, saveSignature, selectSave, writeBaseline, type GameSave, type SaveBaseline, type SaveSelection,
} from './saveSync';
import { farmClient, fetchCloudSave, localQaSave } from './supabase';
import './cloud-farm.css';

const FarmVisitPage = lazy(() => import('../themes/03-nong-trai/FarmVisitPage'));

type ReadySave = Extract<SaveSelection, { kind: 'ready' }>;
type Phase = SaveSelection | { kind: 'loading' | 'error' | 'missing' | 'qa' | 'qa-playing' } | { kind: 'playing'; baseline: SaveBaseline };

function guestSave() {
    try { return readGameSave(); }
    catch { return null; }
}

export default function CloudGame() {
    if (farmClient) return <GameAccount />;
    return (
        <main className="farm-account">
            <section className="farm-account-card" aria-labelledby="farm-account-title">
                <h1 id="farm-account-title">{CLOUD_SAVE.signIn}</h1>
                <p role="alert">{CLOUD_SAVE.authUnavailable}</p>
            </section>
        </main>
    );
}

function GameAccount() {
    const client = farmClient!;
    const [user, setUser] = useState<User | null | undefined>();
    const [savePhase, setPhase] = useState<Phase>({ kind: 'loading' });
    const [loadedFor, setLoadedFor] = useState<string>();
    const [personalUserId, setPersonalUserId] = useState<string>();
    const [attempt, retry] = useState(0);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const [offline, setOffline] = useState(false);
    const userId = user?.id;
    const role: unknown = user?.app_metadata?.kabigon_role;
    const isRecipient = role === 'recipient';
    const roleLabel = CLOUD_SAVE.roles[role === 'recipient' || role === 'giver' ? role : 'unassigned'];
    const name: unknown = user?.app_metadata?.kabigon_name;
    const displayName = (typeof name === 'string' && name.trim().slice(0, 40)) || roleLabel;
    const accountTitle = role === 'recipient' || role === 'giver' ? CLOUD_SAVE.accountTitle(displayName) : CLOUD_SAVE.title;
    const giverHome = role === 'giver' && personalUserId !== userId;
    const phase = loadedFor === userId ? savePhase : { kind: 'loading' } as const;

    const enter = useCallback(({ save, baseline }: ReadySave, backup?: GameSave) => {
        if (!userId) return;
        const key = accountSaveKey(userId);
        try {
            if (backup) localStorage.setItem(`${key}.backup.${Date.now()}`, JSON.stringify(packSave(backup)));
            writeBaseline(userId, baseline);
            activateGameSave(save, userId);
            setMessage('');
            setPhase({ kind: 'playing', baseline });
        } catch {
            activateGameSave(guestSave() ?? newGameSave());
            setMessage(CLOUD_SAVE.localFailed);
            return false;
        }
        return true;
    }, [userId]);

    useEffect(() => {
        const { data } = client.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            if (!session?.user) setPersonalUserId(undefined);
        });
        return () => data.subscription.unsubscribe();
    }, [client]);

    useEffect(() => {
        setLoadedFor(giverHome ? undefined : userId);
        setPhase({ kind: 'loading' });
        if (!userId || giverHome) return;
        if (localQaSave) { setPhase({ kind: 'qa' }); return; }
        let alive = true;
        setOffline(false);
        async function prepare(id: string) {
            try {
                const cache = readGameSave(id);
                const baseline = readBaseline(id);
                let remote;
                try { remote = await fetchCloudSave(id); }
                catch (error) {
                    if (!cache || navigator.onLine) throw error;
                    if (alive) {
                        setOffline(true);
                        setPhase({ kind: 'ready', save: cache, baseline });
                    }
                    return;
                }
                if (!alive) return;
                const device = !cache && baseline.revision === null ? guestSave() : null;
                if (remote && device?.farm.introSeen && saveSignature(device.farm) !== saveSignature(remote.save.farm)) {
                    setPhase({ kind: 'conflict', local: device, remote, sameAccount: false });
                    return;
                }
                const selection = selectSave(cache, baseline, remote);
                if (selection.kind === 'first' && isRecipient && device && enter({ kind: 'ready', save: device, baseline: newBaseline })) return;
                if (selection.kind === 'ready' && remote && (remote.farmOnly || !cache)) {
                    const chapters = guestChapters();
                    if (Object.keys(chapters).some((id) => !selection.save.completed[id])) selection.chaptersOnDevice = chapters;
                }
                setPhase(selection);
            } catch {
                if (alive) setPhase({ kind: 'error' });
            }
        }
        void prepare(userId);
        return () => { alive = false; };
    }, [userId, giverHome, attempt, isRecipient, enter]);

    async function signIn(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const username = String(form.get('username')).trim();
        const email = username.includes('@') ? username : `${username}@gmail.com`;
        setMessage('');
        setBusy(true);
        try {
            const { data, error } = await client.auth.signInWithPassword({
                email, password: String(form.get('password')),
            });
            if (error) throw error;
            setUser(data.user);
        } catch { setMessage(CLOUD_SAVE.signInFailed); }
        finally { setBusy(false); }
    }

    async function signOut() {
        setBusy(true);
        setMessage('');
        try {
            const { error } = await client.auth.signOut({ scope: 'local' });
            if (error) throw error;
            setUser(null);
            setPersonalUserId(undefined);
        } catch { setMessage(CLOUD_SAVE.signOutFailed); }
        finally { setBusy(false); }
    }

    const onAccount = role === 'giver' ? () => setPersonalUserId(undefined) : () => retry((n) => n + 1);
    const accountLabel = role === 'giver' ? CLOUD_SAVE.giverHome(displayName) : role === 'recipient' ? accountTitle : CLOUD_SAVE.account;
    if (user && giverHome) {
        return (
            <Suspense fallback={<main className="farm-account"><p role="status">{CLOUD_SAVE.loading}</p></main>}>
                <FarmVisitPage key={user.id} account={{
                    userId: user.id, name: displayName, email: user.email, busy, message,
                    onPlay: () => setPersonalUserId(user.id), onSignOut: signOut,
                }} />
            </Suspense>
        );
    }
    if (userId && phase.kind === 'playing') {
        return (
            <AccountRole.Provider value={role === 'giver' || role === 'recipient' ? role : null}>
                <ActiveGame key={userId} userId={userId} baseline={phase.baseline} offline={offline}
                    setPhase={setPhase} accountLabel={accountLabel} onAccount={onAccount} visitsEnabled={isRecipient} />
            </AccountRole.Provider>
        );
    }
    if (userId && phase.kind === 'qa-playing') return <App key={userId} accountLabel={accountLabel} onAccount={onAccount} />;

    return (
        <main className="farm-account">
            <section className="farm-account-card" aria-labelledby="farm-account-title">
                <h1 id="farm-account-title">{user ? accountTitle : CLOUD_SAVE.signIn}</h1>
                {user === undefined ? <p role="status">{CLOUD_SAVE.loading}</p> : !user ? (
                    <form onSubmit={signIn}>
                        <p>{CLOUD_SAVE.intro}</p>
                        <label>
                            {CLOUD_SAVE.username}
                            <input name="username" type="text" inputMode="email" autoComplete="username" autoCapitalize="none"
                                spellCheck={false} pattern=".*\S.*" required disabled={busy} />
                        </label>
                        <label>{CLOUD_SAVE.password}<input name="password" type="password" autoComplete="current-password" required disabled={busy} /></label>
                        <button type="submit" disabled={busy}>{busy ? CLOUD_SAVE.loading : CLOUD_SAVE.signIn}</button>
                    </form>
                ) : (
                    <>
                        <p className="farm-account-email">{user.email}<br />{CLOUD_SAVE.accountRole} <strong>{roleLabel}</strong></p>
                        {phase.kind === 'loading' && <p role="status">{CLOUD_SAVE.loadingSave}</p>}
                        {phase.kind === 'qa' && <button type="button" onClick={() => setPhase({ kind: 'qa-playing' })}>{CLOUD_SAVE.play}</button>}
                        {phase.kind === 'first' && (
                            <>
                                <p>{CLOUD_SAVE.first}</p>
                                {guestSave() && <button type="button" onClick={() => {
                                    const local = guestSave();
                                    if (local) enter({ kind: 'ready', save: local, baseline: newBaseline });
                                }}>{CLOUD_SAVE.import}</button>}
                                <button type="button" onClick={() => enter({ kind: 'ready', save: newGameSave(), baseline: newBaseline })}>{CLOUD_SAVE.newFarm}</button>
                            </>
                        )}
                        {phase.kind === 'ready' && (
                            <>
                                <p>{offline ? CLOUD_SAVE.localOnly : CLOUD_SAVE.ready}</p>
                                <button type="button" onClick={() => enter(phase)}>{CLOUD_SAVE.play}</button>
                                {phase.chaptersOnDevice && (
                                    <>
                                        <p>{CLOUD_SAVE.deviceChapters}</p>
                                        <button type="button" onClick={() => enter({
                                            ...phase, save: { ...phase.save, completed: { ...phase.save.completed, ...phase.chaptersOnDevice } },
                                        })}>{CLOUD_SAVE.mergeChapters}</button>
                                    </>
                                )}
                            </>
                        )}
                        {phase.kind === 'conflict' && (
                            <>
                                <p role="alert">{CLOUD_SAVE.conflict}</p>
                                {phase.sameAccount && <p>{CLOUD_SAVE.mergeHint}</p>}
                                <button type="button" onClick={() => enter({
                                    kind: 'ready',
                                    save: phase.sameAccount ? keepVisitGifts({
                                        ...phase.remote.save, completed: { ...phase.remote.save.completed, ...phase.local.completed },
                                    }, phase.local) : phase.remote.save,
                                    baseline: cloudBaseline(phase.remote),
                                }, phase.local)}>{CLOUD_SAVE.useCloud}</button>
                                <button type="button" onClick={() => enter({
                                    kind: 'ready',
                                    save: keepVisitGifts({ ...phase.local, completed: { ...phase.remote.save.completed, ...phase.local.completed } }, phase.remote.save),
                                    baseline: cloudBaseline(phase.remote),
                                }, phase.remote.save)}>{CLOUD_SAVE.useLocal}</button>
                                {!phase.sameAccount && Object.keys(phase.local.completed).length > 0 && (
                                    <button type="button" onClick={() => enter({
                                        kind: 'ready',
                                        save: { ...phase.remote.save, completed: { ...phase.remote.save.completed, ...phase.local.completed } },
                                        baseline: cloudBaseline(phase.remote),
                                    }, phase.local)}>{CLOUD_SAVE.mergeChapters}</button>
                                )}
                            </>
                        )}
                        {(phase.kind === 'error' || phase.kind === 'missing') && (
                            <>
                                <p role="alert">{phase.kind === 'missing' ? CLOUD_SAVE.missing : CLOUD_SAVE.fetchFailed}</p>
                                <button type="button" onClick={() => retry((n) => n + 1)}>{CLOUD_SAVE.retry}</button>
                            </>
                        )}
                        <button type="button" className="farm-account-link" onClick={signOut} disabled={busy}>{CLOUD_SAVE.signOut}</button>
                    </>
                )}
                {message && <p role="alert">{message}</p>}
                {role === 'giver' && (
                    <div className="farm-account-links">
                        <button type="button" className="farm-account-link" onClick={onAccount} disabled={busy}>
                            {CLOUD_SAVE.giverHome(displayName)}
                        </button>
                    </div>
                )}
            </section>
        </main>
    );
}

function ActiveGame({ userId, baseline, offline, setPhase, onAccount, accountLabel, visitsEnabled }: {
    userId: string; baseline: SaveBaseline; offline: boolean; setPhase: (phase: Phase) => void; onAccount: () => void;
    accountLabel: string;
    visitsEnabled: boolean;
}) {
    const [localOnly, setLocalOnly] = useState(offline);
    const social = useFarmSocial(userId, 'recipient', visitsEnabled);
    useEffect(() => {
        const stop = startGameSync(userId, baseline, (event) => {
            if (event.kind === 'synced' || event.kind === 'local') setLocalOnly(event.kind === 'local');
            else setPhase(event);
        });
        return () => {
            stop();
            activateGameSave(guestSave() ?? newGameSave());
        };
    }, [userId, baseline, setPhase]);
    return (
        <FarmSocialContext.Provider value={visitsEnabled ? social : null}>
            <App onAccount={onAccount} accountLabel={accountLabel} />
            {localOnly && <output className="farm-account-offline">{CLOUD_SAVE.localOnly}</output>}
        </FarmSocialContext.Provider>
    );
}
