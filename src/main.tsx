import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

// Xin trình duyệt giữ dữ liệu lâu dài (tiến trình nông trại, các màn đã qua), không tự xoá khi máy thiếu bộ nhớ.
// Chrome / Safari tự quyết, không hỏi; Firefox thì hiện hộp hỏi người chơi nên bỏ qua.
if (!/firefox/i.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {});

const CloudGame = lazy(() => import('./cloud/CloudGame'));

createRoot(document.getElementById('root')!).render(
    <Suspense fallback={null}>
        <CloudGame />
    </Suspense>,
);
