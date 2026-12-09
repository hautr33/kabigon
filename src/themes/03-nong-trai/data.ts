// Dữ liệu của game "Nông Trại Của Trăm": cây trồng, vật nuôi, đồ trang trí, cấp độ, ô đất.
// Muốn cân chỉnh độ khó (thời gian lớn, giá bán, giá mua...) thì chỉ cần sửa file này.

import { SHOP } from './dialogue';

export type CropId = 'radish' | 'carrot' | 'rice' | 'corn' | 'tomato' | 'strawberry' | 'sunflower' | 'pumpkin' | 'watermelon' | 'rose'
    | 'cabbage' | 'mum' | 'tulip' | 'blueberry' | 'pineapple' | 'lavender'; // 6 cây theo mùa (xem seasons.ts)
export type ProductId = 'egg' | 'milk' | 'wool';
export type FishId = 'perch' | 'carp' | 'koi';
export type ItemId = CropId | ProductId | FishId;
export type AnimalKind = 'chicken' | 'cow' | 'sheep';
export type DecorId = 'scarecrow' | 'fence' | 'lanterns' | 'swing' | 'doghouse' | 'windmill' | 'bench' | 'pond' | 'kabigon' | 'arch'
    | 'xmas' | 'mai' | 'balloons' | 'bike' | 'hammock' | 'telescope'; // đồ trang trí theo mùa
export type ToolId = 'pointer' | 'hand' | 'hoe' | 'seed' | 'water' | 'glove' | 'fertilizer';
export type NpcId = 'bear' | 'rabbit' | 'cat' | 'duck' | 'corgi' | 'kabigon';

// ---------------- Cây trồng ----------------
//   growMin  : số phút từ lúc gieo tới lúc chín (giờ thật — cây vẫn lớn khi bé thoát game)
//   harvests : số lần thu hoạch; > 1 thì sau mỗi lần hái cây ra quả lại sau regrowMin phút
//   seed     : giá hạt (xu) · yield: số nông sản mỗi lần hái · price: giá bán mỗi cái · xp: kinh nghiệm mỗi lần hái
//   count    : số cây vẽ trên một ô đất
export type Crop = {
    id: CropId;
    name: string;
    level: number;
    growMin: number;
    regrowMin?: number;
    harvests: number;
    seed: number;
    yield: number;
    price: number;
    xp: number;
    count: number;
};

