// Nhà cửa, cây cối, đồ trang trí của nông trại (vẽ SVG → texture cho Pixi).
// Góc nhìn 3/4: mặt trước nhìn thẳng, mặt bên lùi về phía sau-phải theo hướng lưới isometric (dốc 1:2).
import { C, INK, OL, R, heartD } from './common';
import { Face } from './crops';

const shadow = (cx: number, cy: number, rx: number, ry: number, o = 0.14) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#2c3a1a" opacity={o} />;
const ln = (d: string, color: string, w = 2, o = 1) => <path d={d} stroke={color} strokeWidth={w} fill="none" opacity={o} {...R} />;

// ---------------- Nhà của bé (viewBox 0 0 240 230, chân nhà ở (120, 214)) ----------------
export function HouseArt() {
    return (
        <g>
            {shadow(124, 214, 104, 11)}
            <defs>
                <clipPath id="roofF"><path d="M18 122L102 30L186 122Z" /></clipPath>
            </defs>
            <OL w={2.8}>
                <path d="M170 112L214 90L214 190L170 212Z" fill="#f0d6b6" />
                <rect x="32" y="110" width="140" height="102" rx="6" fill="#fff3e2" />
                <rect x="182" y="26" width="18" height="40" rx="3" fill="#d98c6e" />
            </OL>
            {/* gạch ống khói */}
            {ln('M184 36h14M184 46h14M184 56h14', '#c06f55', 1.6)}
            {/* mái */}
            <OL w={2.8}>
                <path d="M102 30L146 8L228 98L184 120Z" fill="#d9625f" />
                <path d="M14 124Q10 118 16 112L98 28Q102 24 106 28L188 112Q194 118 190 124Z" fill="#ef7f7a" />
            </OL>
            {/* ngói vảy cá trên mái trước */}
            <g clipPath="url(#roofF)">
                {[52, 70, 88, 106].map((y, r) => (
                    <path key={y} d={Array.from({ length: 12 }, (_, i) => `M${(r % 2) * 9 + i * 18 - 6} ${y}q9 10 18 0`).join('')} stroke="#ffaaa4" strokeWidth="2.4" fill="none" {...R} />
                ))}
            </g>
            {ln('M146 8L228 98', '#ef8f8a', 2.4, 0.8)}
            {ln('M118 26L200 112', '#c95552', 2, 0.5)}
            {/* cửa sổ tròn trên gác */}
            <OL w={2.2}><circle cx="102" cy="84" r="14" fill="#fff8ec" /></OL>
            <circle cx="102" cy="84" r="10" fill="#bfe6ff" />
            {ln('M102 74v20M92 84h20', '#fff8ec', 2.2)}
            {/* xà gỗ */}
            {ln('M34 122h136', '#ead2b0', 3)}
            {ln('M178 120l30 -15', '#e2c49f', 2.4)}
            {/* cửa chính */}
            <OL w={2.4}><path d="M66 212V166Q66 146 86 146Q106 146 106 166V212Z" fill="#d9825f" /></OL>
            {ln('M76 154V210M86 147V210M96 154V210', '#c46d4c', 1.6)}
            <path d={heartD(86, 166, 0.55)} fill="#ffd6dc" stroke={INK} strokeWidth="1.2" />
            <circle cx="99" cy="186" r="2.6" fill={C.gold} stroke={INK} strokeWidth="1.2" />
            {/* cửa sổ trái tim */}
            <OL w={2.4}><path d={heartD(140, 152, 1.7)} fill="#fff8ec" /></OL>
            <path d={heartD(140, 152, 1.25)} fill="#bfe6ff" />
            {ln('M140 142v24M124 152h32', '#fff8ec', 2)}
            <ellipse cx="133" cy="147" rx="3" ry="2" fill="#fff" opacity="0.8" />
            {/* bồn hoa dưới cửa sổ */}
            <OL w={2}><rect x="120" y="172" width="42" height="10" rx="3" fill="#b8794a" /></OL>
            {[[124, '#ff8fa8'], [132, '#ffe36e'], [140, '#ff8fa8'], [148, '#fff'], [156, '#ffe36e']].map(([x, c], i) => (
                <g key={i}><circle cx={x as number} cy={167} r="3.4" fill={c as string} stroke={INK} strokeWidth="1" /><circle cx={x as number} cy={167} r="1.1" fill="#f2a93b" /></g>
            ))}
            {/* bậc thềm */}
            <OL w={2}><rect x="58" y="210" width="56" height="8" rx="3" fill="#d8d0c4" /></OL>
            {/* đèn cửa */}
            <OL w={1.6}><rect x="54" y="152" width="8" height="12" rx="2" fill="#ffe7a3" /></OL>
            {ln('M58 146v6', INK, 1.6)}
            {/* bụi cây cạnh nhà */}
            <OL w={2.2}>
                <circle cx="30" cy="204" r="12" fill="#7fd05a" /><circle cx="44" cy="208" r="9" fill={C.leaf} />
                <circle cx="190" cy="200" r="11" fill={C.leaf} /><circle cx="203" cy="194" r="9" fill="#7fd05a" />
            </OL>
            <circle cx="27" cy="199" r="2.4" fill="#ff8fa8" /><circle cx="194" cy="196" r="2.2" fill="#fff" />
        </g>
    );
}
export const HOUSE_WINDOWS: [number, number, number][] = [[140, 152, 22], [102, 84, 13], [58, 158, 9]]; // vị trí phát sáng ban đêm (x, y, bán kính)

