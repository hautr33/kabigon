// Menu cheat (dev / build QA; bản phát chỉ mở cho tài khoản giver — nạp lười). Mở bằng nút 🔧 trong nông trại.
// Chữ ở đây là công cụ cho người làm game, không phải chữ người chơi thấy, nên không nằm trong dialogue.ts.
import { useRef, useState, type ReactNode } from 'react';
import { forceReducedMotion, reducedMotion } from '../../../core/motion';
import { QA_ENABLED, qaHas, qaParam } from '../../../core/qa';
import {
    ANIMAL_ORDER, FISH_ORDER, ITEMS, ITEM_ORDER, NPCS, NPC_ORDER, SECRET_ORDER, STREAK_GIFTS, TREE,
    type FishId, type ItemId, type SecretId,
} from '../data';
import { LETTERS, SEASON_TEXT, TUTORIAL, NIGHT_BUG_NAME } from '../dialogue';
import type { Welcome } from '../ui/Panels';
import type { FarmScene } from '../FarmScene';
import { OBJ, LANTERN_LINE } from '../layout';
import { seasonIndex, seasonStart, SEASONS } from '../seasons';
import { LETTER_ORDER, QA_PENDING, QA_SAVE, SAVE_KEY, marketDeal, qaForce, useFarm, weatherToday, type LetterId } from '../store';
import { Sheet } from '../ui/Panels';
import * as C from './cheats';

export type CheatApi = {
    scene: () => FarmScene | null;
    toast: (text: string) => void;
    openStars: () => void;
    catTrail: () => void;
    openOrders: () => void;
    showWelcome: (w: Welcome) => void;
    showSeason: (k: number) => void;
    openLetter: (id: LetterId) => void;
    replayBloom: () => void;
    showIntro: () => void;
    showDeed: () => void;
    setTutorial: (step: number) => void;
    loadFail: () => void;
    elsewhere: () => void;
    toggleFps: () => void;
};

type Tab = 'scenario' | 'time' | 'res' | 'farm' | 'tree' | 'popup' | 'event' | 'secret' | 'debug' | 'save';
const TABS: [Tab, string][] = [
    ['scenario', 'Kịch bản'], ['time', 'Thời gian'], ['res', 'Tài nguyên'], ['farm', 'Nông trại'], ['tree', 'Cây & thư'],
    ['popup', 'Màn hiện lên'], ['event', 'Sự kiện'], ['secret', 'Trứng màu'], ['debug', 'Kiểm tra'], ['save', 'Bản lưu'],
];

const SECRET_NAME: Record<SecretId, string> = {
    kabigon: 'Kabigon trở mình', scarecrow: 'Bù nhìn nháy mắt', windmill: 'Cối xay gió tung hoa', koi: 'Cá koi trái tim', stars: 'Chòm sao Trăm',
    lanterns: 'Đèn lồng 06:06', tet: 'Giao thừa (tải lại)', rainCorgi: 'Corgi trốn mưa', belly: 'Corgi gãi bụng', cat: 'Quà Mèo Mun', duck: 'Chị Vịt Bầu',
};

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Tải lại trang với tham số QA mới (null = bỏ). Ở dev thêm ?all&play=nong-trai để vào thẳng nông trại. */
function reloadWith(params: Record<string, string | null>) {
    const u = new URL(window.location.href);
    if (import.meta.env.DEV) { u.searchParams.set('all', ''); u.searchParams.set('play', 'nong-trai'); }
    for (const [k, v] of Object.entries(params)) { if (v === null) u.searchParams.delete(k); else u.searchParams.set(k, v); }
    window.location.href = u.toString().replace(/=(?=&|$)/g, '');
}

// Bản phát bỏ qua tham số URL (?date=, ?farmhour=, ?cheat…) nên ẩn các tab / nút cần tải lại trang với tham số.
const URL_TABS: Tab[] = ['scenario', 'time', 'save'];
const tabs = QA_ENABLED ? TABS : TABS.filter(([t]) => !URL_TABS.includes(t));

