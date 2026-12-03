import { Howler } from 'howler';

// Tiếng động & nhạc hộp tạo bằng Web Audio (không cần file âm thanh).
// Dùng chung AudioContext + âm lượng tổng của Howler → tắt/mở tiếng một chỗ, tự mở khoá sau lần chạm đầu tiên.

function audio(): { ctx: AudioContext; out: AudioNode } | null {
    const h = Howler as unknown as { ctx?: AudioContext; masterGain?: GainNode };
    if (!h.ctx) { try { Howler.volume(Howler.volume()); } catch { /* bỏ qua */ } }
    if (!h.ctx) return null;
    if (h.ctx.state === 'suspended') h.ctx.resume().catch(() => {});
    return { ctx: h.ctx, out: h.masterGain ?? h.ctx.destination };
}

// Một nốt: sóng + bao âm (vào nhanh, tắt dần)
function tone(freq: number, at: number, dur: number, type: OscillatorType = 'sine', vol = 0.2, slideTo?: number) {
    const a = audio();
    if (!a) return;
    const t0 = a.ctx.currentTime + at;
    const osc = a.ctx.createOscillator();
    const g = a.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur * 0.6);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(a.out);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
}

const hz = (semi: number) => 440 * Math.pow(2, semi / 12); // semi: số bán cung so với La4

// Tiếng xào xạc (nhiễu trắng qua bộ lọc) — đất, nước, gió
let noiseBuf: AudioBuffer | null = null;
function noise(at: number, dur: number, { type = 'bandpass' as BiquadFilterType, freq = 1000, to, q = 1, vol = 0.15 }: { type?: BiquadFilterType; freq?: number; to?: number; q?: number; vol?: number } = {}) {
    const a = audio();
    if (!a) return;
    if (!noiseBuf) {
        noiseBuf = a.ctx.createBuffer(1, a.ctx.sampleRate, a.ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t0 = a.ctx.currentTime + at;
    const src = a.ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = a.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t0);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    f.Q.value = q;
    const g = a.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f).connect(g).connect(a.out);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
}

export const sfx = {
    // ---- nông trại ----
    // cuốc đất: "phập" trầm + đất vụn
    dig() { tone(120, 0, 0.14, 'sine', 0.28, 70); noise(0, 0.16, { type: 'lowpass', freq: 900, vol: 0.18 }); },
    // tưới nước: "xèo xèo" mát lạnh
    splash() { noise(0, 0.45, { freq: 2600, to: 900, q: 0.7, vol: 0.13 }); tone(1300, 0.04, 0.09, 'sine', 0.05, 1900); tone(1700, 0.16, 0.08, 'sine', 0.04, 2400); },
    // gieo hạt: "pụp" nhỏ
    seed() { tone(700, 0, 0.09, 'sine', 0.16, 1100); },
    // thu hoạch: "pốp" vui + leng keng
    harvest() { tone(520, 0, 0.1, 'triangle', 0.2, 900); tone(1568, 0.07, 0.25, 'sine', 0.08); tone(2093, 0.12, 0.3, 'sine', 0.06); },
    // nhổ cỏ / bắt sâu: "sột"
    pluck() { noise(0, 0.12, { type: 'highpass', freq: 1800, vol: 0.12 }); tone(900, 0.02, 0.07, 'triangle', 0.08, 600); },
    // bón phân: lấp lánh đi lên
    magic() { [0, 4, 7, 11, 14].forEach((s, i) => tone(hz(15 + s), i * 0.05, 0.35, 'sine', 0.07)); },
    // tiếng xu
    coin() { tone(1976, 0, 0.1, 'square', 0.045); tone(2637, 0.07, 0.32, 'square', 0.045); },
    // lên cấp: hợp âm rải tưng bừng
    levelUp() { [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => tone(hz(3 + s), i * 0.08, 0.7, 'triangle', 0.11)); tone(hz(27), 0.6, 1.2, 'sine', 0.08); },
    // gà cục tác · bò "ụm bò" · cừu "be he"
    cluck() { [0, 0.11, 0.2].forEach((at, i) => tone(i === 2 ? 880 : 760, at, 0.07, 'square', 0.035, 560)); },
    moo() { tone(190, 0, 0.75, 'sawtooth', 0.05, 140); tone(380, 0, 0.75, 'sine', 0.03, 280); },
    baa() { [0, 0.08, 0.16, 0.24].forEach((at, i) => tone(i % 2 ? 470 : 440, at, 0.1, 'sawtooth', 0.03)); },
    // bắt bướm: "vút"
    swish() { noise(0, 0.28, { type: 'highpass', freq: 3000, to: 6000, vol: 0.07 }); tone(1500, 0, 0.25, 'sine', 0.06, 3000); },
    // mở thư / trái tim
    heart() { [0, 7, 12].forEach((s, i) => tone(hz(12 + s), i * 0.1, 0.8, 'sine', 0.09)); },

    // ---- chung ----
    // "ting" lò nướng
    ting() { tone(1568, 0, 1.4, 'sine', 0.22); tone(3136, 0, 0.8, 'sine', 0.07); tone(2093, 0.02, 1.1, 'sine', 0.1); },
    // chuông xe đạp "ring ring"
    bell() { for (const at of [0, 0.16]) { tone(2637, at, 0.45, 'triangle', 0.16); tone(3951, at, 0.3, 'sine', 0.06); } },
    // "bộp" khi đặt topping
    pop() { tone(520, 0, 0.12, 'sine', 0.22, 1100); },
    // tách nhẹ (bấm nút nhỏ, xoay ô)
    tick() { tone(1200, 0, 0.05, 'triangle', 0.08, 900); },
    // chuỗi nốt vui khi giải đúng
    chime() { [0, 4, 7, 12].forEach((s, i) => tone(hz(15 + s), i * 0.09, 0.6, 'triangle', 0.12)); },
    // "tách" máy ảnh
    shutter() { tone(900, 0, 0.04, 'square', 0.06); tone(300, 0.05, 0.06, 'square', 0.05); },
    // "hừm" khi sai
    nope() { tone(330, 0, 0.18, 'triangle', 0.12, 260); tone(262, 0.16, 0.25, 'triangle', 0.1, 220); },
};