// Nhịp chơi "mỗi ngày ghé 5–10 phút": cây lớn theo GIỜ. Gieo buổi sáng → tối hái, gieo buổi tối → sáng hái.
// Củ cải / cà rốt lớn nhanh để chơi liền trong lúc ghé. Kiểm tra nhịp lên cấp 6 tháng: pacing.test.ts (in bảng ra khi chạy test).
export const CROPS: Record<CropId, Crop> = {
    radish: { id: 'radish', name: 'Củ cải', level: 1, growMin: 2, harvests: 1, seed: 5, yield: 3, price: 2, xp: 1, count: 4 },
    carrot: { id: 'carrot', name: 'Cà rốt', level: 1, growMin: 20, harvests: 1, seed: 10, yield: 3, price: 4, xp: 3, count: 4 },
    rice: { id: 'rice', name: 'Lúa', level: 2, growMin: 60, harvests: 1, seed: 15, yield: 4, price: 4, xp: 5, count: 5 },
    corn: { id: 'corn', name: 'Bắp', level: 3, growMin: 120, harvests: 1, seed: 25, yield: 3, price: 10, xp: 8, count: 3 },
    tomato: { id: 'tomato', name: 'Cà chua', level: 4, growMin: 180, regrowMin: 120, harvests: 2, seed: 40, yield: 4, price: 6, xp: 10, count: 2 },
    strawberry: { id: 'strawberry', name: 'Dâu tây', level: 5, growMin: 240, regrowMin: 180, harvests: 3, seed: 60, yield: 5, price: 5, xp: 12, count: 3 },
    sunflower: { id: 'sunflower', name: 'Hướng dương', level: 6, growMin: 360, harvests: 1, seed: 50, yield: 3, price: 19, xp: 18, count: 3 },
    pumpkin: { id: 'pumpkin', name: 'Bí đỏ', level: 8, growMin: 480, harvests: 1, seed: 80, yield: 2, price: 46, xp: 26, count: 1 },
    watermelon: { id: 'watermelon', name: 'Dưa hấu', level: 10, growMin: 720, harvests: 1, seed: 120, yield: 2, price: 69, xp: 36, count: 1 },
    rose: { id: 'rose', name: 'Hoa hồng', level: 12, growMin: 600, harvests: 1, seed: 160, yield: 4, price: 46, xp: 32, count: 3 },
    // cây theo mùa: chỉ gieo được từ mùa của nó trở đi (seasons.ts)
    cabbage: { id: 'cabbage', name: 'Bắp cải', level: 3, growMin: 480, harvests: 1, seed: 60, yield: 3, price: 23, xp: 26, count: 2 },
    mum: { id: 'mum', name: 'Cúc vàng', level: 4, growMin: 600, harvests: 1, seed: 80, yield: 4, price: 23, xp: 30, count: 3 },
    tulip: { id: 'tulip', name: 'Tulip', level: 5, growMin: 540, harvests: 1, seed: 90, yield: 4, price: 26, xp: 30, count: 3 },
    blueberry: { id: 'blueberry', name: 'Việt quất', level: 6, growMin: 480, regrowMin: 360, harvests: 3, seed: 150, yield: 5, price: 13, xp: 22, count: 3 },
    pineapple: { id: 'pineapple', name: 'Dứa', level: 7, growMin: 1080, harvests: 1, seed: 150, yield: 2, price: 86, xp: 50, count: 1 },
    lavender: { id: 'lavender', name: 'Oải hương', level: 8, growMin: 720, harvests: 1, seed: 140, yield: 5, price: 32, xp: 36, count: 3 },
};

export const CROP_ORDER: CropId[] = [
    'radish', 'carrot', 'rice', 'corn', 'tomato', 'strawberry', 'sunflower', 'pumpkin', 'watermelon', 'rose',
    'cabbage', 'mum', 'tulip', 'blueberry', 'pineapple', 'lavender',
];

// ---------------- Nông sản trong kho ----------------
//   price: giá bán mỗi cái · xp: kinh nghiệm mỗi cái khi giao đơn hàng
export const ITEMS: Record<ItemId, { name: string; price: number; xp: number }> = {
    radish: { name: 'Củ cải', price: 2, xp: 1 },
    carrot: { name: 'Cà rốt', price: 4, xp: 2 },
    rice: { name: 'Lúa', price: 4, xp: 2 },
    corn: { name: 'Bắp', price: 10, xp: 3 },
    tomato: { name: 'Cà chua', price: 6, xp: 3 },
    strawberry: { name: 'Dâu tây', price: 5, xp: 3 },
    sunflower: { name: 'Hướng dương', price: 19, xp: 6 },
    pumpkin: { name: 'Bí đỏ', price: 46, xp: 12 },
    watermelon: { name: 'Dưa hấu', price: 69, xp: 20 },
    rose: { name: 'Hoa hồng', price: 46, xp: 14 },
    cabbage: { name: 'Bắp cải', price: 23, xp: 10 },
    mum: { name: 'Cúc vàng', price: 23, xp: 10 },
    tulip: { name: 'Tulip', price: 26, xp: 10 },
    blueberry: { name: 'Việt quất', price: 13, xp: 6 },
    pineapple: { name: 'Dứa', price: 86, xp: 24 },
    lavender: { name: 'Oải hương', price: 32, xp: 10 },
    egg: { name: 'Trứng gà', price: 24, xp: 4 },
    milk: { name: 'Sữa bò', price: 40, xp: 9 },
    wool: { name: 'Len cừu', price: 60, xp: 14 },
    perch: { name: 'Cá rô', price: 14, xp: 4 },
    carp: { name: 'Cá chép', price: 28, xp: 6 },
    koi: { name: 'Cá koi', price: 80, xp: 14 },
};

