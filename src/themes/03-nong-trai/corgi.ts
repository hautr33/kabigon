// Bé Corgi: "bộ não" chọn hành động (không đụng Pixi — FarmScene vẽ theo `act`, test chạy được trong Node).
// Thời gian tính bằng giây theo đồng hồ của scene. Không gắn thưởng vào hành động tự phát: chỉ để bé ghé là thấy Corgi đang làm gì đó.

export type CorgiAct =
    | 'walk' // đi dạo tới điểm kế tiếp (FarmScene lo di chuyển)
    | 'sit' | 'wag' | 'sniff' | 'bark' | 'bow' // hành động nhàn khi dừng lại
    | 'chase' // đuổi theo bướm (ban ngày)
    | 'sleep' | 'wake' // ngủ trước nhà chó (tối / trưa) · bị chạm thì hé mắt rồi ngủ tiếp
    | 'jump' | 'roll' // phản ứng khi chạm (chạm 3 lần nhanh = lăn tròn)
    | 'pet' // đang được giữ tay xoa đầu
    | 'eat' // bé cho ăn
    | 'zoom'; // chạy vòng vòng vui mừng

export type CorgiCtx = {
    /** buổi tối / đêm (đèn đã lên) hoặc giờ ngủ trưa → muốn ngủ */
    sleepy: boolean;
    /** có bướm bay gần đó */
    butterfly: boolean;
    rnd?: () => number;
};

export const CORGI_TIMING = {
    tapWindow: 1.2, // 3 lần chạm trong khoảng này → lăn tròn
    sleep: [25, 50], sit: [4, 7], sniff: [2.5, 4], wag: 1.6, bark: 1.2, bow: 1.4, chase: 4.5,
    jump: 0.7, roll: 1.4, wake: 1.6, eat: 2.4, zoom: 3.2, zoomCooldown: 40,
} as const;

// Hành động nhàn khi đi dạo xong một đoạn: trọng số (cao = hay gặp)
const IDLE: [CorgiAct, number][] = [['walk', 4], ['sit', 3], ['sniff', 3], ['wag', 2], ['bark', 1], ['bow', 1]];
const TAP_CYCLE: CorgiAct[] = ['wag', 'jump', 'bow'];

/** Hành động bị chạm / xoa / cho ăn chen ngang được (không chen vào lúc đang ăn hoặc đang lăn) */
const BUSY = new Set<CorgiAct>(['eat', 'roll', 'zoom']);

export class CorgiBrain {
    act: CorgiAct = 'walk';
    started = 0;
    until = 0;
    private taps: number[] = [];
    private cycle = 0;
    private zoomReady = 0;

    private set(act: CorgiAct, t: number, dur: number) {
        this.act = act;
        this.started = t;
        this.until = t + dur;
        return act;
    }
    private span(r: number | readonly [number, number], rnd: () => number) {
        return typeof r === 'number' ? r : r[0] + rnd() * (r[1] - r[0]);
    }

    /** Tiến độ hành động hiện tại 0..1 (dùng cho hoạt ảnh nhảy / lăn) */
    progress(t: number) {
        return this.until > this.started ? Math.min(1, Math.max(0, (t - this.started) / (this.until - this.started))) : 1;
    }

    /** Gọi mỗi khung hình. Hết giờ hành động → quay về đi dạo (hoặc ngủ tiếp nếu đang buồn ngủ). */
    tick(t: number, ctx: CorgiCtx): CorgiAct {
        const rnd = ctx.rnd ?? Math.random;
        if (this.act === 'pet') return this.act; // xoa đầu kết thúc khi bé thả tay (holdEnd)
        if (this.act === 'walk' || this.act === 'chase') {
            if (ctx.sleepy && this.act === 'walk') return this.set('sleep', t, this.span(CORGI_TIMING.sleep, rnd));
            if (this.act === 'chase' && t >= this.until) return this.set('jump', t, CORGI_TIMING.jump);
            return this.act;
        }
        if (t < this.until) return this.act;
        if ((this.act === 'sleep' || this.act === 'wake') && ctx.sleepy) return this.set('sleep', t, this.span(CORGI_TIMING.sleep, rnd));
        if (this.act === 'sit' && rnd() < 0.4) return this.set('wag', t, CORGI_TIMING.wag);
        return this.set('walk', t, 0);
    }

