import { Component, type ReactNode } from 'react';
import { LOAD_FAIL } from '../home/text';
import { Dialog } from './Dialog';

// Bọc màn chơi tải lười: lỗi tải code (mất mạng, vừa có bản mới) → hộp thoại "Tải lại / Về nhà" thay vì màn trống.
// React.lazy nhớ lỗi cũ nên "Tải lại" tải lại cả trang (service worker vẫn giữ bản đã cache).
export class LoadBoundary extends Component<{ onHome: () => void; children: ReactNode }, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <Dialog
                open
                content={{
                    title: LOAD_FAIL.title,
                    body: LOAD_FAIL.body,
                    buttons: [
                        { label: LOAD_FAIL.reload, variant: 'gold', onClick: () => window.location.reload() },
                        { label: LOAD_FAIL.home, variant: 'ghost', onClick: this.props.onHome },
                    ],
                }}
            />
        );
    }
}