export const FISH_ORDER: FishId[] = ['perch', 'carp', 'koi'];
export const ITEM_ORDER: ItemId[] = [...CROP_ORDER, 'egg', 'milk', 'wool', ...FISH_ORDER];

// ---------------- Vật nuôi ----------------
//   feed: cho ăn bằng nông sản trong kho · produceMin: số phút từ lúc ăn tới lúc có sản phẩm
export type AnimalDef = {
    kind: AnimalKind;
    name: string;
    level: number;
    price: number;
    max: number;
    feed: { item: ItemId; n: number };
    produceMin: number;
    product: ProductId;
    xp: number;
};

export const ANIMALS: Record<AnimalKind, AnimalDef> = {
    chicken: { kind: 'chicken', name: 'Gà mái', level: 4, price: 200, max: 4, feed: { item: 'corn', n: 1 }, produceMin: 180, product: 'egg', xp: 6 },
    cow: { kind: 'cow', name: 'Bò sữa', level: 9, price: 700, max: 2, feed: { item: 'rice', n: 2 }, produceMin: 360, product: 'milk', xp: 14 },
    sheep: { kind: 'sheep', name: 'Cừu bông', level: 13, price: 1200, max: 2, feed: { item: 'carrot', n: 2 }, produceMin: 600, product: 'wool', xp: 22 },
};

export const ANIMAL_ORDER: AnimalKind[] = ['chicken', 'cow', 'sheep'];

// ---------------- Đồ trang trí (mỗi món có chỗ đặt riêng trên nông trại) ----------------
//   price: giá bằng xu · hearts: giá bằng tim
export type DecorDef = { id: DecorId; name: string; desc: string; level: number; price?: number; hearts?: number };

export const DECOR: Record<DecorId, DecorDef> = {
    scarecrow: { id: 'scarecrow', name: 'Bù nhìn nón lá', desc: 'Sâu bọ sợ, bớt ghé ruộng hẳn luôn', level: 2, price: 120 },
    fence: { id: 'fence', name: 'Hàng rào hoa', desc: 'Rào gỗ quấn hoa quanh ruộng', level: 3, price: 200 },
    pond: { id: 'pond', name: 'Ao sen', desc: 'Có vịt bơi, mỗi ngày câu cá được 3 lần', level: 4, price: 300 },
    lanterns: { id: 'lanterns', name: 'Dây đèn lồng', desc: 'Tối tối là sáng lung linh', level: 5, price: 400 },
    // Giữ khóa sở hữu cũ để người đã mua tự nhận tiệm trà.
    swing: { id: 'swing', ...SHOP.teaShop, level: 5, hearts: 6 },
    doghouse: { id: 'doghouse', name: 'Nhà của Bé Corgi', desc: 'Bé Corgi dọn về ở cùng nè', level: 6, price: 600 },
    windmill: { id: 'windmill', name: 'Cối xay gió', desc: 'Cây gieo sau đó lớn nhanh hơn 10%', level: 7, price: 900 },
    bench: { id: 'bench', name: 'Ghế đôi', desc: 'Ghế cho hai đứa ngồi ngắm ruộng', level: 8, hearts: 8 },
    kabigon: { id: 'kabigon', name: 'Kabigon ngủ trưa', desc: 'Kabigon ghé chơi rồi ngủ quên luôn', level: 12, hearts: 12 },
    arch: { id: 'arch', name: 'Cổng hoa trái tim', desc: 'Cổng vào nông trại của hai đứa', level: 15, hearts: 15 },
    // theo mùa: mở bán từ mùa của nó trở đi (seasons.ts)
    xmas: { id: 'xmas', name: 'Cây thông Noel', desc: 'Đèn nhấp nháy, ngôi sao vàng trên đỉnh', level: 1, price: 400 },
    mai: { id: 'mai', name: 'Chậu mai vàng', desc: 'Tết này nhà mình có mai nở rộ', level: 1, price: 800 },
    balloons: { id: 'balloons', name: 'Chùm bóng bay', desc: 'Bóng bay trái tim mùa Valentine', level: 1, hearts: 10 },
    bike: { id: 'bike', name: 'Xe đạp chở hoa', desc: 'Giỏ đầy hoa, chở bé đi dạo', level: 1, price: 1500 },
    hammock: { id: 'hammock', name: 'Võng đung đưa', desc: 'Trưa hè nằm võng nghe gió', level: 1, price: 2000 },
    telescope: { id: 'telescope', name: 'Kính ngắm sao', desc: 'Tối tối ngắm sao chung nè', level: 1, hearts: 20 },
};

