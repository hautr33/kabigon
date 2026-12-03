// Ảnh polaroid của theme nông trại (trang home): trời xanh, đồi, ngôi nhà mái hồng, Cây Thương Thương, Gà Bông đội nón lá.
import { C, INK, OL, heartD } from './common';

export function FarmCover() {
    return (
        <svg viewBox="0 0 160 160" preserveAspectRatio="xMidYMid slice">
            <defs>
                <linearGradient id="fc-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#7cc6ff" /><stop offset="0.7" stopColor="#bfe6ff" /><stop offset="1" stopColor="#e6f7ff" />
                </linearGradient>
            </defs>
            <rect width="160" height="160" fill="url(#fc-sky)" />
            <circle cx="28" cy="26" r="18" fill="#fff6c9" opacity="0.6" />
            <circle cx="28" cy="26" r="11" fill="#ffe57a" />
            <g fill="#fff"><circle cx="104" cy="24" r="8" /><circle cx="116" cy="20" r="11" /><circle cx="128" cy="25" r="8" /></g>
            <path d="M0 80Q40 62 80 74T160 68V160H0Z" fill="#bae29a" />
            <path d="M0 96Q50 82 100 92T160 88V160H0Z" fill="#a9db74" />
            {/* luống ruộng */}
            {[0, 1, 2, 3].map((r) => (
                <path key={r} d={`M${18 + r * 10} ${148 - r * 9}L${78 + r * 10} ${128 - r * 9}`} stroke="#b47a4a" strokeWidth="6" strokeLinecap="round" />
            ))}
            {[[30, 140], [46, 135], [62, 130], [40, 131], [56, 126], [72, 121], [50, 122], [66, 117]].map(([x, y], i) => (
                <g key={i}><circle cx={x} cy={y - 4} r="3.2" fill={C.leaf} stroke={INK} strokeWidth="1" /><circle cx={x + 1} cy={y - 1} r="2.2" fill={i % 2 ? '#ff5f7e' : '#ff9437'} stroke={INK} strokeWidth="0.8" /></g>
            ))}
            {/* ngôi nhà */}
            <g transform="translate(92 58)">
                <OL w={1.8}>
                    <rect x="6" y="26" width="38" height="28" rx="2" fill="#fff3e2" />
                    <path d="M0 28L25 6L50 28Z" fill="#ef7f7a" />
                </OL>
                <path d={heartD(34, 38, 0.5)} fill="#bfe6ff" stroke={INK} strokeWidth="1" />
                <rect x="13" y="38" width="10" height="16" rx="4" fill="#d9825f" stroke={INK} strokeWidth="1.2" />
            </g>
            {/* Cây Thương Thương */}
            <g transform="translate(116 70)">
                <rect x="14" y="30" width="7" height="22" rx="2" fill="#b97a48" stroke={INK} strokeWidth="1.4" />
                <path d={heartD(17.5, 20, 2.1)} fill="#ffb3c8" stroke={INK} strokeWidth="1.8" />
                <path d={heartD(17.5, 24, 0.5)} fill="#ff5f86" stroke={INK} strokeWidth="1" />
            </g>
            {/* Gà Bông đội nón lá */}
            <g transform="translate(104 118)">
                <OL w={1.6}>
                    <ellipse cx="12" cy="14" rx="12" ry="11" fill="#ffe36e" />
                    <path d="M-2 6L12 -6L26 6Q12 10 -2 6Z" fill="#f6dc95" />
                </OL>
                <circle cx="8" cy="13" r="1.4" fill={INK} /><circle cx="16" cy="13" r="1.4" fill={INK} />
                <path d="M10 16h4l-2 2.4z" fill="#ffab45" />
                <ellipse cx="5" cy="17" rx="2" ry="1.2" fill="#ff8fa8" opacity="0.8" />
                <ellipse cx="19" cy="17" rx="2" ry="1.2" fill="#ff8fa8" opacity="0.8" />
            </g>
        </svg>
    );
}
