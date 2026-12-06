import gsap from 'gsap';
import { useEffect, useRef } from 'react';

// Chỉ khi dev: ?fps → góc màn hình hiện số khung hình/giây, thời gian khung hình trung bình / tệ nhất (1 giây gần nhất)
// và độ phân giải. Dùng để đo trên điện thoại thật qua `npm run dev -- --host`.
export const SHOW_FPS = import.meta.env.DEV && new URLSearchParams(location.search).has('fps');

export function FpsMeter() {
    const el = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let frames = 0, worst = 0, acc = 0, last = performance.now();
        const tick = () => {
            const t = performance.now(), dt = t - last;
            last = t;
            frames++; acc += dt; worst = Math.max(worst, dt);
            if (acc >= 1000 && el.current) {
                el.current.textContent = `${Math.round((frames * 1000) / acc)} fps · ${(acc / frames).toFixed(1)} ms · max ${worst.toFixed(0)} ms · dpr ${devicePixelRatio}`;
                frames = 0; acc = 0; worst = 0;
            }
        };
        gsap.ticker.add(tick);
        return () => gsap.ticker.remove(tick);
    }, []);
    return <div ref={el} style={{ position: 'fixed', left: 6, bottom: 6, zIndex: 999, font: '12px monospace', background: '#000a', color: '#9f9', padding: '2px 6px', borderRadius: 4, pointerEvents: 'none' }}>…</div>;
}