export const DECOR_ORDER: DecorId[] = [
    'scarecrow', 'fence', 'pond', 'lanterns', 'swing', 'doghouse', 'windmill', 'bench', 'kabigon', 'arch',
    'xmas', 'mai', 'balloons', 'bike', 'hammock', 'telescope',
];

// ---------------- Vật phẩm ----------------
// Phân bón: cây đang lớn rút ngắn một nửa thời gian còn lại
export const FERTILIZER = { price: 30, level: 3, factor: 0.5, start: 3 };
// Được mùa: mỗi lần hái có tỉ lệ nhận gấp đôi nông sản (XP không đổi). Đổi chance → chạy lại pacing.test.ts
export const BUMPER = { chance: 0.1, factor: 2 };
export const WINDMILL_FACTOR = 0.9;

// ---------------- Ô đất ----------------
// Ruộng 4×4 ô (lưới isometric). Thứ tự mở rộng: 6 ô đầu có sẵn, sau đó mở dần ra ngoài.
export const GRID = 4;
export const PLOT_CELLS: [col: number, row: number][] = [
    [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2],
    [3, 1], [3, 2],
    [0, 0], [1, 0], [2, 0], [3, 0],
    [0, 3], [1, 3], [2, 3], [3, 3],
];
export const START_PLOTS = 6;
// Giá mở rộng các ô từ ô thứ 7 trở đi
export const PLOT_COSTS: { level: number; coins: number }[] = [
    { level: 2, coins: 150 }, { level: 3, coins: 300 }, { level: 4, coins: 500 }, { level: 5, coins: 700 }, { level: 6, coins: 900 },
    { level: 8, coins: 1200 }, { level: 10, coins: 1600 }, { level: 12, coins: 2000 }, { level: 14, coins: 2600 }, { level: 16, coins: 3200 },
];

// ---------------- Cấp độ ----------------
// Kinh nghiệm cần để lên cấp kế tiếp: 80 × cấp^1.8 (làm tròn 5). Ghé 2 lần/ngày thì khoảng:
// 1 tuần → cấp 6 · 1 tháng → cấp 13 · 3 tháng → cấp 22 · 6 tháng → cấp 30 (xem pacing.test.ts)
export const MAX_LEVEL = 50;
export function xpToNext(level: number) {
    return Math.round((80 * Math.pow(level, 1.8)) / 5) * 5;
}
export const LEVEL_HEARTS = 2; // tim thưởng mỗi lần lên cấp

// Những thứ mới mở khi lên tới một cấp
export function unlocksAt(level: number) {
    return {
        crops: CROP_ORDER.filter((c) => CROPS[c].level === level),
        animals: ANIMAL_ORDER.filter((a) => ANIMALS[a].level === level),
        decor: DECOR_ORDER.filter((d) => DECOR[d].level === level),
        plots: PLOT_COSTS.filter((p) => p.level === level).length,
        fertilizer: FERTILIZER.level === level,
    };
}

