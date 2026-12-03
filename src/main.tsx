import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

// Xin trình duyệt giữ dữ liệu lâu dài (tiến trình nông trại, các màn đã qua), không tự xoá khi máy thiếu bộ nhớ.
// Chrome / Safari tự quyết, không hỏi; Firefox thì hiện hộp hỏi người chơi nên bỏ qua.
if (!/firefox/i.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {});

createRoot(document.getElementById('root')!).render(<App />);
