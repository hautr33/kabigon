import { useRef, useState, type FormEvent } from 'react';
import type { FarmSocial } from '../../../cloud/farmSocial';
import { CROPS } from '../data';
import { FARM_VISIT } from '../dialogue';
import { FARM_VISIT_NOTE_LIMIT } from '../farmVisit';
import { useFarm } from '../store';
import { isVisitGift, VISIT_GIFTS, type VisitGiftKind, type VisitGiftReceipts } from '../visitGifts';

const giftKinds = Object.keys(VISIT_GIFTS).filter(isVisitGift);
const T = FARM_VISIT;

function giftLabel(kind: VisitGiftKind) {
    const n = VISIT_GIFTS[kind];
    return kind === 'coins' || kind === 'hearts' || kind === 'fertilizer' ? T.gifts[kind](n) : T.gifts.seeds(n, CROPS[kind].name);
}

export function VisitConnection({ social }: { social: FarmSocial }) {
    if (social.loading) return <p role="status">{T.loadingRequests}</p>;
    if (!social.failed) return null;
    return (
        <div>
            <p role="alert">{T.checkFailed}</p>
            <button type="button" className="fm-btn" onClick={() => void social.refresh()} disabled={social.busy}>{T.retry}</button>
        </div>
    );
}

export function VisitRequestList({ social, received }: { social: FarmSocial; received?: VisitGiftReceipts }) {
    const pending = social.requests.filter((r) => !r.sentAt);
    const sent = social.requests.filter((r) => r.sentAt).slice(0, 8);
    return (
        <section className="visit-requests">
            <h3>{T.requests}</h3>
            {pending.length + sent.length === 0 ? <p>{T.noRequests}</p> : (
                <ul>
                    {[...pending, ...sent].map((r) => (
                        <li key={r.id}>
                            <strong>{giftLabel(r.kind)}</strong>
                            {r.note && <p className="visit-request-note">{r.note}</p>}
                            {r.sentAt ? <small>{received?.[r.id] ? T.receivedGift : T.sentGift}</small>
                                : received ? <small>{T.waitingGift}</small>
                                    : <button type="button" className="fm-btn" aria-label={T.sendGiftLabel(giftLabel(r.kind))}
                                        onClick={() => void social.send(r.id)} disabled={social.busy}>{T.sendGift}</button>}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export function OnlineVisitTab({ social }: { social: FarmSocial }) {
    const [kind, setKind] = useState<VisitGiftKind>('coins');
    const [note, setNote] = useState('');
    const [requested, setRequested] = useState(false);
    const draft = useRef<{ id: string; kind: VisitGiftKind; note: string } | null>(null);
    const received = useFarm((s) => s.visitGifts);
    const pending = new Set(social.requests.filter((r) => !r.sentAt).map((r) => r.kind));

    async function request(e: FormEvent) {
        e.preventDefault();
        if (pending.has(kind)) return;
        const text = note.trim();
        if (!draft.current || draft.current.kind !== kind || draft.current.note !== text) {
            draft.current = { id: crypto.randomUUID(), kind, note: text };
        }
        if (await social.request(draft.current.id, kind, text)) {
            draft.current = null;
            setNote('');
            setRequested(true);
        }
    }

    return (
        <section className="fm-visit-share">
            <VisitConnection social={social} />
            {social.invitedAt ? (
                <>
                    <p>{T.invited}</p>
                    <form className="fm-visit-share visit-gift-form" onSubmit={request}>
                        <label htmlFor="fm-visit-gift">{T.pickGift}</label>
                        <select id="fm-visit-gift" value={kind} onChange={(e) => {
                            if (isVisitGift(e.target.value)) { setKind(e.target.value); setRequested(false); }
                        }}>
                            {giftKinds.map((k) => <option key={k} value={k} disabled={pending.has(k)}>{giftLabel(k)}</option>)}
                        </select>
                        <label htmlFor="fm-visit-gift-note">{T.note}</label>
                        <textarea id="fm-visit-gift-note" value={note} onChange={(e) => { setNote(e.target.value); setRequested(false); }}
                            maxLength={FARM_VISIT_NOTE_LIMIT} rows={2} />
                        <button type="submit" className="fm-btn pink" disabled={social.busy || pending.has(kind)}>{T.askGift}</button>
                        {requested && <p role="status">{T.requested}</p>}
                    </form>
                    <VisitRequestList social={social} received={received} />
                </>
            ) : !social.loading && !social.failed && (
                <>
                    <p>{T.inviteHint}</p>
                    <button type="button" className="fm-btn pink" onClick={() => void social.invite()} disabled={social.busy}>{T.invite}</button>
                </>
            )}
        </section>
    );
}