    /** Đi dạo tới nơi: chọn việc nhàn kế tiếp. Trả 'walk' = đi tiếp tới điểm mới. */
    idle(t: number, ctx: CorgiCtx): CorgiAct {
        const rnd = ctx.rnd ?? Math.random;
        if (ctx.sleepy) return this.set('sleep', t, this.span(CORGI_TIMING.sleep, rnd));
        const pool: [CorgiAct, number][] = ctx.butterfly ? [...IDLE, ['chase', 3]] : IDLE;
        let r = rnd() * pool.reduce((a, [, w]) => a + w, 0);
        for (const [act, w] of pool) {
            r -= w;
            if (r > 0) continue;
            if (act === 'walk') return this.set('walk', t, 0);
            const dur = act === 'sit' ? this.span(CORGI_TIMING.sit, rnd) : act === 'sniff' ? this.span(CORGI_TIMING.sniff, rnd) : CORGI_TIMING[act as 'wag' | 'bark' | 'bow' | 'chase'];
            return this.set(act, t, dur);
        }
        return this.set('walk', t, 0);
    }

    /** Bé chạm vào Corgi. Trả phản ứng để FarmScene/FarmGame vẽ + phát tiếng. */
    tap(t: number): CorgiAct {
        if (this.act === 'sleep' || this.act === 'wake') return this.set('wake', t, CORGI_TIMING.wake);
        if (BUSY.has(this.act)) return this.act;
        this.taps = [...this.taps.filter((x) => t - x <= CORGI_TIMING.tapWindow), t];
        if (this.taps.length >= 3) {
            this.taps = [];
            return this.set('roll', t, CORGI_TIMING.roll);
        }
        const act = TAP_CYCLE[this.cycle++ % TAP_CYCLE.length];
        return this.set(act, t, CORGI_TIMING[act as 'wag' | 'jump' | 'bow']);
    }

    /** Bé giữ tay trên Corgi (xoa đầu). Đang ngủ cũng được xoa, Corgi lim dim tận hưởng. */
    holdStart(t: number): boolean {
        if (BUSY.has(this.act)) return false;
        this.taps = [];
        this.set('pet', t, 0);
        return true;
    }
    holdEnd(t: number) {
        if (this.act === 'pet') this.set('wag', t, CORGI_TIMING.wag);
    }

    feed(t: number) {
        this.taps = [];
        this.set('eat', t, CORGI_TIMING.eat);
    }

    /** Vui mừng (thu hoạch liên tục / lên cấp): chạy vòng vòng. Không chen vào giấc ngủ, lúc ăn, lúc được xoa; có thời gian nghỉ. */
    celebrate(t: number): boolean {
        if (t < this.zoomReady || this.act === 'sleep' || this.act === 'wake' || this.act === 'pet' || BUSY.has(this.act)) return false;
        this.zoomReady = t + CORGI_TIMING.zoomCooldown;
        this.set('zoom', t, CORGI_TIMING.zoom);
        return true;
    }

    /** Menu cheat: ép một hành động (pet giữ tới khi gọi holdEnd; ngủ / ngồi / đánh hơi lấy thời lượng giữa khoảng) */
    force(act: CorgiAct, t: number) {
        this.taps = [];
        const T = CORGI_TIMING as Record<string, number | readonly [number, number]>;
        const r = T[act];
        this.set(act, t, act === 'pet' || act === 'walk' ? 0 : r === undefined ? 3 : typeof r === 'number' ? r : (r[0] + r[1]) / 2);
    }

    /** Về trạng thái đi dạo (hết mưa, hết nằm ngửa, menu cheat) */
    reset(t: number) {
        this.taps = [];
        this.set('walk', t, 0);
    }
}