// ---------------- Khách đặt hàng ----------------
export const NPCS: Record<NpcId, { name: string; likes: ItemId[] }> = {
    bear: { name: 'Bác Gấu', likes: ['corn', 'pumpkin', 'rice', 'egg', 'watermelon', 'carp'] },
    rabbit: { name: 'Cô Thỏ', likes: ['carrot', 'radish', 'strawberry', 'sunflower'] },
    cat: { name: 'Mèo Mun', likes: ['milk', 'egg', 'tomato', 'wool', 'perch', 'koi'] },
    duck: { name: 'Chị Vịt Bầu', likes: ['rice', 'corn', 'watermelon', 'tomato', 'perch'] },
    corgi: { name: 'Bé Corgi', likes: ['strawberry', 'egg', 'milk', 'rose'] },
    kabigon: { name: 'Kabigon', likes: [] }, // ăn gì cũng được, mỗi tội ăn nhiều :>
};

// Cho Bé Corgi (thú cưng ở nhà chó) ăn: mỗi ngày một lần, một món Corgi thích trong Kho. Không có chuỗi ngày, bỏ lỡ không sao.
export const CORGI_FEED = { hearts: 1 } as const;
export const corgiLikes = (it: ItemId) => (NPCS.corgi.likes as readonly ItemId[]).includes(it);
export const NPC_ORDER: NpcId[] = ['bear', 'rabbit', 'cat', 'duck', 'corgi', 'kabigon'];
export const ORDER_SLOTS = 3;
export const ORDER_WAIT_MS = 40 * 60_000; // giao xong / đổi đơn thì 40 phút sau có khách mới (ghé lần sau là có đơn)

// ---------------- Cây Thương Thương ----------------
//   hearts : 6 trái tim đầu (mỗi ngày tưới một trái) — đủ 6 là xong chương, cây nở hoa
//   total  : tổng số trái tim trong 6 mùa (mỗi mùa thêm 6 trái, lời nhắn trong dialogue.ts → TREE_TEXT.hearts)
//   drops  : từ mùa 2: tưới đủ bấy nhiêu ngày (không cần liên tiếp) thì ra một trái tim
export const TREE = { hearts: 6, total: 36, perSeason: 6, drops: 3, waterXp: 5 };

// ---------------- Nhiệm vụ hằng ngày ----------------
// Mỗi ngày 3 nhiệm vụ (chọn theo ngày, ai mở game cũng thấy giống nhau trong ngày). n: [ít nhất, nhiều nhất]
export type TaskKind = 'harvest' | 'order' | 'water' | 'clean' | 'feed' | 'butterfly' | 'plant' | 'season' | 'fish';
export const TASKS: Record<TaskKind, { n: [number, number]; needs?: 'animals' | 'pond' }> = {
    harvest: { n: [6, 10] },
    plant: { n: [6, 10] },
    order: { n: [2, 4] },
    water: { n: [5, 10] },
    clean: { n: [2, 4] },
    feed: { n: [3, 6], needs: 'animals' },
    butterfly: { n: [2, 3] },
    season: { n: [1, 2] }, // thu hoạch cây của mùa hiện tại
    fish: { n: [2, 3], needs: 'pond' },
};
export const TASKS_PER_DAY = 3;
export const taskReward = (level: number) => ({ coins: 20 + level * 6, xp: 10 + level * 4 });
export const DAILY_BONUS = { hearts: 2, fertilizer: 2 }; // làm xong cả 3 nhiệm vụ

// ---------------- Điểm danh mỗi ngày (vòng 7 ngày, ngày 7 nhiều quà nhất) ----------------
export type StreakGift = { coins?: number; hearts?: number; fertilizer?: number };
export const STREAK_GIFTS: StreakGift[] = [
    { coins: 60 }, { fertilizer: 3 }, { coins: 120 }, { hearts: 2 }, { coins: 200 }, { fertilizer: 5 }, { hearts: 6, coins: 300 },
];