// ---------------- Nhà kho (viewBox 0 0 236 214, chân (112, 204)) ----------------
export function BarnArt() {
    return (
        <g>
            {shadow(118, 204, 108, 10)}
            <OL w={2.8}>
                <path d="M200 98L230 83L230 186L200 201Z" fill="#cf8a4c" />
                <path d="M24 201V98L52 58L112 34L172 58L200 98V201Z" fill="#eaa462" />
                <path d="M112 34L142 19L202 43L230 83L200 98L172 58Z" fill="#5fae9b" />
            </OL>
            {/* ván gỗ */}
            {[44, 64, 84, 140, 160, 180].map((x) => <path key={x} d={`M${x} ${x < 112 ? 84 - (x - 44) * 0.2 : 70}V200`} stroke="#d68e4e" strokeWidth="2" opacity="0.8" />)}
            {/* mái viền xanh bạc hà */}
            <path d="M18 104L50 56L112 30L174 56L206 104" stroke={INK} strokeWidth="15" fill="none" {...R} />
            <path d="M18 104L50 56L112 30L174 56L206 104" stroke="#7cc6b4" strokeWidth="10" fill="none" {...R} />
            {ln('M24 100L52 60L112 36', '#a6e0d1', 2.4)}
            {/* cửa sổ gác có rơm */}
            <OL w={2.2}><rect x="94" y="62" width="36" height="30" rx="4" fill="#5b3a29" /></OL>
            {ln('M98 90l4 -10M106 92l2 -12M114 91l-1 -9M122 92l-2 -11M128 90l-3 -8', '#ffd96b', 2.4)}
            {/* cửa lớn có thanh chéo */}
            <OL w={2.4}><rect x="62" y="118" width="100" height="83" rx="3" fill="#c87a3f" /></OL>
            <path d="M62 118L112 201M112 118L62 201M112 118L162 201M162 118L112 201" stroke="#fff6ea" strokeWidth="5" />
            <path d="M62 118h100v83H62zM112 118v83" stroke="#fff6ea" strokeWidth="5" fill="none" strokeLinejoin="round" />
            <rect x="62" y="118" width="100" height="83" rx="3" fill="none" stroke={INK} strokeWidth="2.4" />
            {/* bảng tên trống (chữ vẽ bằng Pixi) */}
            <OL w={2}><rect x="86" y="100" width="52" height="14" rx="4" fill="#fff6ea" /></OL>
            {/* bó rơm tròn */}
            <OL w={2.2}><ellipse cx="18" cy="194" rx="16" ry="12" fill="#f5d36b" /></OL>
            {ln('M8 188q10 -4 20 0M6 196q12 -4 24 0', '#d9ae3f', 1.8)}
            <ellipse cx="13" cy="189" rx="4" ry="3" fill="#ffe9a3" />
        </g>
    );
}

// ---------------- Chuồng gà (viewBox 0 0 130 120, chân (66, 112)) ----------------
export function CoopArt() {
    return (
        <g>
            {shadow(66, 112, 54, 7)}
            <OL w={2.4}>
                <rect x="30" y="86" width="6" height="24" rx="2" fill={C.woodD} />
                <rect x="94" y="86" width="6" height="24" rx="2" fill={C.woodD} />
                <rect x="22" y="48" width="86" height="44" rx="5" fill="#f2c48c" />
                <path d="M12 52Q10 48 14 45L62 16Q65 14 68 16L116 45Q120 48 118 52Z" fill="#ff8a7a" />
                <path d="M54 110L64 90L74 90L86 112Z" fill={C.woodL} />
            </OL>
            {ln('M60 98h18M57 104h22', C.woodD, 1.6)}
            {ln('M22 62h86M22 76h86', '#dfa96c', 1.8)}
            <OL w={2}><path d="M54 92V76Q54 66 65 66Q76 66 76 76V92Z" fill="#6b4630" /></OL>
            <path d={heartD(65, 32, 0.5)} fill="#fff" stroke={INK} strokeWidth="1" />
            <OL w={1.4}><ellipse cx="92" cy="66" rx="5" ry="6.4" fill="#fff6e6" /></OL>
        </g>
    );
}

// ---------------- Bảng đơn hàng (viewBox 0 0 130 140, chân (65, 134)) ----------------
export function BoardArt() {
    return (
        <g>
            {shadow(65, 134, 46, 6)}
            <OL w={2.4}>
                <rect x="20" y="40" width="9" height="96" rx="3" fill={C.woodD} />
                <rect x="101" y="40" width="9" height="96" rx="3" fill={C.woodD} />
                <rect x="10" y="36" width="110" height="70" rx="8" fill={C.wood} />
                <path d="M4 40Q2 34 8 31L60 10Q65 8 70 10L122 31Q128 34 126 40Z" fill="#7cc6b4" />
            </OL>
            {ln('M14 58h102M14 82h102', C.woodD, 1.6, 0.6)}
            {[[22, 46, -6], [52, 44, 4], [84, 47, -3]].map(([x, y, rot], i) => (
                <g key={i} transform={`rotate(${rot} ${x + 13} ${y + 18})`}>
                    <OL w={1.6}><rect x={x} y={y} width="26" height="34" rx="2" fill="#fffaf0" /></OL>
                    {ln(`M${x + 5} ${y + 12}h16M${x + 5} ${y + 18}h12M${x + 5} ${y + 24}h14`, '#c9b49a', 1.4)}
                    <circle cx={x + 13} cy={y + 4} r="2.6" fill={['#ff6b8b', '#ffd23f', '#7cc6b4'][i]} stroke={INK} strokeWidth="1" />
                </g>
            ))}
        </g>
    );
}