// ---------------------------------------------------------------------------
// Hộp nhạc: giai điệu vui tươi lặp lại (Đô trưởng, ~100 nhịp/phút), nốt tam giác mềm + bè trầm
// ---------------------------------------------------------------------------
// Bán cung so với La4 (null = nghỉ); mỗi phần tử = 1 móc đơn
const MELODY: (number | null)[] = [
    3, 7, 10, 7, 12, 10, 7, null, 5, 8, 12, 8, 10, null, null, null,
    3, 7, 10, 15, 14, 12, 10, null, 8, 7, 5, 7, 3, null, null, null,
];
const BASS: (number | null)[] = [-21, null, null, null, -16, null, null, null, -19, null, null, null, -14, null, null, null,
    -21, null, null, null, -16, null, null, null, -19, null, null, null, -21, null, null, null];

// Một bản nhạc cho hộp nhạc: giai điệu + bè trầm (mỗi phần tử = 1 móc đơn), nhịp/phút, độ dài nốt
export type Song = { melody: (number | null)[]; bass: (number | null)[]; bpm: number; lead?: OscillatorType; leadDur?: number; leadVol?: number };
export const BAKERY_SONG: Song = { melody: MELODY, bass: BASS, bpm: 100 };

// Nông trại: đồng quê vui tươi, Đô trưởng ngũ cung, ~112 nhịp/phút, bè trầm "um-pa"
export const FARM_SONG: Song = {
    bpm: 112, lead: 'triangle', leadDur: 0.32, leadVol: 0.1,
    melody: [
        7, 10, 12, 10, 7, null, 3, 5, 7, 7, 5, 3, 5, null, null, null,
        10, 12, 15, 12, 10, null, 7, 10, 12, 10, 7, 5, 3, null, null, null,
        15, 12, 10, 7, 10, null, 12, null, 10, 7, 5, 7, 10, null, null, null,
        7, 5, 3, 5, 7, 10, 12, 10, 7, 5, 5, 7, 3, null, null, null,
    ],
    bass: [
        -21, null, -14, null, -21, null, -14, null, -26, null, -19, null, -26, null, -19, null,
        -24, null, -17, null, -24, null, -17, null, -26, null, -19, null, -21, null, null, null,
        -28, null, -21, null, -28, null, -21, null, -21, null, -14, null, -21, null, -14, null,
        -24, null, -17, null, -24, null, -17, null, -26, null, -19, null, -21, null, null, null,
    ],
};

class MusicBox {
    private timer = 0;
    private step = 0;
    private next = 0;
    private gain: GainNode | null = null;
    private stopTimer = 0;
    private song: Song = BAKERY_SONG;
    playing = false;

    // Chuyển màn: màn cũ gọi stop(), màn mới gọi start() ngay sau → nhạc không bị ngắt (nếu cùng bài)
    start(volume = 0.5, song: Song = BAKERY_SONG) {
        clearTimeout(this.stopTimer);
        if (this.playing && this.song === song) return;
        if (this.playing) this.stopNow();
        const a = audio();
        if (!a) return;
        this.song = song;
        this.playing = true;
        this.gain = a.ctx.createGain();
        this.gain.gain.setValueAtTime(0.0001, a.ctx.currentTime);
        this.gain.gain.exponentialRampToValueAtTime(volume, a.ctx.currentTime + 1.2);
        this.gain.connect(a.out);
        this.next = a.ctx.currentTime + 0.1;
        this.step = 0;
        const eighth = 60 / song.bpm / 2;
        const schedule = () => {
            const b = audio();
            if (!b || !this.gain) return;
            while (this.next < b.ctx.currentTime + 0.25) {
                const m = song.melody[this.step % song.melody.length], bs = song.bass[this.step % song.bass.length];
                if (m !== null) this.note(b.ctx, hz(m), this.next, song.leadDur ?? 0.55, song.lead ?? 'triangle', song.leadVol ?? 0.09);
                if (bs !== null) this.note(b.ctx, hz(bs), this.next, 1.1, 'sine', 0.07);
                this.next += eighth;
                this.step++;
            }
        };
        schedule();
        this.timer = window.setInterval(schedule, 80);
    }

    private note(ctx: AudioContext, f: number, t0: number, dur: number, type: OscillatorType, vol: number) {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = type; osc.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g).connect(this.gain!);
        osc.start(t0); osc.stop(t0 + dur + 0.05);
    }

    stop() {
        clearTimeout(this.stopTimer);
        this.stopTimer = window.setTimeout(() => this.stopNow(), 300);
    }

    private stopNow() {
        if (!this.playing) return;
        this.playing = false;
        clearInterval(this.timer);
        const a = audio(), g = this.gain;
        this.gain = null;
        if (a && g) {
            g.gain.cancelScheduledValues(a.ctx.currentTime);
            g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), a.ctx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.0001, a.ctx.currentTime + 0.5);
            setTimeout(() => g.disconnect(), 700);
        }
    }
}

export const musicBox = new MusicBox();
