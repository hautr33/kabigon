import gsap from 'gsap';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { reducedMotion } from '../../../core/motion';
import { CoinIcon, HeartIcon, ItemIcon, ToolIcon, XpIcon } from '../art/common';
import type { ItemId, ToolId } from '../data';

// Hiệu ứng chữ / icon bay trên giao diện (DOM, đặt theo toạ độ màn hình).
let layer: HTMLDivElement | null = null;
export const setFxLayer = (el: HTMLDivElement | null) => { layer = el; };

const markup = new Map<string, string>();
const svg = (key: string, el: () => ReactElement) => {
    let m = markup.get(key);
    if (!m) { m = renderToStaticMarkup(el()); markup.set(key, m); }
    return m;
};
export const icoItem = (id: ItemId) => svg(`i-${id}`, () => createElement(ItemIcon, { id, className: 'fm-fx-ico' }));
export const icoCoin = () => svg('coin', () => createElement(CoinIcon, { className: 'fm-fx-ico' }));
export const icoHeart = () => svg('heart', () => createElement(HeartIcon, { className: 'fm-fx-ico' }));
export const icoXp = () => svg('xp', () => createElement(XpIcon, { className: 'fm-fx-ico' }));
export const icoTool = (id: ToolId) => svg(`t-${id}`, () => createElement(ToolIcon, { id, className: 'fm-fx-tool' }));

// Chữ nổi lên rồi mờ dần. html có thể chứa icon (svg).
export function floatText(x: number, y: number, html: string, cls = '', delay = 0) {
    if (!layer) return;
    const el = document.createElement('div');
    el.className = `fm-float ${cls}`;
    el.innerHTML = html;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.opacity = '0';
    layer.appendChild(el);
    if (reducedMotion()) { // giảm chuyển động: hiện tại chỗ rồi mờ đi, không bay lên
        gsap.timeline({ delay, onComplete: () => el.remove() }).set(el, { y: -30 }).to(el, { opacity: 1, duration: 0.2 }).to(el, { opacity: 0, duration: 0.4 }, '+=0.8');
        return;
    }
    gsap.timeline({ delay, onComplete: () => el.remove() })
        .fromTo(el, { y: 6, opacity: 0, scale: 0.6 }, { y: -30, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2.2)' })
        .to(el, { y: -62, opacity: 0, duration: 0.6, ease: 'power1.in' }, '+=0.55');
}

// Icon bay theo đường cong tới một phần tử (vd: nút Nhà kho), phần tử đó nảy lên khi icon tới nơi
export function flyTo(x: number, y: number, target: Element | null, html: string, delay = 0) {
    if (!layer || !target || reducedMotion()) return; // giảm chuyển động: số trên thanh trên cùng tự đổi là đủ
    const r = target.getBoundingClientRect();
    const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
    const el = document.createElement('div');
    el.className = 'fm-fly';
    el.innerHTML = html;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.opacity = '0';
    layer.appendChild(el);
    const p = { t: 0 };
    const cx = (x + tx) / 2 + (Math.random() - 0.5) * 120, cy = Math.min(y, ty) - 120 - Math.random() * 60;
    gsap.to(p, {
        t: 1, duration: 0.85, delay, ease: 'power1.in',
        onStart: () => { el.style.opacity = '1'; },
        onUpdate: () => {
            const t = p.t, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
            el.style.left = `${a * x + b * cx + c * tx}px`;
            el.style.top = `${a * y + b * cy + c * ty}px`;
            el.style.transform = `translate(-50%, -50%) scale(${1.2 - t * 0.5}) rotate(${t * 40}deg)`;
        },
        onComplete: () => {
            el.remove();
            gsap.fromTo(target, { scale: 1.25 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1.2, 0.4)', clearProps: 'transform' });
        },
    });
}

// Icon công cụ "vung" một cái tại chỗ thao tác (dùng khi chạm bằng tay, không có con trỏ chuột)
export function toolPop(x: number, y: number, tool: ToolId) {
    if (!layer || reducedMotion()) return;
    const el = document.createElement('div');
    el.className = 'fm-toolpop';
    el.innerHTML = icoTool(tool);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    layer.appendChild(el);
    gsap.timeline({ onComplete: () => el.remove() })
        .fromTo(el, { scale: 0.4, opacity: 0, rotate: -30 }, { scale: 1, opacity: 1, rotate: 10, duration: 0.18, ease: 'back.out(2)' })
        .to(el, { rotate: -25, duration: 0.14 })
        .to(el, { opacity: 0, y: -10, duration: 0.3 });
}

// Pháo giấy (lên cấp, hoàn thành Cây Thương Thương)
export function confetti(n = 70) {
    if (!layer || reducedMotion()) return;
    const colors = ['#ff8fa8', '#ffd23f', '#9be15d', '#8ec5ff', '#ffab45', '#fff'];
    for (let i = 0; i < n; i++) {
        const el = document.createElement('div');
        el.className = 'fm-confetti';
        el.style.background = colors[i % colors.length];
        el.style.left = `${Math.random() * 100}vw`;
        el.style.top = '-20px';
        if (i % 3 === 0) el.style.borderRadius = '50%';
        layer.appendChild(el);
        gsap.to(el, {
            y: window.innerHeight + 40, x: (Math.random() - 0.5) * 200, rotation: Math.random() * 720 - 360,
            duration: 2.2 + Math.random() * 1.6, delay: Math.random() * 0.6, ease: 'power1.in', onComplete: () => el.remove(),
        });
    }
}