// ---------------- Sạp hàng (viewBox 0 0 180 160, chân (90, 152)) ----------------
export function ShopArt() {
    return (
        <g>
            {shadow(90, 152, 76, 8)}
            <OL w={2.4}>
                <rect x="22" y="44" width="7" height="108" rx="3" fill={C.woodD} />
                <rect x="151" y="44" width="7" height="108" rx="3" fill={C.woodD} />
                <rect x="14" y="98" width="152" height="52" rx="6" fill={C.wood} />
            </OL>
            {ln('M18 112h144M18 126h144', C.woodD, 1.6, 0.6)}
            {/* mái sọc xanh lá - kem, mép lượn sóng */}
            <OL w={2.6}><path d="M6 46L30 14H150L174 46Z" fill="#fff8ea" /></OL>
            {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${30 + i * 20} 14L${33 + i * 28 - 4} 46H${33 + i * 28 + 10}L${40 + i * 20} 14Z`} fill="#8fd16a" opacity="0.95" />)}
            <path d="M6 46Q20 60 34 46Q48 60 62 46Q76 60 90 46Q104 60 118 46Q132 60 146 46Q160 60 174 46" fill="#fff8ea" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            {/* sọt nông sản */}
            {[[24, '#ff4d4d'], [62, '#ff9437'], [100, '#ffd23f']].map(([x, c], i) => (
                <g key={i}>
                    <OL w={1.8}>
                        {[0, 1, 2].map((k) => <circle key={k} cx={(x as number) + 9 + k * 9} cy={92 - (k === 1 ? 4 : 0)} r="7" fill={c as string} />)}
                        <rect x={x as number} y="92" width="44" height="18" rx="3" fill="#d9a46b" />
                    </OL>
                    {ln(`M${(x as number) + 4} 100h36`, '#b98552', 1.6)}
                </g>
            ))}
            <OL w={1.8}><circle cx="155" cy="86" r="11" fill="#ff9a2e" /></OL>
            <path d="M155 74v-4" stroke={C.woodD} strokeWidth="2.4" {...R} />
            {/* bảng phấn */}
            <OL w={1.8}><rect x="60" y="118" width="60" height="26" rx="4" fill="#4d6b58" /></OL>
        </g>
    );
}

// ---------------- Hộp thư (viewBox 0 0 70 100, chân (35, 96)) ----------------
export function MailboxArt({ flag }: { flag: boolean }) {
    return (
        <g>
            {shadow(35, 96, 18, 4)}
            <OL w={2.2}>
                <rect x="31" y="44" width="8" height="52" rx="2" fill={C.woodD} />
                <path d="M12 46V30Q12 16 30 16H40Q58 16 58 30V46Z" fill="#8ec5ff" />
            </OL>
            <path d="M14 30Q14 18 30 18" stroke="#c3e1ff" strokeWidth="2.4" fill="none" {...R} />
            <path d={heartD(35, 32, 0.55)} fill="#ff8fa8" stroke={INK} strokeWidth="1" />
            {flag
                ? <OL w={1.8}><rect x="56" y="10" width="4" height="26" rx="2" fill="#c0c7d0" /><path d="M60 10h12v9H60z" fill="#ff6b6b" /></OL>
                : <OL w={1.8}><rect x="56" y="30" width="4" height="16" rx="2" fill="#c0c7d0" /><path d="M60 40h12v6H60z" fill="#ff6b6b" /></OL>}
        </g>
    );
}

// ---------------- Cây Thương Thương (viewBox 0 0 300 320, gốc (150, 306)) ----------------
// bloom: đủ 6 trái tim → tán hồng như hoa anh đào
export function LoveTreeArt({ bloom }: { bloom: boolean }) {
    const g = bloom ? ['#ffb3c8', '#f78fb0', '#ffd6e2'] : ['#7ccf5c', '#5fb447', '#a6e57f'];
    return (
        <g>
            {shadow(150, 306, 96, 12)}
            {/* thân & rễ */}
            <OL w={2.8}>
                <path d="M128 306Q136 262 132 226Q128 196 116 176L132 170Q146 192 150 214Q156 190 172 172L186 180Q170 200 168 228Q166 266 176 306Q150 314 128 306Z" fill="#b97a48" />
                <path d="M104 306Q118 296 132 298L128 308ZM196 306Q182 296 168 298L172 308Z" fill="#a8693a" />
                <path d="M184 150Q214 152 236 166L232 174Q212 162 186 160Z" fill="#b97a48" />
            </OL>
            {ln('M146 296Q150 260 148 230M160 290Q162 262 160 236', '#9a6234', 2)}
            {/* tán hình trái tim */}
            <OL w={3}>
                <circle cx="104" cy="108" r="64" fill={g[0]} />
                <circle cx="196" cy="108" r="64" fill={g[0]} />
                <path d="M46 132Q60 186 150 238Q240 186 254 132Z" fill={g[0]} />
                <circle cx="150" cy="150" r="56" fill={g[0]} />
            </OL>
            <path d="M58 150Q80 190 150 230Q220 190 242 150Q214 196 150 222Q86 196 58 150Z" fill={g[1]} opacity="0.75" />
            <ellipse cx="84" cy="76" rx="22" ry="14" fill={g[2]} opacity="0.85" transform="rotate(-30 84 76)" />
            <ellipse cx="176" cy="70" rx="16" ry="10" fill={g[2]} opacity="0.75" transform="rotate(-20 176 70)" />
            {[[70, 120], [120, 90], [212, 112], [180, 168], [110, 170], [232, 140], [150, 120]].map(([x, y], i) => (
                <path key={i} d={`M${x - 6} ${y}q6 -6 12 0`} stroke={g[1]} strokeWidth="2.4" fill="none" {...R} />
            ))}
        </g>
    );
}
// Vị trí cụm hoa (mỗi trái tim đã hái thêm một cụm) & trái tim chín trên cây (toạ độ trong viewBox)
export const TREE_BLOSSOMS: [number, number][] = [[82, 96], [208, 92], [128, 70], [176, 150], [106, 160], [232, 130]];
export const TREE_FRUIT: [number, number] = [150, 196];

export function BlossomArt() {
    return (
        <g>
            {[[-6, 2], [6, 0], [0, -6]].map(([x, y], k) => (
                <g key={k}>
                    {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 3.4} cy={y + Math.sin((a * Math.PI) / 180) * 3.4} r="3" fill={k === 1 ? '#fff' : '#ffc2d4'} stroke={INK} strokeWidth="0.9" />)}
                    <circle cx={x} cy={y} r="1.8" fill="#ffd23f" />
                </g>
            ))}
        </g>
    );
}

// Trái tim chín trên cây (viewBox -20 -26 40 46)
export function HeartFruitArt() {
    return (
        <g>
            <path d="M0 -24Q2 -18 0 -12" stroke={INK} strokeWidth="3.4" fill="none" {...R} />
            <path d="M0 -24Q2 -18 0 -12" stroke="#7a4a2a" strokeWidth="1.6" fill="none" {...R} />
            <OL w={1.4}><path d="M1 -20q8 -6 12 0q-7 4 -12 0z" fill={C.leaf} /></OL>
            <OL w={2.2}><path d={heartD(0, 0, 1.55)} fill="#ff5f86" /></OL>
            <path d="M-10 -4a6 6 0 0 1 6 -6" stroke="#fff" strokeWidth="2.6" fill="none" opacity="0.8" {...R} />
            <Face x={0} y={1} s={0.95} />
        </g>
    );
}

// ---------------- Cối xay gió (viewBox 0 0 150 230, chân (75, 222)) ----------------
export function WindmillArt() {
    return (
        <g>
            {shadow(75, 222, 52, 7)}
            <OL w={2.6}>
                <path d="M40 220L52 70H98L110 220Z" fill="#fff3e2" />
                <path d="M40 74Q40 60 52 54L75 40L98 54Q110 60 110 74Z" fill="#ef7f7a" />
            </OL>
            {ln('M48 120h54M45 170h60', '#e8d2b4', 2.4)}
            {ln('M52 70L46 150M98 70L104 150', '#e8d2b4', 2)}
            <OL w={2}><path d="M62 220V194Q62 182 75 182Q88 182 88 194V220Z" fill="#c97b52" /></OL>
            <OL w={2}><circle cx="75" cy="130" r="9" fill="#bfe6ff" /></OL>
        </g>
    );
}
// Cánh quạt (viewBox -70 -70 140 140, quay quanh tâm)
export function WindmillBladesArt() {
    return (
        <g>
            {[0, 90, 180, 270].map((a) => (
                <g key={a} transform={`rotate(${a})`}>
                    <OL w={2}><rect x="-3" y="-66" width="6" height="62" rx="2" fill={C.woodD} /><rect x="3" y="-62" width="20" height="48" rx="3" fill="#fff8ec" /></OL>
                    {ln('M3 -50h20M3 -38h20M3 -26h20M13 -62v48', '#e6c9a4', 1.6)}
                </g>
            ))}
            <OL w={2}><circle cx="0" cy="0" r="8" fill="#ef7f7a" /></OL>
            <circle cx="0" cy="0" r="3" fill="#fff3e2" />
        </g>
    );
}

// ---------------- Ao sen (viewBox 0 0 260 140) ----------------
export function PondArt() {
    return (
        <g>
            <OL w={2.6}><ellipse cx="130" cy="72" rx="124" ry="60" fill="#c9e7a6" /></OL>
            <ellipse cx="130" cy="74" rx="110" ry="50" fill="#5fb7e8" />
            <ellipse cx="128" cy="70" rx="100" ry="42" fill="#7fcaf2" />
            {ln('M70 66q14 -6 28 0M150 90q14 -6 28 0M170 56q10 -4 20 0', '#c8ecff', 2.4)}
            {[[64, 86, 12], [196, 72, 14], [110, 96, 10]].map(([x, y, r], i) => (
                <g key={i}>
                    <OL w={1.6}><path d={`M${x} ${y}m${-r} 0a${r} ${r * 0.6} 0 1 0 ${r * 2} 0a${r} ${r * 0.6} 0 1 0 ${-r * 2} 0z`} fill="#6cc04a" /></OL>
                    <path d={`M${x} ${y}l${r * 0.8} ${-r * 0.3}`} stroke="#4f9e35" strokeWidth="1.6" {...R} />
                </g>
            ))}
            {[[64, 80], [196, 66]].map(([x, y], i) => (
                <g key={i}>
                    {[-50, -20, 10, 40].map((a) => <ellipse key={a} cx={x} cy={y - 5} rx="3.4" ry="7" fill="#ffb3c8" stroke={INK} strokeWidth="1" transform={`rotate(${a} ${x} ${y})`} />)}
                    <circle cx={x} cy={y - 2} r="2.4" fill="#ffd23f" />
                </g>
            ))}
            {[[22, 60], [236, 66], [232, 50]].map(([x, y], i) => (
                <g key={i}>{ln(`M${x} ${y + 20}q-2 -14 0 -28`, '#5aa83c', 2.4)}<OL w={1.2}><ellipse cx={x} cy={y - 8} rx="2.6" ry="7" fill="#9b6a3c" /></OL></g>
            ))}
        </g>
    );
}

// Vịt con bơi (viewBox -16 -14 32 24)
export function DuckArt() {
    return (
        <g>
            <OL w={1.6}>
                <ellipse cx="0" cy="2" rx="11" ry="7" fill="#fffdf6" />
                <circle cx="7" cy="-6" r="6" fill="#fffdf6" />
                <path d="M12 -6l6 1.5-6 2z" fill="#ffab45" />
                <path d="M-11 0l-4 -5 2 6z" fill="#fffdf6" />
            </OL>
            <circle cx="8.6" cy="-7.4" r="1.1" fill={INK} />
            <ellipse cx="6.5" cy="-4.4" rx="1.6" ry="1" fill="#ff8fa8" opacity="0.7" />
            {ln('M-5 1q4 3 8 0', '#e3dccb', 1.4)}
        </g>
    );
}

// ---------------- Bù nhìn nón lá (viewBox 0 0 90 130, chân (45, 124)) ----------------
export function ScarecrowArt() {
    return (
        <g>
            {shadow(45, 124, 22, 4)}
            <OL w={2.2}>
                <rect x="42" y="50" width="6" height="74" rx="2" fill={C.woodD} />
                <rect x="10" y="58" width="70" height="6" rx="3" fill={C.woodD} />
                <path d="M26 56H64L68 96H22Z" fill="#ff8a7a" />
                <circle cx="45" cy="42" r="15" fill="#f3d9a8" />
            </OL>
            {ln('M26 70h42M24 82h44M35 56v40M55 56v40', '#ffc2b8', 2)}
            {ln('M6 58l-4 4M6 62l-5 1M84 58l4 4M84 62l5 1', '#e6b44a', 2)}
            <path d="M38 42h0.1M52 42h0.1" stroke={INK} strokeWidth="3.2" {...R} />
            {ln('M39 49q6 4 12 0', INK, 1.6)}
            {ln('M36 50l1 2M54 50l-1 2', INK, 1.2)}
            <ellipse cx="34" cy="46" rx="3" ry="1.8" fill="#ff8fa8" opacity="0.7" />
            <ellipse cx="56" cy="46" rx="3" ry="1.8" fill="#ff8fa8" opacity="0.7" />
            {/* nón lá */}
            <OL w={2.2}><path d="M14 34L45 4L76 34Q45 42 14 34Z" fill="#f6dc95" /></OL>
            {ln('M24 31L45 10M34 33L45 10M56 33L45 10M66 31L45 10', '#d9b65e', 1.4)}
        </g>
    );
}

// ---------------- Đèn lồng giấy (viewBox -14 -20 28 38). Trong Pixi vẽ màu trắng rồi tô màu (tint) ----------------
export function LanternArt({ color = '#fff' }: { color?: string }) {
    return (
        <g>
            <path d="M0 -20v4" stroke={INK} strokeWidth="1.6" {...R} />
            <OL w={1.6}>
                <rect x="-6" y="-17" width="12" height="4" rx="1.5" fill="#f2c44f" />
                <ellipse cx="0" cy="-2" rx="11" ry="12" fill={color} />
                <rect x="-6" y="9" width="12" height="4" rx="1.5" fill="#f2c44f" />
            </OL>
            {ln('M-5 -12q-3 10 0 20M5 -12q3 10 0 20M0 -13v22', '#000', 1, 0.12)}
            <path d="M0 13v5M-2 18h4" stroke="#f2c44f" strokeWidth="1.6" {...R} />
        </g>
    );
}

// ---------------- Ghế đôi (viewBox 0 0 120 84, chân (60, 80)) ----------------
export function BenchArt() {
    return (
        <g>
            {shadow(60, 80, 48, 5)}
            <OL w={2.2}>
                <rect x="18" y="52" width="7" height="26" rx="2" fill={C.woodD} />
                <rect x="95" y="52" width="7" height="26" rx="2" fill={C.woodD} />
                <rect x="10" y="10" width="100" height="36" rx="8" fill={C.wood} />
                <rect x="6" y="46" width="108" height="10" rx="4" fill={C.woodL} />
            </OL>
            <path d={heartD(60, 26, 1.05)} fill="#7a4a2a" />
            <path d={heartD(60, 26, 0.75)} fill="#ff8fa8" />
            {ln('M14 20h30M76 20h30', C.woodD, 1.6, 0.6)}
        </g>
    );
}

// ---------------- Nhà Bé Corgi (viewBox 0 0 120 110, chân (60, 104)) ----------------
export function DoghouseArt() {
    return (
        <g>
            {shadow(60, 104, 46, 6)}
            <OL w={2.4}>
                <rect x="20" y="46" width="80" height="58" rx="5" fill="#f2c48c" />
                <path d="M10 52Q8 48 12 45L56 14Q60 11 64 14L108 45Q112 48 110 52Z" fill="#ef7f7a" />
            </OL>
            {ln('M20 66h80M20 86h80', '#dfa96c', 1.8)}
            <OL w={2.2}><path d="M44 104V82Q44 68 60 68Q76 68 76 82V104Z" fill="#6b4630" /></OL>
            <OL w={1.6}><path d="M44 52a5 5 0 1 1 6 -6h20a5 5 0 1 1 6 6 5 5 0 1 1 -6 6H50a5 5 0 1 1 -6 -6z" fill="#fff8ec" /></OL>
        </g>
    );
}

// ---------------- Kabigon ngủ trưa (viewBox 0 0 210 160, chân (105, 150)) ----------------
export function KabigonArt() {
    const body = '#4e6880', belly = '#fcf0dc';
    return (
        <g>
            {shadow(105, 150, 92, 9)}
            <OL w={3}>
                <path d="M54 52L44 22L72 40Z" fill={body} />
                <path d="M156 52L166 22L138 40Z" fill={body} />
                <ellipse cx="105" cy="96" rx="88" ry="58" fill={body} />
                <ellipse cx="34" cy="144" rx="20" ry="13" fill={body} />
                <ellipse cx="176" cy="144" rx="20" ry="13" fill={body} />
            </OL>
            <ellipse cx="105" cy="108" rx="62" ry="40" fill={belly} />
            <path d="M58 70Q105 50 152 70Q140 92 105 94Q70 92 58 70Z" fill={belly} />
            {/* mặt ngủ */}
            {ln('M80 74q6 4 12 0M118 74q6 4 12 0', INK, 2.6)}
            {ln('M98 86q7 4 14 0', INK, 2.2)}
            <ellipse cx="72" cy="84" rx="7" ry="4" fill="#ff8fa8" opacity="0.6" />
            <ellipse cx="138" cy="84" rx="7" ry="4" fill="#ff8fa8" opacity="0.6" />
            {/* tay ôm bụng */}
            <OL w={2.4}>
                <ellipse cx="38" cy="102" rx="16" ry="24" fill={body} transform="rotate(25 38 102)" />
                <ellipse cx="172" cy="102" rx="16" ry="24" fill={body} transform="rotate(-25 172 102)" />
            </OL>
            {/* đệm thịt hồng ở chân */}
            <ellipse cx="34" cy="146" rx="9" ry="6" fill="#ffc7d2" />
            <ellipse cx="176" cy="146" rx="9" ry="6" fill="#ffc7d2" />
            <ellipse cx="80" cy="44" rx="10" ry="5" fill="#6d88a1" opacity="0.6" transform="rotate(-15 80 44)" />
        </g>
    );
}

// ---------------- Cổng hoa trái tim (viewBox 0 0 200 200, chân (100, 194)) ----------------
export function ArchArt() {
    const flowers: [number, number, string][] = [[30, 120, '#ff8fa8'], [42, 70, '#fff'], [70, 36, '#ffd23f'], [100, 52, '#ff8fa8'], [130, 36, '#fff'], [158, 70, '#ff8fa8'], [170, 120, '#ffd23f'], [36, 96, '#ffd23f'], [164, 96, '#fff'], [86, 40, '#ff8fa8'], [114, 40, '#ffd23f']];
    return (
        <g>
            {shadow(100, 194, 86, 6)}
            <OL w={2.4}>
                <rect x="20" y="96" width="12" height="98" rx="4" fill="#fff6ea" />
                <rect x="168" y="96" width="12" height="98" rx="4" fill="#fff6ea" />
            </OL>
            <path d="M100 66C86 30 30 22 26 74C24 100 26 110 26 120M100 66C114 30 170 22 174 74C176 100 174 110 174 120" stroke={INK} strokeWidth="17" fill="none" {...R} />
            <path d="M100 66C86 30 30 22 26 74C24 100 26 110 26 120M100 66C114 30 170 22 174 74C176 100 174 110 174 120" stroke="#fff6ea" strokeWidth="11" fill="none" {...R} />
            {flowers.map(([x, y, c], i) => (
                <g key={i}>
                    <OL w={1.2}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 4.4} cy={y + Math.sin((a * Math.PI) / 180) * 4.4} r="3.8" fill={c} />)}</OL>
                    <circle cx={x} cy={y} r="2.4" fill="#ffb03a" />
                </g>
            ))}
            {[[50, 54], [150, 54], [28, 142], [172, 142], [100, 74]].map(([x, y], i) => (
                <OL key={i} w={1.2}><ellipse cx={x} cy={y} rx="6" ry="3.4" fill={C.leaf} transform={`rotate(${i * 40} ${x} ${y})`} /></OL>
            ))}
        </g>
    );
}

// ---------------- Bảng tên nông trại (viewBox 0 0 180 100, chân (90, 96)) ----------------
export function SignArt() {
    return (
        <g>
            {shadow(90, 96, 60, 5)}
            <OL w={2.4}>
                <rect x="34" y="40" width="8" height="56" rx="3" fill={C.woodD} />
                <rect x="138" y="40" width="8" height="56" rx="3" fill={C.woodD} />
                <rect x="6" y="10" width="168" height="50" rx="12" fill={C.wood} />
            </OL>
            <rect x="14" y="17" width="152" height="36" rx="8" fill="#ffe9c8" />
            {[[16, 92, '#ff8fa8'], [28, 94, '#ffd23f'], [150, 94, '#fff'], [164, 92, '#ff8fa8']].map(([x, y, c], i) => (
                <g key={i}>{[0, 90, 180, 270].map((a) => <circle key={a} cx={(x as number) + Math.cos((a * Math.PI) / 180) * 3} cy={(y as number) - 4 + Math.sin((a * Math.PI) / 180) * 3} r="2.6" fill={c as string} stroke={INK} strokeWidth="0.8" />)}</g>
            ))}
        </g>
    );
}

// ---------------- Xích đu (viewBox -26 0 52 112, treo ở (0, 0)) ----------------
export function SwingArt() {
    return (
        <g>
            {ln('M-16 0V92M16 0V92', '#7a4a2a', 2.4)}
            <OL w={2}><rect x="-24" y="90" width="48" height="10" rx="4" fill={C.wood} /></OL>
            <path d={heartD(0, 95, 0.35)} fill="#ff8fa8" />
        </g>
    );
}

// ---------------- Bướm (viewBox -14 -12 28 24) ----------------
export function ButterflyArt({ gold }: { gold?: boolean }) {
    const a = gold ? '#ffd23f' : '#ffb3c8', b = gold ? '#ffe98a' : '#ffd6e2';
    return (
        <g>
            <OL w={1.4}>
                <ellipse cx="-6" cy="-4" rx="7" ry="6" fill={a} transform="rotate(-20 -6 -4)" />
                <ellipse cx="6" cy="-4" rx="7" ry="6" fill={a} transform="rotate(20 6 -4)" />
                <ellipse cx="-5" cy="5" rx="5" ry="4" fill={b} />
                <ellipse cx="5" cy="5" rx="5" ry="4" fill={b} />
                <rect x="-1.4" y="-7" width="2.8" height="14" rx="1.4" fill={INK} />
            </OL>
            <circle cx="-6" cy="-4" r="1.8" fill="#fff" opacity="0.8" />
            <circle cx="6" cy="-4" r="1.8" fill="#fff" opacity="0.8" />
            {ln('M-1 -7l-3 -4M1 -7l3 -4', INK, 1)}
        </g>
    );
}

// ---------------- Cây tròn & bụi cây trang trí rìa nông trại ----------------
// Cây tròn (viewBox 0 0 110 130, gốc (55, 124)); fruit: có quả đỏ
export function RoundTreeArt({ fruit, tone = 0 }: { fruit?: boolean; tone?: number }) {
    const g = [['#7ccf5c', '#5fb447', '#a6e57f'], ['#8fd36a', '#6cbf4f', '#b9eb8f'], ['#6cc04a', '#4f9e35', '#98dd70']][tone % 3];
    return (
        <g>
            {shadow(55, 124, 36, 6)}
            <OL w={2.6}>
                <path d="M46 124Q50 100 48 84H62Q60 100 64 124Z" fill="#b97a48" />
                <circle cx="55" cy="56" r="40" fill={g[0]} />
                <circle cx="30" cy="70" r="22" fill={g[0]} />
                <circle cx="80" cy="70" r="22" fill={g[0]} />
            </OL>
            <path d="M18 78Q55 108 92 78Q80 96 55 98Q30 96 18 78Z" fill={g[1]} opacity="0.7" />
            <ellipse cx="40" cy="36" rx="13" ry="8" fill={g[2]} opacity="0.85" transform="rotate(-30 40 36)" />
            {fruit && [[34, 56], [66, 44], [74, 72], [46, 80], [56, 60]].map(([x, y], i) => (
                <g key={i}><circle cx={x} cy={y} r="5.4" fill="#ff5f6d" stroke={INK} strokeWidth="1.6" /><circle cx={x - 1.6} cy={y - 1.6} r="1.5" fill="#fff" opacity="0.7" /></g>
            ))}
        </g>
    );
}

// Bụi cây (viewBox 0 0 80 56, chân (40, 52)); flowers: có hoa
export function BushArt({ flowers }: { flowers?: boolean }) {
    return (
        <g>
            {shadow(40, 52, 30, 4)}
            <OL w={2.2}>
                <circle cx="24" cy="36" r="15" fill="#7fd05a" />
                <circle cx="44" cy="28" r="18" fill={C.leaf} />
                <circle cx="58" cy="38" r="13" fill="#7fd05a" />
                <rect x="14" y="36" width="54" height="16" rx="8" fill={C.leaf} />
            </OL>
            <ellipse cx="38" cy="18" rx="7" ry="4" fill="#a3e27a" opacity="0.85" transform="rotate(-20 38 18)" />
            {flowers && [[22, 30, '#ff8fa8'], [40, 22, '#fff'], [56, 32, '#ffd23f'], [32, 42, '#fff'], [50, 44, '#ff8fa8']].map(([x, y, c], i) => (
                <g key={i}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={(x as number) + Math.cos((a * Math.PI) / 180) * 2.4} cy={(y as number) + Math.sin((a * Math.PI) / 180) * 2.4} r="2.1" fill={c as string} />)}<circle cx={x as number} cy={y as number} r="1.3" fill="#ffb03a" /></g>
            ))}
        </g>
    );
}

// ---------------- Hạt hiệu ứng ----------------
export function DropArt() {
    return <g><OL w={1.2}><path d="M0 -8Q6 0 4 3.5A4.2 4.2 0 0 1 -4 3.5Q-6 0 0 -8Z" fill="#7fcaf2" /></OL><ellipse cx="-1.4" cy="1" rx="1.2" ry="2" fill="#fff" opacity="0.8" /></g>;
}
// Vệt mưa: nghiêng theo hướng rơi (gió thổi nhẹ sang trái)
export function RainArt() {
    return <path d="M3 -12L-3 12" stroke="#d8ecfb" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />;
}
export function LeafArt() {
    return <g><OL w={1.2}><path d="M-7 4Q-6 -6 7 -4Q5 6 -7 4Z" fill={C.leaf} /></OL><path d="M-6 3L5 -3" stroke={C.leafL} strokeWidth="1" {...R} /></g>;
}
export function DustArt() {
    return <g><circle cx="0" cy="0" r="6" fill="#d9b48a" /><circle cx="-1.5" cy="-1.5" r="2.4" fill="#ecd2ae" /></g>;
}
export function PetalArt() {
    return <g><path d="M0 -6Q5 -2 0 6Q-5 -2 0 -6Z" fill="#ffc2d4" stroke="#f78fb0" strokeWidth="0.8" /></g>;
}

// =====================================================================
// Đồ trang trí theo mùa (seasons.ts)
// =====================================================================

// ---------------- Cây thông Noel (viewBox 0 0 120 170, chân (60, 164)) ----------------
export function XmasArt() {
    const balls: [number, number, string][] = [[44, 64, '#ff5c6c'], [74, 58, '#ffd23f'], [36, 98, '#7fb8ea'], [62, 92, '#ff8fa8'], [86, 104, '#ff5c6c'], [30, 132, '#ffd23f'], [56, 128, '#7fb8ea'], [84, 136, '#ff8fa8']];
    return (
        <g>
            {shadow(60, 164, 40, 6)}
            <OL w={2.4}>
                <path d="M46 150h28l-3 14H49z" fill="#e85d5d" />
                <rect x="54" y="136" width="12" height="16" fill={C.woodD} />
                <path d="M60 70L102 144Q60 154 18 144Z" fill="#3f9d4a" />
                <path d="M60 44L94 108Q60 118 26 108Z" fill="#4caf55" />
                <path d="M60 18L84 74Q60 82 36 74Z" fill="#5cbf62" />
            </OL>
            {ln('M28 112Q60 128 94 108M22 146Q60 160 100 142M38 78Q60 90 84 74', '#fff6ea', 2.4)}
            <path d="M24 140Q40 136 50 142M70 106Q82 100 90 106" stroke="#7fd08a" strokeWidth="2" fill="none" opacity="0.7" {...R} />
            {balls.map(([x, y, c], i) => <g key={i}><circle cx={x} cy={y} r="4.6" fill={c} stroke={INK} strokeWidth="1.6" /><circle cx={x - 1.4} cy={y - 1.4} r="1.3" fill="#fff" opacity="0.8" /></g>)}
            <OL w={2}><path d="M60 3l4.2 8.6 9.4 1.2-6.9 6.4 1.8 9.3L60 24l-8.5 4.5 1.8-9.3-6.9-6.4 9.4-1.2z" fill={C.gold} /></OL>
            <ellipse cx="57" cy="12" rx="2" ry="1.3" fill="#fff" opacity="0.8" />
            <path d="M50 150h20" stroke="#fff" strokeWidth="2" opacity="0.5" {...R} />
        </g>
    );
}

// ---------------- Chậu mai vàng (viewBox 0 0 120 150, chân (60, 144)) ----------------
export function MaiArt() {
    const flowers: [number, number][] = [[22, 46], [34, 30], [48, 50], [58, 22], [72, 40], [86, 26], [96, 50], [40, 70], [80, 66], [64, 58], [28, 62], [90, 78], [52, 36]];
    const envs: [number, number][] = [[30, 52], [78, 50], [60, 74]];
    return (
        <g>
            {shadow(60, 144, 34, 5)}
            {ln('M60 108Q58 80 44 60Q36 48 24 44M58 90Q72 70 86 30M48 70Q52 50 58 22M70 72Q84 70 96 52M44 60Q32 62 28 64', INK, 6)}
            {ln('M60 108Q58 80 44 60Q36 48 24 44M58 90Q72 70 86 30M48 70Q52 50 58 22M70 72Q84 70 96 52M44 60Q32 62 28 64', '#8a5a3a', 3)}
            {envs.map(([x, y], i) => <g key={i}>
                <path d={`M${x} ${y - 6}v6`} stroke={INK} strokeWidth="1" />
                <rect x={x - 5} y={y} width="10" height="14" rx="1.5" fill="#e8403f" stroke={INK} strokeWidth="1.6" />
                <rect x={x - 3} y={y + 4} width="6" height="5" rx="1" fill={C.gold} />
            </g>)}
            <OL w={1.2}>
                {flowers.map(([x, y], i) => <g key={i}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos(((a + i * 20) * Math.PI) / 180) * 3.2} cy={y + Math.sin(((a + i * 20) * Math.PI) / 180) * 3.2} r="2.8" fill={C.gold} />)}</g>)}
            </OL>
            {flowers.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.5" fill="#f2832b" />)}
            <OL w={2.4}>
                <path d="M34 108h52l-6 34H40z" fill="#2f6fd0" />
                <rect x="30" y="102" width="60" height="9" rx="3" fill="#3d80e0" />
            </OL>
            <path d="M42 120q18 8 36 0" stroke="#fff" strokeWidth="2.4" fill="none" {...R} />
            <path d={heartD(60, 128, 0.45)} fill="#fff" />
        </g>
    );
}

// ---------------- Chùm bóng bay trái tim (viewBox 0 0 100 190, chân (50, 184)) ----------------
export function BalloonsArt() {
    const b: [number, number, number, string][] = [[26, 50, 1.25, '#ff8fa8'], [72, 44, 1.3, '#ff5c6c'], [50, 26, 1.4, '#ff6b8b'], [38, 82, 1.1, '#fff0f4'], [66, 84, 1.15, '#ffb3c8']];
    return (
        <g>
            {shadow(50, 184, 16, 3)}
            {b.map(([x, y, s], i) => <path key={i} d={`M${x} ${y + 9 * s}Q${(x + 50) / 2 + (i % 2 ? 6 : -6)} ${(y + 172) / 2} 50 172`} stroke={INK} strokeWidth="1.2" fill="none" opacity="0.8" />)}
            <OL w={2}>{b.map(([x, y, s, c], i) => <path key={i} d={heartD(x, y, s * 1.6)} fill={c} />)}</OL>
            {b.map(([x, y, s], i) => <ellipse key={i} cx={x - 7 * s} cy={y - 5 * s} rx={2.6 * s} ry={1.6 * s} fill="#fff" opacity="0.75" transform={`rotate(-35 ${x - 7 * s} ${y - 5 * s})`} />)}
            <OL w={2}><path d="M42 172h16l-2 12H44z" fill="#c98b52" /></OL>
            <path d="M44 177h12" stroke="#ffd23f" strokeWidth="2" {...R} />
        </g>
    );
}

// ---------------- Xe đạp chở hoa (viewBox 0 0 160 110, chân (80, 104)) ----------------
export function BikeArt() {
    const wheel = (cx: number) => (
        <g>
            <circle cx={cx} cy="80" r="21" fill="none" stroke={INK} strokeWidth="6" />
            <circle cx={cx} cy="80" r="21" fill="none" stroke="#5c5f6e" strokeWidth="3" />
            {[0, 45, 90, 135].map((a) => <path key={a} d={`M${cx - Math.cos((a * Math.PI) / 180) * 19} ${80 - Math.sin((a * Math.PI) / 180) * 19}L${cx + Math.cos((a * Math.PI) / 180) * 19} ${80 + Math.sin((a * Math.PI) / 180) * 19}`} stroke="#c9c2b8" strokeWidth="1.2" />)}
            <circle cx={cx} cy="80" r="3.4" fill="#fff" stroke={INK} strokeWidth="1.6" />
        </g>
    );
    const flowers: [number, number, string][] = [[118, 34, '#ff5c8a'], [130, 30, C.gold], [142, 36, '#fff'], [124, 24, '#ff8fa8'], [138, 22, '#ff5c6c']];
    return (
        <g>
            {shadow(80, 104, 66, 5)}
            {wheel(36)}{wheel(126)}
            {ln('M36 80L64 80L94 50L56 50L36 80M64 80L52 42M94 50L126 80M94 50L102 32', INK, 6.5)}
            {ln('M36 80L64 80L94 50L56 50L36 80M64 80L52 42M94 50L126 80M94 50L102 32', '#7cc6b4', 3.6)}
            <OL w={2}><path d="M42 40q10-6 20 0l-2 4H44z" fill="#a8693a" /></OL>
            {ln('M96 30h14', INK, 5)}{ln('M96 30h14', '#5c5f6e', 2.4)}
            <OL w={2}>
                <path d="M110 36h40l-5 20h-30z" fill="#e2ad74" />
                {flowers.map(([x, y, c], i) => <g key={i}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 3} cy={y + Math.sin((a * Math.PI) / 180) * 3} r="2.8" fill={c} />)}</g>)}
            </OL>
            {flowers.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.4" fill="#f2a93b" />)}
            {ln('M114 42h32M116 48h28', '#c98b52', 1.4)}
            <circle cx="64" cy="80" r="4" fill="#c9c2b8" stroke={INK} strokeWidth="1.6" />
        </g>
    );
}

// ---------------- Võng đung đưa (viewBox 0 0 200 130, chân (100, 124)) ----------------
// Khung cố định; lưới võng vẽ riêng (HammockNetArt) để Pixi lắc nhẹ
export function HammockArt() {
    return (
        <g>
            {shadow(100, 124, 84, 6)}
            <OL w={2.4}>
                <path d="M14 124L30 20L40 20L30 124Z" fill={C.woodD} />
                <path d="M186 124L170 20L160 20L170 124Z" fill={C.woodD} />
                <path d="M8 124L46 124L42 116L12 116Z" fill={C.wood} />
                <path d="M154 116L188 116L192 124L158 124Z" fill={C.wood} />
                <rect x="28" y="14" width="16" height="10" rx="3" fill={C.woodL} />
                <rect x="156" y="14" width="16" height="10" rx="3" fill={C.woodL} />
            </OL>
        </g>
    );
}
// lưới võng (viewBox 0 0 200 130, treo ở (100, 22))
export function HammockNetArt() {
    return (
        <g>
            {ln('M36 22L60 60M164 22L140 60M36 22L54 64M164 22L146 64', INK, 1.4)}
            <OL w={2.2}><path d="M52 58Q100 104 148 58L150 66Q100 116 50 66Z" fill="#ffb3c8" /></OL>
            {ln('M60 68Q100 98 140 68M56 64Q100 104 144 64', '#fff', 2.6, 0.8)}
            <OL w={1.8}><ellipse cx="66" cy="66" rx="13" ry="7" fill="#fff8ec" transform="rotate(30 66 66)" /></OL>
            <path d={heartD(66, 65, 0.36)} fill="#ff8fa8" />
        </g>
    );
}

// ---------------- Kính ngắm sao (viewBox 0 0 120 150, chân (60, 144)) ----------------
export function TelescopeArt() {
    const star = (x: number, y: number, s: number) => <path d={`M${x} ${y - 5 * s}l${1.6 * s} ${3.4 * s} ${3.4 * s} ${1.6 * s}-${3.4 * s} ${1.6 * s}-${1.6 * s} ${3.4 * s}-${1.6 * s}-${3.4 * s}-${3.4 * s}-${1.6 * s} ${3.4 * s}-${1.6 * s}z`} fill={C.gold} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />;
    return (
        <g>
            {shadow(60, 144, 36, 5)}
            {ln('M60 86L34 142M60 86L86 142M60 86L60 144', INK, 6)}
            {ln('M60 86L34 142M60 86L86 142M60 86L60 144', C.woodD, 3)}
            <OL w={2.4}>
                <g transform="rotate(-32 60 78)">
                    <rect x="22" y="70" width="70" height="18" rx="6" fill="#5b6fd6" />
                    <rect x="86" y="66" width="16" height="26" rx="4" fill="#7f90ea" />
                    <rect x="12" y="73" width="12" height="12" rx="3" fill="#3f4fae" />
                </g>
                <circle cx="60" cy="84" r="6" fill={C.gold} />
            </OL>
            <path d="M40 66L86 37" stroke="#fff" strokeWidth="2.2" opacity="0.5" {...R} />
            {star(98, 14, 1)}{star(110, 34, 0.6)}{star(80, 8, 0.5)}
        </g>
    );
}

// Bông tuyết (hạt hiệu ứng mùa đông)
export function SnowArt() {
    return <g><circle cx="0" cy="0" r="4.5" fill="#fff" /><circle cx="-1.3" cy="-1.3" r="1.6" fill="#eaf6ff" /></g>;
}