export default function CheatMenu({ api, onClose }: { api: CheatApi; onClose: () => void }) {
    const [tab, setTab] = useState<Tab>(tabs[0][0]);
    return (
        <Sheet title="Menu cheat (QA)" icon={<span className="fm-cheat-ico">🔧</span>} onClose={onClose} className="wide fm-cheat">
            <div className="fm-tabs fm-cheat-tabs">
                {tabs.map(([t, name]) => <button key={t} className={`fm-tab ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>{name}</button>)}
            </div>
            <p className="fm-cheat-note">
                {QA_ENABLED
                    ? <>Bản lưu: <b>{SAVE_KEY}</b>{QA_SAVE ? ' (riêng cho QA)' : ' — đang sửa bản lưu dev thường, nên chuyển sang bản lưu QA ở tab Bản lưu'}</>
                    : 'Đang sửa bản lưu tài khoản của anh — thay đổi sẽ đồng bộ lên máy chủ, không đụng bản lưu của bé.'}
            </p>
            {tab === 'scenario' && <ScenarioTab />}
            {tab === 'time' && <TimeTab />}
            {tab === 'res' && <ResTab />}
            {tab === 'farm' && <FarmTab />}
            {tab === 'tree' && <TreeTab />}
            {tab === 'popup' && <PopupTab api={api} onClose={onClose} />}
            {tab === 'event' && <EventTab api={api} onClose={onClose} />}
            {tab === 'secret' && <SecretTab api={api} onClose={onClose} />}
            {tab === 'debug' && <DebugTab api={api} onClose={onClose} />}
            {tab === 'save' && <SaveTab />}
        </Sheet>
    );
}

const Row = ({ title, children }: { title: string; children: ReactNode }) => (
    <section className="fm-cheat-row"><h3>{title}</h3><div className="fm-cheat-btns">{children}</div></section>
);
const Btn = ({ onClick, children, ghost }: { onClick: () => void; children: ReactNode; ghost?: boolean }) => (
    <button className={`fm-btn small ${ghost ? 'ghost' : ''}`} onClick={onClick}>{children}</button>
);
const okToOverwrite = () => QA_SAVE || window.confirm(`Ghi đè bản lưu ${SAVE_KEY}?`);

// ---------------- Kịch bản ----------------
function ScenarioTab() {
    const run = (sc: C.Scenario) => {
        if (!okToOverwrite()) return;
        if (sc.id === 'fresh') { sessionStorage.setItem(QA_PENDING, ''); reloadWith({ date: null, farmhour: null }); return; }
        sc.apply();
        reloadWith({ date: sc.date });
    };
    return (
        <Row title="Nạp nhanh một trạng thái (tải lại trang)">
            {C.SCENARIOS.map((sc) => <Btn key={sc.id} onClick={() => run(sc)}>{sc.name}{sc.date ? ` · ${sc.date}` : ''}</Btn>)}
        </Row>
    );
}

// ---------------- Thời gian (tải lại trang) ----------------
function TimeTab() {
    const [date, setDate] = useState(qaParam('date') ?? iso(new Date()));
    const [hour, setHour] = useState(Number(qaParam('farmhour') ?? new Date().getHours()));
    const speed = qaParam('farmdev');
    return (
        <>
            <Row title="Ngày (?date=)">
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                <Btn onClick={() => reloadWith({ date })}>Áp dụng</Btn>
                <Btn ghost onClick={() => reloadWith({ date: null })}>Ngày thật</Btn>
            </Row>
            <Row title="Mở mùa">
                {SEASONS.map((s, k) => <Btn key={s.id} onClick={() => reloadWith({ date: iso(seasonStart(k)) })}>Mùa {k + 1}</Btn>)}
                <Btn onClick={() => reloadWith({ date: iso(seasonStart(6)) })}>Tròn 1 năm</Btn>
                <Btn onClick={() => reloadWith({ date: '2027-02-05', farmhour: '21' })}>Giao thừa 21h</Btn>
            </Row>
            <Row title={`Giờ (?farmhour=) · ${Math.floor(hour)}:${String(Math.round((hour % 1) * 60)).padStart(2, '0')}`}>
                <input type="range" min={0} max={23.75} step={0.25} value={hour} onChange={(e) => setHour(Number(e.target.value))} />
                <Btn onClick={() => reloadWith({ farmhour: String(hour) })}>Áp dụng</Btn>
                <Btn onClick={() => reloadWith({ farmhour: '6.1' })}>06:06</Btn>
                <Btn onClick={() => reloadWith({ farmhour: '23' })}>23h</Btn>
                <Btn ghost onClick={() => reloadWith({ farmhour: null })}>Giờ thật</Btn>
            </Row>
            <Row title={`Thời tiết (?farmweather=) · hôm nay: ${weatherToday()}`}>
                {(['sunny', 'cloudy', 'rain'] as const).map((w) => <Btn key={w} onClick={() => reloadWith({ farmweather: w })}>{w}</Btn>)}
                <Btn ghost onClick={() => reloadWith({ farmweather: null })}>Theo ngày</Btn>
            </Row>
            <Row title={`Tốc độ thời gian (?farmdev=) · ${speed === null ? '×1' : `×${speed || 30}`}`}>
                {['30', '120', '600'].map((v) => <Btn key={v} onClick={() => reloadWith({ farmdev: v })}>×{v}</Btn>)}
                <Btn ghost onClick={() => reloadWith({ farmdev: null })}>Thời gian thật</Btn>
            </Row>
        </>
    );
}

// ---------------- Tài nguyên ----------------
function ResTab() {
    const level = useFarm((s) => s.level);
    return (
        <>
            <Row title="Xu · tim · phân bón">
                <Btn onClick={() => C.addCoins(1000)}>+1.000 xu</Btn>
                <Btn onClick={() => C.addCoins(10000)}>+10.000 xu</Btn>
                <Btn onClick={() => C.addHearts(10)}>+10 tim</Btn>
                <Btn onClick={() => C.addFertilizer(20)}>+20 phân bón</Btn>
            </Row>
            <Row title={`Cấp hiện tại: ${level}`}>
                <Btn onClick={() => C.levelUp(1)}>Lên 1 cấp (có màn chúc mừng)</Btn>
                {[5, 10, 20, 30, 50].map((n) => <Btn key={n} ghost onClick={() => C.setLevel(n)}>Cấp {n}</Btn>)}
            </Row>
            <Row title="Kho">
                <Btn onClick={() => C.fillBarn(20)}>Mỗi món 20</Btn>
                <Btn onClick={() => C.fillBarn(99)}>Mỗi món 99</Btn>
            </Row>
        </>
    );
}

// ---------------- Nông trại ----------------
function FarmTab() {
    return (
        <>
            <Row title="Ruộng">
                <Btn onClick={C.unlockPlots}>Mở hết ô đất</Btn>
                <Btn onClick={C.ripenAll}>Chín hết cây đang trồng</Btn>
            </Row>
            <Row title={`Vật nuôi (${ANIMAL_ORDER.join(', ')})`}>
                <Btn onClick={C.fillAnimals}>Đủ số vật nuôi tối đa</Btn>
                <Btn onClick={C.animalsReady}>Tất cả ra sản phẩm ngay</Btn>
            </Row>
            <Row title="Đồ trang trí · đơn hàng · nhiệm vụ">
                <Btn onClick={C.buyAllDecor}>Có hết đồ trang trí</Btn>
                <Btn onClick={() => C.newOrders()}>Đơn hàng mới (đủ 3 ô)</Btn>
                <Btn onClick={C.finishDaily}>Xong nhiệm vụ hôm nay</Btn>
                <Btn onClick={C.resetFishing}>Hồi lượt câu cá</Btn>
            </Row>
        </>
    );
}

// ---------------- Cây Thương Thương · thư · phiếu · hàng xóm ----------------
function TreeTab() {
    const picked = useFarm((s) => s.tree.picked);
    const [n, setN] = useState(picked);
    const [ready, setReady] = useState(true);
    return (
        <>
            <Row title={`Trái tim đã hái: ${picked}/${TREE.total}`}>
                <input type="range" min={0} max={TREE.total} value={n} onChange={(e) => setN(Number(e.target.value))} />
                <b>{n}</b>
                <label className="fm-cheat-check"><input type="checkbox" checked={ready} onChange={(e) => setReady(e.target.checked)} />có trái chín sẵn</label>
                <Btn onClick={() => C.setTreeHearts(n, ready)}>Áp dụng</Btn>
                <Btn ghost onClick={() => { setN(TREE.hearts - 1); C.setTreeHearts(TREE.hearts - 1, true); }}>Sắp nở hoa</Btn>
            </Row>
            <Row title="Thư">
                <Btn onClick={() => C.unlockLetters(false)}>Mở hết thư (chưa đọc)</Btn>
                <Btn onClick={() => C.unlockLetters(true)}>Mở hết thư (đã đọc)</Btn>
            </Row>
            <Row title="Phiếu hẹn hò · hàng xóm">
                <Btn onClick={C.claimAllVouchers}>Nhận hết phiếu</Btn>
                <Btn onClick={C.maxFriends}>Thân tối đa với mọi khách</Btn>
            </Row>
        </>
    );
}

// ---------------- Trứng màu ----------------
function SecretTab({ api, onClose }: { api: CheatApi; onClose: () => void }) {
    const found = useFarm((s) => s.secrets.found);
    const timer = useRef(0);
    const go = (id: SecretId) => {
        const sc = api.scene();
        const at = (x: number, y: number) => sc?.focusOn(x, y);
        const later = (f: () => void, ms = 700) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(f, ms); };
        onClose();
        switch (id) {
            case 'kabigon': C.ownDecor('kabigon'); at(OBJ.kabigon.x, OBJ.kabigon.y - 16); later(() => sc?.kabigonRoll()); api.toast('Chạm Kabigon 7 lần liền'); break;
            case 'scarecrow': C.ownDecor('scarecrow'); at(OBJ.scarecrow.x, OBJ.scarecrow.y - 16); later(() => sc?.scarecrowPoke(true)); api.toast('Chạm bù nhìn 5 lần liền'); break;
            case 'windmill': C.ownDecor('windmill'); at(OBJ.windmill.x, OBJ.windmill.y - 30); later(() => sc?.windmillPoke(true)); api.toast('Chạm cối xay gió 6 lần liền'); break;
            case 'koi': C.ownDecor('pond'); at(OBJ.pond.x, OBJ.pond.y); sc?.koiSurface(); api.toast('Cá koi nổi lên rồi, chạm vào cá nha'); break;
            case 'stars': C.ownDecor('telescope'); api.openStars(); break;
            case 'lanterns': {
                C.ownDecor('lanterns');
                at((LANTERN_LINE.a.x + LANTERN_LINE.b.x) / 2, (LANTERN_LINE.a.y + LANTERN_LINE.b.y) / 2);
                later(() => sc?.playLanternWave(), 900);
                api.toast('Đèn lồng tự chạy lúc 06:06 (?farmhour=6.1)');
                break;
            }
            case 'tet': C.ownDecor('doghouse'); if (QA_ENABLED) reloadWith({ date: '2027-02-05', farmhour: '21' }); else api.toast('Giao thừa cần ?date= — chỉ có ở dev / build QA'); break;
            case 'rainCorgi': C.ownDecor('doghouse'); sc?.setDayWeather('rain'); at(OBJ.doghouse.x, OBJ.doghouse.y - 10); api.toast('Mưa (chỉ hình) · chạm Corgi trong nhà'); break;
            case 'belly': {
                C.ownDecor('doghouse');
                if (weatherToday() === 'rain') sc?.setDayWeather('sunny');
                at(OBJ.doghouse.x + 20, OBJ.doghouse.y);
                sc?.forceBelly();
                api.toast('Corgi sắp nằm ngửa · đừng chạm màn hình, rồi chạm Corgi');
                break;
            }
            case 'cat': C.catReady(); api.catTrail(); break;
            case 'duck': C.newOrders('duck'); api.openOrders(); api.toast('Chạm hình Chị Vịt Bầu 5 lần liền'); break;
        }
    };
    return (
        <>
            <Row title="Chạy thử (tự mua đồ cần thiết, đưa camera tới chỗ)">
                {SECRET_ORDER.map((id) => <Btn key={id} onClick={() => go(id)}>{SECRET_NAME[id]}</Btn>)}
            </Row>
            <Row title={`Đã tìm thấy: ${SECRET_ORDER.filter((id) => found[id]).length}/${SECRET_ORDER.length}`}>
                {SECRET_ORDER.map((id) => (
                    <label key={id} className="fm-cheat-check">
                        <input type="checkbox" checked={!!found[id]} onChange={(e) => C.setSecretFound(id, e.target.checked)} />{SECRET_NAME[id]}
                    </label>
                ))}
                <Btn ghost onClick={C.resetSecrets}>Reset trứng màu</Btn>
            </Row>
        </>
    );
}

// ---------------- Bản lưu ----------------
function SaveTab() {
    const file = useRef<HTMLInputElement>(null);
    const exportSave = () => {
        const raw = localStorage.getItem(SAVE_KEY) ?? '';
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
        a.download = `${SAVE_KEY}-${iso(new Date())}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
    };
    const importSave = async (f: File | undefined) => {
        if (!f) return;
        const text = await f.text();
        try { JSON.parse(text); } catch { window.alert('File không phải JSON'); return; }
        if (!okToOverwrite()) return;
        sessionStorage.setItem(QA_PENDING, text);
        reloadWith({});
    };
    return (
        <>
            <Row title="Chọn bản lưu">
                {QA_SAVE
                    ? <Btn onClick={() => reloadWith({ cheat: null })}>Về bản lưu thường</Btn>
                    : <Btn onClick={() => reloadWith({ cheat: '' })}>Chuyển sang bản lưu QA (kabigon.farm.qa)</Btn>}
            </Row>
            <Row title="Xuất / nhập">
                <Btn onClick={exportSave}>Xuất JSON</Btn>
                <Btn onClick={() => file.current?.click()}>Nhập JSON…</Btn>
                <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => void importSave(e.target.files?.[0])} />
            </Row>
            <Row title="Xoá">
                <Btn ghost onClick={() => { if (window.confirm(`Xoá bản lưu ${SAVE_KEY}?`)) { sessionStorage.setItem(QA_PENDING, ''); reloadWith({}); } }}>Xoá bản lưu này</Btn>
            </Row>
        </>
    );
}

// ---------------- Màn hiện lên (xem lại khoảnh khắc chỉ có một lần) ----------------
function PopupTab({ api, onClose }: { api: CheatApi; onClose: () => void }) {
    const [letter, setLetter] = useState<LetterId>(LETTER_ORDER[0]);
    const run = (f: () => void) => { onClose(); f(); };
    const visits = [...STREAK_GIFTS.map((_, k) => k + 1), 30, 100];
    return (
        <>
            <Row title="Thẻ chào khi quay lại">
                <Btn onClick={() => run(() => api.showWelcome({ ripe: 4, animals: 2, helper: 3 }))}>Cây chín · vật nuôi · tưới hộ</Btn>
                {visits.map((v) => <Btn key={v} ghost onClick={() => run(() => api.showWelcome({ ripe: 0, animals: 0, helper: 0, gift: STREAK_GIFTS[(v - 1) % STREAK_GIFTS.length], visits: v }))}>Quà ghé lần {v}</Btn>)}
            </Row>
            <Row title="Chào mùa mới">
                {SEASONS.map((s, k) => <Btn key={s.id} onClick={() => run(() => api.showSeason(k))}>{SEASON_TEXT[s.id].name}</Btn>)}
            </Row>
            <Row title="Thư (mở thẳng, không cần mốc)">
                <select value={letter} onChange={(e) => setLetter(e.target.value as LetterId)}>
                    {LETTER_ORDER.map((id) => <option key={id} value={id}>{id} · {LETTERS[id].title}</option>)}
                </select>
                <Btn onClick={() => run(() => api.openLetter(letter))}>Mở thư</Btn>
            </Row>
            <Row title="Khoảnh khắc lớn">
                <Btn onClick={() => run(api.replayBloom)}>Cây nở hoa + thư</Btn>
                <Btn onClick={() => run(api.showIntro)}>Mở đầu (thư 6 tháng)</Btn>
                <Btn onClick={() => run(api.showDeed)}>Sổ đỏ nông trại</Btn>
            </Row>
            <Row title="Hướng dẫn: nhảy tới bước">
                {TUTORIAL.map((_, k) => <Btn key={k} ghost onClick={() => run(() => api.setTutorial(k))}>Bước {k + 1}</Btn>)}
                <Btn ghost onClick={() => api.setTutorial(-1)}>Xong</Btn>
            </Row>
        </>
    );
}

// ---------------- Ép sự kiện ngẫu nhiên ----------------
function EventTab({ api, onClose }: { api: CheatApi; onClose: () => void }) {
    const st = useFarm();
    const [fish, setFish] = useState(qaForce.fish ?? '');
    const [market, setMarket] = useState<string>(qaForce.market ?? '');
    const run = (f: () => void) => { onClose(); f(); };
    return (
        <>
            <Row title="Bướm (bay qua khung nhìn)">
                <Btn onClick={() => run(() => api.scene()?.spawnButterfly(true))}>Bướm vàng</Btn>
                <Btn ghost onClick={() => run(() => api.scene()?.spawnButterfly(false))}>Bướm thường</Btn>
                {(['firefly', 'luna', 'rosy', 'star'] as const).map((k) => <Btn key={k} ghost onClick={() => run(() => api.scene()?.spawnNightBug(k))}>{NIGHT_BUG_NAME[k]}</Btn>)}
            </Row>
            <Row title="Hiệu ứng tưới (A/B) — chọn rồi tưới thử vài ô">
                {([['a', 'A · PixelFX'], ['b', 'B · gợn vẽ tay'], ['old', 'Cũ · chỉ giọt']] as const).map(([k, name]) => (
                    <Btn key={k} ghost onClick={() => { const sc = api.scene(); if (sc) { sc.waterFx = k; api.toast(`Hiệu ứng tưới: ${name}`); } }}>{name}</Btn>
                ))}
            </Row>
            <Row title="Bé Corgi (cần Nhà chó, trời không mưa)">
                {(['sit', 'wag', 'sniff', 'bark', 'bow', 'chase', 'jump', 'roll', 'sleep', 'wake', 'pet', 'eat', 'zoom'] as const).map((a) => (
                    <Btn key={a} ghost onClick={() => run(() => { C.ownDecor('doghouse'); api.scene()?.corgiDebug(a); })}>{a}</Btn>
                ))}
                <Btn ghost onClick={() => C.resetCorgiFeed()}>Cho ăn lại hôm nay</Btn>
            </Row>
            <Row title="Sự cố trên ô đang trồng">
                <Btn onClick={() => C.plotProblems('weeds')}>Cỏ dại</Btn>
                <Btn onClick={() => C.plotProblems('bugs')}>Sâu</Btn>
                <Btn onClick={() => C.plotProblems('dry')}>Đất khô</Btn>
            </Row>
            <Row title="Câu cá: lần câu trúng tiếp theo ra">
                <select value={fish} onChange={(e) => { const v = e.target.value as FishId | 'bottle' | 'miss' | ''; setFish(v); if (v) qaForce.fish = v; else delete qaForce.fish; }}>
                    <option value="">ngẫu nhiên</option>
                    {FISH_ORDER.map((f) => <option key={f} value={f}>{ITEMS[f].name}</option>)}
                    <option value="bottle">chai thư</option>
                    <option value="miss">trượt</option>
                </select>
                <Btn ghost onClick={C.resetFishing}>Hồi lượt câu</Btn>
            </Row>
            <Row title={`Chợ phiên hôm nay: ${ITEMS[marketDeal(st)].name}`}>
                <select value={market} onChange={(e) => { const v = e.target.value; setMarket(v); if (v) qaForce.market = v as ItemId; else delete qaForce.market; }}>
                    <option value="">theo ngày</option>
                    {ITEM_ORDER.map((i) => <option key={i} value={i}>{ITEMS[i].name}</option>)}
                </select>
            </Row>
            <Row title="Đơn hàng của một khách (ô đầu)">
                {NPC_ORDER.map((n) => <Btn key={n} ghost onClick={() => run(() => { C.newOrders(n); api.openOrders(); })}>{NPCS[n].name}</Btn>)}
            </Row>
            <Row title="Mục tiêu mùa · bộ sưu tập">
                <Btn onClick={() => C.seasonGoalsDone(seasonIndex())}>Đủ mục tiêu các mùa đã mở</Btn>
                <Btn onClick={C.medalsReady}>Đủ mọi huy hiệu</Btn>
            </Row>
        </>
    );
}

// ---------------- Kiểm tra lỗi · trải nghiệm ----------------
const AREAS: [string, { x: number; y: number }][] = [
    ['Nhà', OBJ.house], ['Ruộng', { x: OBJ.board.x + 60, y: OBJ.board.y }], ['Cây Thương Thương', OBJ.tree], ['Ao', OBJ.pond],
    ['Bãi chăn thả', { x: OBJ.coop.x, y: OBJ.coop.y + 120 }], ['Kabigon', OBJ.kabigon], ['Góc Mèo Mun', OBJ.catNook], ['Cửa hàng', OBJ.shop],
];
function DebugTab({ api, onClose }: { api: CheatApi; onClose: () => void }) {
    const [calm, setCalm] = useState(reducedMotion());
    const run = (f: () => void) => { onClose(); f(); };
    const snap = async () => {
        const b = await api.scene()?.snapshot();
        if (!b) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = `farm-${iso(new Date())}-${Date.now() % 100000}.png`;
        a.click();
        URL.revokeObjectURL(a.href);
    };
    return (
        <>
            <Row title={`Giảm chuyển động (hiện: ${calm ? 'bật' : 'tắt'})`}>
                <Btn onClick={() => { forceReducedMotion(true); setCalm(true); }}>Bật</Btn>
                <Btn onClick={() => { forceReducedMotion(false); setCalm(false); }}>Tắt</Btn>
                <Btn ghost onClick={() => { forceReducedMotion(null); setCalm(reducedMotion()); }}>Theo máy</Btn>
            </Row>
            <Row title="Giả lập lỗi">
                <Btn onClick={() => run(api.elsewhere)}>Tab khác đang mở nông trại</Btn>
                <Btn onClick={() => run(api.loadFail)}>Lỗi tải hình</Btn>
            </Row>
            <Row title="Hiệu năng">
                <Btn onClick={api.toggleFps}>Bật / tắt FPS</Btn>
                {!QA_ENABLED ? null : qaHas('farmlite')
                    ? <Btn ghost onClick={() => reloadWith({ farmlite: null })}>Tắt chế độ máy yếu</Btn>
                    : <Btn onClick={() => reloadWith({ farmlite: '' })}>Chế độ máy yếu (?farmlite)</Btn>}
            </Row>
            <Row title="Camera">
                {AREAS.map(([name, p]) => <Btn key={name} ghost onClick={() => run(() => api.scene()?.focusOn(p.x, p.y - 16))}>{name}</Btn>)}
                {[2, 3, 4, 5, 6].map((z) => <Btn key={z} ghost onClick={() => run(() => api.scene()?.zoomLevel(z))}>×{z}</Btn>)}
            </Row>
            <Row title="Chụp màn hình">
                <Btn onClick={() => void snap()}>Lưu PNG cảnh nông trại (không có giao diện)</Btn>
            </Row>
        </>
    );
}