// ---------------- Mã quà (gift code): mỗi mã đổi được 1 lần cho mỗi bản lưu ----------------
// Repo công khai nên KHÔNG ghi mã gốc ở đây — chỉ ghi hash SHA-256 (xem giftCode.ts).
// Thêm mã: `npm run giftcode -- MAQUA coins=200 hearts=3 fertilizer=5 seed:radish=16 strawberry=10` rồi dán dòng in ra vào bảng dưới.
// seeds: hạt giống vào túi, gieo miễn phí (vẫn cần đủ cấp / đúng mùa của cây) · items: nông sản vào Kho (ItemId).
// Sai tên cây / nông sản thì typecheck báo lỗi.
export type GiftCodeReward = StreakGift & { seeds?: Partial<Record<CropId, number>>; items?: Partial<Record<ItemId, number>> };
// Mã quà anh tạo online (Sổ tay › Mã quà, tài khoản giver): trần mỗi mã, chặn lỡ tay gõ dư số.
// Phải khớp kabigon_social.valid_gift_reward trong supabase/migrations/202612090001_gift_codes.sql.
export const GIFT_LIMITS = { coins: 5000, hearts: 50, fertilizer: 50, each: 99 } as const;
export const GIFT_NOTE_LIMIT = 280;
export const GIFT_CODES: Record<string, GiftCodeReward> = {
    '32e7df7f205ffa6f3c400953e240086989bcdb3045de817dde39fe1980335631': { coins: 400, seeds: { radish: 16, carrot: 16, rice: 16, corn: 16 } },
};

// ---------------- Côn trùng đêm: trời tối (không mưa) bay khắp nông trại, chạm để bắt lấy xu ----------------
//   weight: độ hay gặp · coins: [ít nhất, nhiều nhất] (+ cấp hiện tại) · heart: tỉ lệ cho 1 tim thay vì xu
export type NightBugId = 'firefly' | 'luna' | 'rosy' | 'star';
export const NIGHT_BUGS: Record<NightBugId, { weight: number; coins: [number, number]; xp: number; heart?: number; glow: number }> = {
    firefly: { weight: 45, coins: [3, 6], xp: 1, glow: 0xe9ff8a },
    luna: { weight: 25, coins: [6, 10], xp: 1, glow: 0xb8f0c8 },
    rosy: { weight: 22, coins: [8, 12], xp: 2, glow: 0xffb3cf },
    star: { weight: 8, coins: [20, 30], xp: 3, heart: 0.25, glow: 0xfff6b0 },
};
export const NIGHT_BUG_ORDER: NightBugId[] = ['firefly', 'luna', 'rosy', 'star'];
export const NIGHT_BUG_SPAWN = { every: [5, 10] as [number, number], max: 6 }; // giây giữa hai con · số con cùng lúc

// ---------------- Bộ sưu tập: thu hoạch / thu đủ số lượng mỗi loại → nhận tim ----------------
export const MEDALS = [{ n: 25, hearts: 1 }, { n: 100, hearts: 2 }, { n: 300, hearts: 4 }];

// ---------------- Tình thân với hàng xóm: giao đủ số đơn cho một khách → lên mức thân, nhận quà ----------------
export const FRIEND_STEPS = [3, 8, 15, 25, 40];
export const FRIEND_GIFTS: StreakGift[] = [{ coins: 150 }, { fertilizer: 4 }, { hearts: 3 }, { coins: 800 }, { hearts: 8 }];
export const FRIEND_BONUS = 0.05; // mỗi mức thân: khách trả thêm 5% xu

