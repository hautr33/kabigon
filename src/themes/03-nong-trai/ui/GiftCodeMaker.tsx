// Anh (giver) tạo mã quà online cho bé: mã + quà + lời nhắn → máy chủ giữ hash, bé đổi một lần.
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { createGiftCode, deleteGiftCode, listGiftCodes, onlineGiftCodes, type OnlineGiftCode } from '../../../cloud/giftCodes';
import { formatDate } from '../../../core/dates';
import { CoinIcon, HeartIcon, ItemIcon, ToolIcon } from '../art/common';
import { CROPS, CROP_ORDER, GIFT_CODES, GIFT_LIMITS, GIFT_NOTE_LIMIT, ITEMS, type CropId, type GiftCodeReward, type ItemId } from '../data';
import { GIFT_MAKER as T } from '../dialogue';
import { hashCode, normalizeCode, randomCode, sanitizeGiftReward } from '../giftCode';

const clampInt = (v: string, cap: number) => Math.max(0, Math.min(cap, Math.floor(Number(v) || 0)));

export function RewardChips({ g }: { g: GiftCodeReward }) {
    return (
        <span className="fm-gift-chips">
            {g.coins ? <span className="fm-num"><CoinIcon className="fm-ico-s" />{g.coins.toLocaleString('vi-VN')}</span> : null}
            {g.hearts ? <span className="fm-num"><HeartIcon className="fm-ico-s" />{g.hearts}</span> : null}
            {g.fertilizer ? <span className="fm-num"><ToolIcon id="fertilizer" className="fm-ico-s" />×{g.fertilizer}</span> : null}
            {(Object.entries(g.seeds ?? {}) as [CropId, number][]).map(([id, n]) => (
                <span key={`s-${id}`} className="fm-num" title={CROPS[id].name}><ToolIcon id="seed" className="fm-ico-s" /><ItemIcon id={id} className="fm-ico-s" />×{n}</span>
            ))}
            {(Object.entries(g.items ?? {}) as [ItemId, number][]).map(([id, n]) => (
                <span key={`i-${id}`} className="fm-num" title={ITEMS[id].name}><ItemIcon id={id} className="fm-ico-s" />×{n}</span>
            ))}
        </span>
    );
}

