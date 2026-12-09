// In dòng để dán vào GIFT_CODES (src/themes/03-nong-trai/data.ts).
// Dùng: npm run giftcode -- MAQUA coins=200 hearts=3 fertilizer=5 strawberry=10
// seed:<cây>=n là hạt giống vào túi (gieo miễn phí). Khoá khác coins / hearts / fertilizer là nông sản vào Kho (ItemId: radish, egg, koi...).
// Chuẩn hoá + SALT phải khớp src/themes/03-nong-trai/giftCode.ts.
import { createHash } from 'node:crypto';

const SALT = 'kabigon-gift:';
const normalize = (raw) => raw.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'D').toUpperCase().replace(/[^A-Z0-9]/g, '');

const [raw, ...rest] = process.argv.slice(2);
const code = normalize(raw ?? '');
if (!code) {
    console.error('Dùng: npm run giftcode -- MAQUA coins=200 hearts=3 fertilizer=5');
    process.exit(1);
}
const gift = {}, items = {}, seeds = {};
for (const kv of rest) {
    const [k, v] = kv.split('=');
    if (!/^(seed:)?[a-z]+$/.test(k ?? '') || !(Number(v) >= 1)) {
        console.error(`Phần thưởng không hợp lệ: ${kv} (dạng ten=số hoặc seed:cay=số, số ≥ 1)`);
        process.exit(1);
    }
    const n = Math.floor(Number(v));
    if (k.startsWith('seed:')) seeds[k.slice(5)] = n;
    else (['coins', 'hearts', 'fertilizer'].includes(k) ? gift : items)[k] = n;
}
if (Object.keys(seeds).length) gift.seeds = seeds;
if (Object.keys(items).length) gift.items = items;
if (!Object.keys(gift).length) {
    console.error('Cần ít nhất một phần thưởng, vd coins=200');
    process.exit(1);
}
const hash = createHash('sha256').update(SALT + code).digest('hex');
const pairs = (o) => Object.entries(o).map(([k, v]) => `${k}: ${typeof v === 'object' ? `{ ${pairs(v)} }` : v}`).join(', ');
const body = pairs(gift);
console.error(`Mã đã chuẩn hoá: ${code} (đừng commit mã gốc)`);
console.log(`    '${hash}': { ${body} },`);