// ---------------- Câu cá ở ao sen (mua Ao sen mới câu được) ----------------
//   casts: số lần câu mỗi ngày · catch: tỉ lệ ra gì theo độ chuẩn của cú giật cần (tổng = 1, còn lại là trượt)
export const FISHING = {
    casts: 3,
    perfect: { koi: 0.15, carp: 0.42, perch: 0.3, bottle: 0.13 },
    good: { koi: 0.04, carp: 0.3, perch: 0.58, bottle: 0.08 },
    xp: 4,
};

// ---------------- Thời tiết mỗi ngày (chọn theo ngày) ----------------
//   rain: trời mưa tự tưới hết ruộng, khỏi lo đất khô
export const WEATHER_CHANCE = { rain: 0.18, cloudy: 0.22 };

// ---------------- Chợ phiên: mỗi ngày một món bán được giá gấp đôi ----------------
export const MARKET_MULT = 2;

// ---------------- Phiếu hẹn hò (quà ngoài đời thật). Chữ của từng phiếu: dialogue.ts → VOUCHERS ----------------
// Mỗi phiếu mở khi bé đã hái đủ bấy nhiêu trái tim trên Cây Thương Thương, nhận miễn phí (không đổi xu, không cần cấp):
// quà gắn với việc chăm cây mỗi lần ghé, không phải phần thưởng phải cày. Phiếu đã đổi trong bản lưu cũ vẫn giữ nguyên.
export type VoucherId = 'tea' | 'massage' | 'movie' | 'cook' | 'dinner' | 'obey' | 'photo' | 'flowers' | 'park' | 'surprise' | 'trip';
export const VOUCHER_ORDER: VoucherId[] = ['tea', 'massage', 'movie', 'cook', 'dinner', 'obey', 'photo', 'flowers', 'park', 'surprise', 'trip'];
export const VOUCHER_HEARTS: Record<VoucherId, number> = {
    tea: 1, massage: 3, movie: 5, cook: 7, dinner: 10, obey: 13, photo: 16, flowers: 20, park: 24, surprise: 30, trip: 36,
};

// ---------------- Trứng màu (bí mật nhỏ rải trong nông trại) ----------------
// Không có cái nào bắt buộc, không đếm ngược, không mất gì nếu bỏ lỡ. Lời thoại: dialogue.ts → SECRET_TEXT.
//   taps   : số lần chạm liên tiếp (mỗi lần cách nhau ≤ tapGapMs) để mở
//   stars  : nhìn kính thiên văn từ giờ này tới giờ kia (qua nửa đêm) thì thấy chòm sao
//   lanterns: đúng giờ:phút này dây đèn lồng sáng lần lượt như sóng
//   catTreats: giao bấy nhiêu đơn có món Mèo Mun thích (không cần liên tiếp) → mèo dẫn tới chỗ giấu quà
//   tet    : đêm giao thừa (30 Tết Đinh Mùi = 5/2/2027) tới hết mùng 3: pháo hoa ban đêm, Corgi đội mũ lân
//   bellyIdleMs: để yên màn hình gần nhà chó bấy lâu thì Corgi nằm ngửa đòi gãi bụng
export type SecretId = 'kabigon' | 'scarecrow' | 'windmill' | 'koi' | 'stars' | 'lanterns' | 'tet' | 'rainCorgi' | 'belly' | 'cat' | 'duck';
export const SECRET_ORDER: SecretId[] = ['kabigon', 'scarecrow', 'windmill', 'koi', 'stars', 'lanterns', 'tet', 'rainCorgi', 'belly', 'cat', 'duck'];
export const SECRETS = {
    taps: { kabigon: 7, scarecrow: 5, windmill: 6, duck: 5 },
    tapGapMs: 1500,
    stars: { from: 22, to: 4 },
    lanterns: { h: 6, m: 6 },
    catTreats: 3,
    catGift: { hearts: 3 },
    tet: { eve: [2027, 2, 5] as const, days: 4 },
    bellyIdleMs: 6000,
};
