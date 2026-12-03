// Kiểu cho psg.js (pixel-sprite-generator, vendored)
// Mask: -1 luôn là viền · 0 trống · 1 ngẫu nhiên trống/thân · 2 ngẫu nhiên viền/thân
export class Mask {
    constructor(data: number[], width: number, height: number, mirrorX?: boolean, mirrorY?: boolean);
}
export class Sprite {
    constructor(mask: Mask, isColored?: boolean);
    width: number;
    height: number;
    canvas: HTMLCanvasElement;
    /** -1 viền · 0 trống · >0 thân (sau khi đã sinh) */
    getData(x: number, y: number): number;
}
export function setPsgRandom(fn: () => number): void;
