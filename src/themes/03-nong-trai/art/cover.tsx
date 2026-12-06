// Ảnh polaroid của theme nông trại (trang home): cùng phong cách pixel với game — trời, đồi, ngôi nhà mái hồng,
// Cây Thương Thương (đúng mùa, đúng số trái tim đã hái), một ô ruộng chín, Gà Bông. Vẽ canvas 144×144 rồi phóng pixel.
import { useEffect, useRef } from 'react';
import { loadDioramaArt, paintDiorama, paintSky } from '../pixel/diorama';

const SIZE = 144;

export function FarmCover() {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const c = ref.current;
        if (!c) return;
        const ctx = c.getContext('2d')!;
        paintSky(ctx, SIZE, SIZE, SIZE - 34);
        let alive = true;
        loadDioramaArt().then((img) => { if (alive) paintDiorama(ctx, SIZE, SIZE, img, { compact: true }); }).catch(() => { /* giữ bầu trời */ });
        return () => { alive = false; };
    }, []);
    return <canvas ref={ref} width={SIZE} height={SIZE} className="pol-pixel" aria-hidden />;
}
