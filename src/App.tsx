import gsap from 'gsap';
import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { PixiHost } from './core/pixi/PixiHost';
import { HomeScreen } from './home/HomeScreen';
import { ThemeScreen } from './menu/ThemeScreen';
import { LoadBoundary } from './ui/LoadBoundary';
import { findLevel, findTheme, preloadLevels } from './themes';

// Home → chọn theme → chọn màn → chơi. Thoát màn thì về lại màn chọn màn của theme đó.
// Theme "một game riêng" (single, vd: Nông Trại): bấm ảnh là vào thẳng game, thoát ra về home.
// ?pixellab (chỉ khi chạy `npm run dev`): phòng thử phong cách pixel 2.5D cho Nông Trại — không vào bản build
const PixelLab = import.meta.env.DEV && new URLSearchParams(window.location.search).has('pixellab')
    ? lazy(() => import('./themes/03-nong-trai/pixel/PixelLab'))
    : null;

type Screen = { name: 'home' } | { name: 'theme'; id: string } | { name: 'level'; id: string };

// ?play=<id màn> (chỉ khi chạy `npm run dev`): vào thẳng một màn để thử, vd `?all&play=nong-trai`
function initialScreen(): Screen {
    const id = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('play') : null;
    return id && findLevel(id) ? { name: 'level', id } : { name: 'home' };
}

export function App({ onAccount, accountLabel }: { onAccount?: () => void; accountLabel?: string } = {}) {
    const [screen, setScreen] = useState<Screen>(initialScreen);
    const fade = useRef<HTMLDivElement>(null);
    const busy = useRef(false);

    // Lần đầu mở: từ đen hiện dần lên
    useLayoutEffect(() => {
        gsap.to(fade.current, { opacity: 0, duration: 1, delay: 0.2, ease: 'power2.out' });
        // Tải trước code các màn chơi sau khi hoạt ảnh mở đầu chạy xong → bấm vào là có ngay
        const t = window.setTimeout(preloadLevels, 3000);
        return () => clearTimeout(t);
    }, []);

    // Chuyển màn: tối dần → đổi → sáng dần
    // Màu màn chuyển hợp với nơi đến: tới theme ban ngày → hồng kem nhạt;
    // rời theme ban ngày về đêm → tím hoàng hôn (không sập đen đột ngột); còn lại → tím đêm
    const isLight = (s: Screen) => !!(s.name === 'theme' ? findTheme(s.id)?.theme : s.name === 'level' ? findLevel(s.id)?.theme : null)?.light;
    const fadeColor = (from: Screen, to: Screen) => (isLight(to) ? '#fbe9d6' : isLight(from) ? '#2b1f47' : '#0a0918');

    const go = (next: Screen) => {
        if (busy.current) return;
        busy.current = true;
        gsap.to(fade.current, {
            opacity: 1, backgroundColor: fadeColor(screen, next), duration: 0.55, ease: 'sine.inOut',
            onComplete: () => {
                setScreen(next);
                gsap.to(fade.current, { opacity: 0, duration: 0.8, delay: 0.2, ease: 'sine.inOut', onComplete: () => { busy.current = false; } });
            },
        });
    };

    const home = () => go({ name: 'home' });
    let content;
    if (screen.name === 'level') {
        const found = findLevel(screen.id);
        content = found
            ? <div key={found.level.id} style={{ display: 'contents' }}><LoadBoundary onHome={home}><Suspense fallback={null}>{found.level.render(() => go(found.theme.single ? { name: 'home' } : { name: 'theme', id: found.theme.id }), found.number)}</Suspense></LoadBoundary></div>
            : null;
    } else if (screen.name === 'theme') {
        const found = findTheme(screen.id);
        content = found ? <ThemeScreen key={found.theme.id} themeIndex={found.index} onPlay={(id) => go({ name: 'level', id })} onBack={home} /> : null;
    }
    const openTheme = (id: string) => {
        const t = findTheme(id)?.theme;
        go(t?.single && t.levels[0] ? { name: 'level', id: t.levels[0].id } : { name: 'theme', id });
    };
    if (PixelLab) content = <Suspense fallback={null}><PixelLab /></Suspense>;
    content ??= <HomeScreen onOpenTheme={openTheme} onAccount={onAccount} accountLabel={accountLabel} />;

    return (
        <>
            <PixiHost>{content}</PixiHost>
            <div ref={fade} className="screen-fade" />
        </>
    );
}
