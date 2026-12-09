import { useCallback, useEffect, useRef, useState } from 'react';
import { activeFarmSaveKey, useFarm } from './store';

// Một nông trại chỉ "được chăm" ở một tab/cửa sổ (KBG-004): tab mở sau giành quyền, tab cũ dừng đồng hồ và hiện thẻ
// "Nông trại đang mở ở cửa sổ khác" — bấm "Chăm ở đây" thì nạp lại bản lưu mới nhất rồi giành quyền lại.
// Nhờ vậy tab cũ không còn ghi đè quả tim / thư vừa nhận ở tab kia.
const TAB_ID = Math.random().toString(36).slice(2);
const CHANNEL = 'kabigon.farm.tab';

export function useFarmTab() {
    const [elsewhere, setElsewhere] = useState(false);
    const ch = useRef<BroadcastChannel | null>(null);

    const claim = useCallback(() => {
        void useFarm.persist.rehydrate(); // localStorage đồng bộ: state mới nhất có ngay
        ch.current?.postMessage({ type: 'claim', id: TAB_ID });
        setElsewhere(false);
    }, []);

    useEffect(() => {
        if (typeof BroadcastChannel === 'undefined') return;
        const c = new BroadcastChannel(`${CHANNEL}:${activeFarmSaveKey()}`);
        ch.current = c;
        c.onmessage = (e: MessageEvent<{ type?: string; id?: string }>) => {
            if (e.data?.type === 'claim' && e.data.id !== TAB_ID) setElsewhere(true);
        };
        claim();
        return () => { c.close(); ch.current = null; };
    }, [claim]);

    // menu cheat (dev / QA): giả làm tab khác vừa giành quyền
    const fakeElsewhere = useCallback(() => setElsewhere(true), []);
    return { elsewhere, claim, fakeElsewhere };
}