export function GiftCodeMaker({ toast }: { toast: (text: string) => void }) {
    const [code, setCode] = useState('');
    const [coins, setCoins] = useState(0);
    const [hearts, setHearts] = useState(0);
    const [fertilizer, setFertilizer] = useState(0);
    const [seeds, setSeeds] = useState<Partial<Record<CropId, number>>>({});
    const [note, setNote] = useState('');
    const [busy, setBusy] = useState(false);
    const [made, setMade] = useState<string | null>(null);
    const [list, setList] = useState<OnlineGiftCode[] | null>(null);
    const [listFailed, setListFailed] = useState(false);

    const refresh = useCallback(async () => {
        try { setList(await listGiftCodes()); setListFailed(false); }
        catch { setListFailed(true); }
    }, []);
    useEffect(() => { if (onlineGiftCodes()) void refresh(); }, [refresh]);

    if (!onlineGiftCodes()) return <div className="fm-book-sec"><h3>{T.title}</h3><p className="fm-book-hint">{T.offline}</p></div>;

    const reward = sanitizeGiftReward({ coins, hearts, fertilizer, seeds });

    async function submit(e: FormEvent) {
        e.preventDefault();
        if (busy) return;
        const plain = normalizeCode(code);
        if (!plain) { toast(T.badCode); return; }
        if (!reward) { toast(T.empty); return; }
        setBusy(true);
        try {
            const hash = await hashCode(plain);
            if (!hash) { toast(T.failed); return; }
            if (GIFT_CODES[hash]) { toast(T.exists); return; }
            const r = await createGiftCode(hash, reward, note.trim());
            if (r === 'exists') { toast(T.exists); return; }
            setMade(plain);
            setCode(''); setNote('');
            void refresh();
        } catch { toast(T.failed); }
        finally { setBusy(false); }
    }

    async function remove(hash: string) {
        if (!window.confirm(T.removeConfirm)) return;
        try { await deleteGiftCode(hash); void refresh(); }
        catch { toast(T.failed); }
    }

    function copy(text: string) {
        void navigator.clipboard?.writeText(text).then(() => toast(T.copied), () => undefined);
    }

    return (
        <>
            <div className="fm-book-sec fm-gift-maker">
                <h3>{T.title}</h3>
                <p className="fm-book-hint">{T.hint}</p>
                <form onSubmit={submit}>
                    <label className="fm-gift-field wide">
                        <span>{T.code}</span>
                        <span className="fm-code">
                            <input className="fm-code-input" value={code} onChange={(e) => setCode(e.target.value)} maxLength={40}
                                autoComplete="off" autoCapitalize="characters" spellCheck={false} />
                            <button type="button" className="fm-btn small ghost" onClick={() => setCode(randomCode())}>{T.random}</button>
                        </span>
                    </label>
                    <div className="fm-gift-grid">
                        <label className="fm-gift-field"><span><CoinIcon className="fm-ico-s" />{T.coins}</span>
                            <input type="number" min={0} max={GIFT_LIMITS.coins} step={10} value={coins || ''} onChange={(e) => setCoins(clampInt(e.target.value, GIFT_LIMITS.coins))} /></label>
                        <label className="fm-gift-field"><span><HeartIcon className="fm-ico-s" />{T.hearts}</span>
                            <input type="number" min={0} max={GIFT_LIMITS.hearts} value={hearts || ''} onChange={(e) => setHearts(clampInt(e.target.value, GIFT_LIMITS.hearts))} /></label>
                        <label className="fm-gift-field"><span><ToolIcon id="fertilizer" className="fm-ico-s" />{T.fertilizer}</span>
                            <input type="number" min={0} max={GIFT_LIMITS.fertilizer} value={fertilizer || ''} onChange={(e) => setFertilizer(clampInt(e.target.value, GIFT_LIMITS.fertilizer))} /></label>
                    </div>
                    <h4>{T.seeds}</h4>
                    <div className="fm-gift-grid">
                        {CROP_ORDER.map((id) => (
                            <label key={id} className="fm-gift-field"><span><ItemIcon id={id} className="fm-ico-s" />{CROPS[id].name}</span>
                                <input type="number" min={0} max={GIFT_LIMITS.each} value={seeds[id] || ''}
                                    onChange={(e) => setSeeds((s) => ({ ...s, [id]: clampInt(e.target.value, GIFT_LIMITS.each) }))} /></label>
                        ))}
                    </div>
                    <label className="fm-gift-field wide"><span>{T.note}</span>
                        <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={GIFT_NOTE_LIMIT} rows={2} /></label>
                    <div className="fm-gift-foot">
                        {reward ? <RewardChips g={reward} /> : <span className="fm-book-hint">{T.empty}</span>}
                        <button type="submit" className="fm-btn pink" disabled={busy || !reward || !code.trim()}>{busy ? T.creating : T.create}</button>
                    </div>
                </form>
                {made && (
                    <p className="fm-gift-made" role="status">
                        {T.created(made)} <button type="button" className="fm-btn small" onClick={() => copy(made)}>{T.copy}</button>
                    </p>
                )}
            </div>
            <div className="fm-book-sec">
                <h3>{T.listTitle}</h3>
                {listFailed ? <p className="fm-book-hint">{T.listFailed}</p>
                    : list && !list.length ? <p className="fm-book-hint">{T.listEmpty}</p>
                    : (
                        <ul className="fm-gift-list">
                            {list?.map((c) => (
                                <li key={c.hash} className={c.redeemedAt ? 'used' : ''}>
                                    <RewardChips g={c.reward} />
                                    {c.note && <span className="fm-gift-note">{c.note}</span>}
                                    <small>{formatDate(new Date(c.createdAt))} · {c.redeemedAt ? T.usedAt(formatDate(new Date(c.redeemedAt))) : T.unused}</small>
                                    {!c.redeemedAt && <button type="button" className="fm-btn small ghost" onClick={() => void remove(c.hash)}>{T.remove}</button>}
                                </li>
                            ))}
                        </ul>
                    )}
            </div>
        </>
    );
}
