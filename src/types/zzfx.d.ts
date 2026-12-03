// ZzFX không kèm kiểu TypeScript. Tham số là chuỗi số lấy từ trình thiết kế https://killedbyapixel.github.io/ZzFX/
// Lưu ý: ZzFX tạo AudioContext ngay lúc import → chỉ import trong code chạy trên trình duyệt (không import trong test).
declare module 'zzfx' {
    type Params = (number | undefined)[];
    export function zzfx(...params: Params): AudioBufferSourceNode;
    export class ZZFXSound {
        constructor(params: Params);
        play(...args: (number | boolean | undefined)[]): AudioBufferSourceNode;
    }
    export const ZZFX: {
        volume: number;
        sampleRate: number;
        audioContext: AudioContext;
        play(...params: Params): AudioBufferSourceNode;
        playSamples(...channels: number[][]): AudioBufferSourceNode;
        buildSamples(...params: Params): number[];
        getNote(semitoneOffset?: number, rootNoteFrequency?: number): number;
    };
}
