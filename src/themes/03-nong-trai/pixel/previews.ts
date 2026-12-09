import type { AnimalKind, DecorId } from '../data';
import { pt } from './assets';

type Piece = readonly [texture: string, x: number, y: number, tint?: string];
const decorArt: Record<DecorId, string | readonly Piece[]> = {
    scarecrow: 'scarecrow',
    fence: [['fence-l', 0, 0], ['fence-m', 16, 0], ['fence-r', 32, 0]],
    lanterns: [['lantern', 0, 0, '#f6a5ad'], ['lantern', 12, 3, '#ffe18d'], ['lantern', 24, 1, '#f7c0d2']],
    swing: 'tea-shop-idle',
    doghouse: 'doghouse',
    windmill: [['windmill', 7, 11], ['windmill-blades', 0, 0]],
    bench: 'bench',
    pond: [['pond', 0, 0], ['lily-bloom', 8, 19], ['lily', 58, 9], ['lily-bloom', 42, 29]],
    kabigon: 'sleepy-stand',
    arch: 'arch',
    xmas: 'xmas-0',
    mai: 'mai',
    balloons: 'balloons',
    bike: 'bike',
    hammock: 'hammock',
    telescope: 'telescope',
};
const previews = new Map<string, string>();

export function shopSpriteUrl(id: DecorId | AnimalKind) {
    const cached = previews.get(id);
    if (cached) return cached;
    const design = decorArt[id as DecorId] ?? `${id}-stand`;
    const pieces: readonly Piece[] = typeof design === 'string' ? [[design, 0, 0]] : design;
    const layers = pieces.map(([key, x, y, tint]) => ({ texture: pt(key).d, x, y, tint }));
    const c = document.createElement('canvas');
    const padding = 3;
    c.width = Math.max(...layers.map(({ texture, x }) => x + texture.frame.width)) + padding * 2;
    c.height = Math.max(...layers.map(({ texture, y }) => y + texture.frame.height)) + padding * 2;
    const ctx = c.getContext('2d')!;
    for (const { texture, x, y, tint } of layers) {
        const { x: sx, y: sy, width, height } = texture.frame;
        const hereX = x + padding, hereY = y + padding;
        ctx.drawImage(texture.source.resource as CanvasImageSource, sx, sy, width, height, hereX, hereY, width, height);
        if (tint) {
            ctx.globalCompositeOperation = 'source-atop';
            ctx.globalAlpha = 0.48;
            ctx.fillStyle = tint;
            ctx.fillRect(hereX, hereY, width, height);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }
    }
    const url = c.toDataURL();
    previews.set(id, url);
    return url;
}
