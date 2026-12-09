// Toàn bộ chữ của game "Nông Trại Của Trăm". Sửa lời chỉ cần sửa file này.
//   \n : xuống dòng     [[...]] : chữ nổi bật     :heart: : icon (tên xem trong src/ui/Icon.tsx)
//   {date} : ngày mở nông trại (06/12/2026)
import type { NpcId, TaskKind, ToolId, VoucherId, NightBugId } from './data';
import type { DayWeather, SeasonId } from './seasons';
import type { LetterId, Stage } from './store';

export const FARM_NAME = 'Nông Trại Của Trăm';
export const SIGN = 'Nông trại của bé Trăm';

// ---------------- Mở đầu: thư tròn 6 tháng ----------------
export const INTRO = [
    {
        title: 'Tròn 6 tháng òi nà :heart-gold:',
        body: 'Hôm nay là [[{date}]], tròn [[6 tháng]] tụi mình yêu nhau.\nSáu tháng nghe thì có vẻ ngắn,\nmà anh thấy tụi mình đã cùng nhau\nlàm được quá chời thứ lunnn.',
        button: 'Rồi sao nữa nàaa',
    },
    {
        title: 'Anh có quà cho bé nà :sparkles:',
        body: 'Nhân dịp kỷ niệm 6 tháng này,\nanh quyết định tặng bé [[nguyên một mảnh đất]] luôn :>>\nTừ hôm nay, bé chính thức là [[chủ nông trại]] gòi đó!',
        button: 'Mở quà ra coi!',
    },
];

export const INTRO_AFTER = {
    title: 'Mình cùng nhau trồng cây và nuôi cá nhaaa :heart:',
    body: 'Anh làm cho bé một cái nông trại nhỏ nè,\nđể những lúc bé rảnh hay mệt thì có một chỗ để ghé chơi.\nBé muốn trồng gì, nuôi gì cũng được hết nàaa.',
    button: 'Bắt đầu thuiii!',
};

// "Sổ đỏ" tặng bé
export const DEED = {
    cover: 'SỔ ĐỎ',
    coverSub: 'Giấy chứng nhận\nquyền sử dụng đất\n& quyền sở hữu trái tim',
    tap: 'Bấm để mở sổ nè',
    nation: 'CỘNG HOÀ THƯƠNG THƯƠNG',
    motto: 'Độc lập – Tự do – Hạnh phúc',
    title: 'GIẤY CHỨNG NHẬN',
    subtitle: 'quyền sử dụng đất & quyền sở hữu trái tim',
    rows: [
        ['Chủ sở hữu', 'Bé Trăm'],
        ['Địa chỉ', 'Nông trại Mùng 6, xóm Thương Thương'],
        ['Diện tích', '6 ô đất nhỏ + một trái tim to đùng'],
        ['Mục đích sử dụng', 'Trồng rau, nuôi gà, và thương nhau'],
        ['Thời hạn', 'Mãi mãi'],
        ['Ngày cấp', '{date}'],
    ] as [string, string][],
    signer: 'Người cấp',
    signature: 'Hậu',
    stamp: 'ĐÃ DUYỆT',
    button: 'Nhận đất nè!',
};

// ---------------- Hướng dẫn (Gà Bông) ----------------
export const MASCOT = 'Gà Bông';
// Mỗi bước tương ứng một việc bé cần làm; làm xong tự qua bước sau
export const TUTORIAL = [
    'Chào Bé Trăm! [[Gà Bông]] đây nè :3\nÔ giữa có [[củ cải chín]] gòi, bé chọn [[Giỏ]] rồi bấm vào ô đó để thu hoạch nha!',
    'Giỏi quá chời lunnn! Ô vừa hái xong phải xới lại nè.\nBé chọn [[Cuốc]] rồi bấm vào ô đó nha.',
    'Giờ mình gieo hạt nè: chọn [[Hạt giống]] → [[Củ cải]], rồi bấm vào ô đất đã xới.\nGiữ chuột hoặc chạm giữ rồi [[kéo qua nhiều ô]] cũng được luôn nàaa!',
    'Đất khô queo gòi, chọn [[Bình tưới]] tưới cho hạt mau lớn nha :sparkles:',
    '[[Bác Gấu]] đang cần 3 củ cải nè.\nBé bấm [[Đơn hàng]] (hoặc cái bảng gỗ) để giao cho bác nha!',
    'Còn một điều quan trọng nhất nè: [[Cây Thương Thương]].\nMỗi ngày bé tưới cây được [[một lần]], tưới rồi cây sẽ ra [[trái tim]],\ntrong đó có lời anh Hậu muốn nói với bé đó!',
    'Trái tim xuất hiện òi nàa! Bé bấm vào để hái nha :heart:',
    'Xong gòi đó! Giờ nông trại là của bé.\nTrồng rau, nuôi gà, giao hàng, mở rộng đất...\nBé rảnh lúc nào thì ghé lúc đó nha, nông trại đợi bé được nà :heart-gold:',
];
export const TUTORIAL_SKIP = 'Bỏ qua';
export const TUTORIAL_DONE = 'Dạ, bé biết òi!';

// ---------------- Công cụ & menu ----------------
export const TOOLS: Record<ToolId, { name: string; hint: string }> = {
    pointer: { name: 'Chuột', hint: 'Xem · bấm đồ vật (chuột phải để quay về)' },
    hand: { name: 'Giỏ', hint: 'Thu hoạch · xem cây' },
    hoe: { name: 'Cuốc', hint: 'Xới đất' },
    seed: { name: 'Hạt giống', hint: 'Gieo hạt' },
    water: { name: 'Bình tưới', hint: 'Tưới nước' },
    glove: { name: 'Găng tay', hint: 'Nhổ cỏ · bắt sâu' },
    fertilizer: { name: 'Phân bón', hint: 'Cây lớn nhanh gấp đôi' },
};

export const MENUS = { orders: 'Đơn hàng', barn: 'Nhà kho', shop: 'Cửa hàng', mail: 'Hộp thư', book: 'Sổ tay' };

export const HUD = {
    devSpeed: (n: number) => `⏩ ×${n}`,
    devSpeedTip: 'Đang thử nghiệm (?farmdev): thời gian trong nông trại chạy nhanh. Bỏ ?farmdev khỏi địa chỉ để chạy theo giờ thật.',
    level: 'Cấp',
    musicOn: 'Tắt âm thanh',
    musicOff: 'Bật âm thanh',
    zoomIn: 'Phóng to',
    zoomOut: 'Thu nhỏ',
    seedPick: 'Chọn hạt giống',
};

// ---------------- Lời nhắc khi thao tác ----------------
export const SAY = {
    coins: 'Hong đủ xèng ùi bé :<',
    hearts: 'Chưa đủ tim nè, bé chăm cây thêm xíu nha :heart:',
    level: 'Lên cấp cao hơn mới mở được nha',
    busy: 'Ô này đang có cây nè',
    untilled: 'Ô này phải xới đất trước nha (dùng Cuốc)',
    wet: 'Đất còn ướt mà, hong cần tưới đâu',
    notRipe: (left: string) => `Chưa chín đâu, còn ${left} nữa nè`,
    ripe: 'Cây chín gòi, khỏi bón phân nữa nha',
    noFert: 'Hết phân bón gòi, mua thêm ở Cửa hàng nha',
    feed: (n: number, item: string) => `Cần ${n} ${item} để cho ăn nè`,
    notReady: (left: string) => `Đang làm quà cho bé, đợi ${left} nữa nha`,
    max: 'Chuồng đầy gòi nè',
    owned: 'Bé có món này gòi nè',
    today: 'Hôm nay bé tưới gòi, mai tưới tiếp nha :heart:',
    treeReady: 'Có trái tim chín kìa, hái đi bé!',
    items: (n: number, item: string) => `Còn thiếu ${n} ${item} nè`,
    pickSeed: 'Bé chọn hạt giống trước nha',
    locked: 'Ô đất này chưa mở nè',
    nothingToClean: 'Ô này sạch sẽ gòi nè',
    nothingToWater: 'Chỗ này hong cần tưới nè',
    newLetter: 'Có thư mới nè! :envelope:',
    season: 'Món này tới mùa của nó mới mở nha, đợi xíu nè :sparkles:',
    taskDone: 'Xong một nhiệm vụ gòi! Mở [[Sổ tay]] nhận quà nha',
    noPond: 'Mua [[Ao sen]] trong Cửa hàng là câu cá được nha',
    noCasts: 'Hôm nay câu đủ 3 lần gòi, mai câu tiếp nha :3',
    // mất vì cỏ, sâu hoặc đất khô lúc cây đang lớn
    lost: (n: number, item: string) => `Cỏ, sâu với đất khô lén lấy mất ${n} ${item} òi, lần sau bé canh kỹ hơn nha`,
    bumper: 'Được mùa! Gấp đôi luôn nè :sparkles:',
};

// ---------------- Lúc mở nông trại ----------------
export const LOADING = {
    seeding: 'Đang gieo hạt giống... :sparkles:',
    failTitle: 'Ủa, hạt giống bay đâu mất gòi :<',
    failBody: 'Mạng hơi chập chờn nên Gà Bông chưa mang đồ nghề ra kịp. Ruộng của bé vẫn được giữ nguyên nha!',
    retry: 'Thử lại nha',
    home: 'Về nhà',
};

// Nông trại đang mở ở tab / cửa sổ khác
export const ELSEWHERE = {
    title: 'Nông trại đang mở ở cửa sổ khác nè',
    body: 'Gà Bông đang chăm ruộng bên đó. Bé muốn chăm ở đây thì bấm nút dưới nha!',
    claim: 'Chăm ở đây',
};

export const WELCOME = {
    title: 'Bé zìa gòi nè!',
    gift: 'Quà ghé thăm',
    take: 'Nhận quà',
    ripe: (n: number) => `${n} ô đã chín`,
    animals: (n: number) => `${n} bạn thú có quà`,
    helper: (n: number) => `Lúc bé đi vắng, anh có lén ghé tưới giùm [[${n} ô đất]] nè :>>`,
};

// ---------------- Ô đất (ghi chú khi rê chuột / chạm) ----------------
export const STAGE_NAME: Record<Stage, string> = {
    seed: 'Mới gieo', sprout: 'Nảy mầm', young: 'Đang lớn', mature: 'Sắp chín', ripe: 'Chín gòi!',
};
export const PROBLEM = { weeds: 'Có cỏ dại', bugs: 'Có sâu', dry: 'Đất khô' };
export const PLOT_TEXT = {
    wild: 'Đất hoang · dùng Cuốc để xới',
    tilled: 'Đất đã xới · gieo hạt được gòi',
    withered: 'Đã thu hoạch · xới lại đất nha',
    locked: 'Ô đất chưa mở',
    expand: 'Mở rộng ô đất',
    harvestsLeft: (n: number) => `còn ${n} vụ`,
    harvest: 'Bấm để thu hoạch',
};

export const EXPAND = {
    title: 'Mở rộng nông trại :sparkles:',
    body: (coins: number) => `Mở thêm một ô đất mới với [[${coins} xu]] nha?`,
    needLevel: (n: number) => `Ô đất này cần [[cấp ${n}]] mới mở được nè.`,
    buy: 'Mở luôn!',
    cancel: 'Để sau',
    ok: 'Dạ',
};

// ---------------- Khách đặt hàng ----------------
export const NPC_LINES: Record<NpcId, string[]> = {
    bear: ['Bác muốn nấu một nồi súp bự chà bá!', 'Bác Gấu đói bụng quá, bé bán cho bác nha', 'Mai nhà bác có tiệc, cần chút đồ tươi nè'],
    rabbit: ['Cô đang ăn kiêng, chỉ ăn rau thuiii', 'Cô làm salad cho cả nhà Thỏ nè', 'Rau nhà bé tươi ghê, cô lấy thêm nha'],
    cat: ['Meo~ Mèo Mun muốn làm bánh', 'Meo meo, cho Mèo Mun ít đồ ngon đi mà', 'Mèo Mun nấu bữa tối cho cả xóm nè'],
    duck: ['Chị mở tiệm cơm, cần mua đồ nè', 'Cạp cạp! Chị đặt hàng nè bé', 'Tiệm chị nay đông khách quá trời'],
    corgi: ['Bé Corgi làm bánh tặng bé Trăm nè, bí mật nha!', 'Gâu! Tiệm bánh hết nguyên liệu gòi', 'Bé Corgi nướng bánh cho cả nông trại nè'],
    kabigon: ['Kabigon... đói... đói quá... Zzz', 'Ăn xong Kabigon ngủ tiếp nha... Zzz', 'Kabigon dậy rồi nè, cho ăn đi mà... Zzz'],
};

export const ORDERS = {
    title: 'Bảng đơn hàng',
    deliver: 'Giao hàng',
    skip: 'Đổi đơn',
    waiting: 'Đơn mới sau',
    reward: 'Thưởng',
    thanks: 'Cảm ơn bé nhiều nha!',
};

// ---------------- Nhà kho · Cửa hàng ----------------
export const BARN = {
    title: 'Nhà kho',
    sign: 'KHO',
    empty: 'Kho còn trống trơn nè.\nThu hoạch xong đồ sẽ vào đây nha!',
    sell: 'Bán 1',
    sellAll: 'Bán hết',
    each: 'xu/cái',
    wanted: 'Đơn hàng đang cần',
};

export const SHOP = {
    title: 'Cửa hàng',
    tabs: { animals: 'Vật nuôi', decor: 'Trang trí', items: 'Vật phẩm' },
    buy: 'Mua',
    owned: 'Đã có',
    full: 'Đủ rồi',
    eats: 'Ăn',
    gives: 'Cho',
    after: 'sau',
    have: 'Đang có',
    fertilizer: { name: 'Phân bón', desc: 'Cây đang lớn rút ngắn một nửa thời gian còn lại' },
    teaShop: { name: 'Tiệm trà của thỏ', desc: 'Thỏ Bông pha trà bên Cây Thương Thương' },
    bought: (name: string) => `Mua ${name} gòi nè!`,
};

export const SEEDS = {
    title: 'Túi hạt giống',
    grow: 'Lớn',
    sell: 'Bán',
    harvests: (n: number) => `${n} vụ`,
    locked: (n: number) => `Cấp ${n}`,
    gift: (n: number) => `Được tặng ×${n}`,
};

// ---------------- Lên cấp ----------------
export const LEVEL_UP = {
    title: (n: number) => `Lên cấp ${n}!`,
    unlocked: 'Mới mở nè',
    plots: (n: number) => `${n} ô đất mới`,
    fertilizer: 'Phân bón',
    hearts: (n: number) => `+${n} tim`,
    button: 'Tuyệt quá!',
};

export const LEVEL_LINES: Record<number, string> = {
    2: 'Lên cấp 2 gòi! Bé trồng cây giỏi quá chời lunn á :3',
    3: 'Cấp 3 nè! Có bắp để mai mốt nuôi gà đó.',
    4: 'Cấp 4! Có [[ao sen]] gòi, mua ao là câu cá được mỗi ngày lunn :sparkles:',
    5: 'Cấp 5 gòi! Dâu tây mở gòi đó, ngọt y như bé vậy :>>',
    6: 'Cấp 6 ùi nàaa! Bé Trăm giỏi quá chời lunnn :heart:',
    7: 'Cấp 7 nè! Cối xay gió quay quay, cây lớn nhanh hơn xíu.',
    8: 'Cấp 8! Có ghế đôi cho hai đứa ngồi ngắm ruộng gòi.',
    9: 'Cấp 9! Bạn bò sữa muốn về nông trại mình ở nè.',
    10: 'Cấp 10! Bé là nông dân siêu cấp vũ trụ luôn á :stars:',
    12: 'Cấp 12! Hoa hồng nở gòi, anh trồng tặng bé nha :heart-gold:',
    15: 'Cấp 15 ùi nàaa! Bé Trăm của anh giỏi quá chời,\nchắc phải phong bé làm bà chủ nông trại siêu cấp vũ trụ ùi :>>',
    20: 'Cấp 20! Nông trại này nổi tiếng khắp xóm Thương Thương gòi đó.',
    25: 'Cấp 25! Gà Bông nói bé là chủ nông trại giỏi nhất nó từng gặp :3',
    30: 'Cấp 30! Anh hết lời khen gòi, chỉ biết thương thôi :heart-gold:',
    36: 'Cấp 36 nè! Bằng số trái tim trên Cây Thương Thương luôn á :heart-sparkle:',
    40: 'Cấp 40! Bé là huyền thoại nông trại gòi đó nha :stars:',
    50: 'Cấp 50, cấp cao nhất gòi! Mà thương bé thì hong có cấp nào là cao nhất hết :heart-gold:',
};
export const LEVEL_LINE_DEFAULT = 'Lên cấp nữa gòi! Bé giỏi quá trời quá đất :sparkles:';

// ---------------- Cây Thương Thương ----------------
export const TREE_TEXT = {
    name: 'Cây Thương Thương',
    water: 'Tưới cây nè',
    pick: 'Hái trái tim nè',
    progress: (n: number, total: number) => `${n}/${total} trái tim`,
    eyebrow: (n: number) => `Trái tim thứ ${n}`,
    button: 'Cất trái tim :heart-gold:',
    // Lời nhắn trong 36 trái tim (6 trái mỗi mùa, xếp theo mùa). Đã hái thì đọc lại được trong Hộp thư → Trái tim.
    // from: 'YYYY-MM-DD' = lời nhắn gắn với một ngày, chỉ hiện từ ngày đó (trước đó trái tim lấy lời nhắn khác cùng mùa)
    hearts: [
        { title: 'Điều may mắn nhất :heart:', body: 'Cảm ơn bé vì đã xuất hiện trong cuộc sống của anh nhaaa.\nNăm nay anh gặp nhiều chuyện lắm,\nnhma anh thấy mình may mắn vì có bé á.' },
        { title: 'Giọng của bé :sparkles:', body: 'Anh thích nghe bé kể chuyện lắm,\nkể cả mấy chuyện linh tinh hong có gì đặc biệt á.\nKiểu chỉ cần nghe bé nói chuyện thôi là anh thấy vui ùi.' },
        { title: 'Chỗ dựa nhỏ :hearts:', body: 'Những hôm bé mệt, anh mong mình là chỗ để bé dựa vào.\nBé hong cần phải mạnh mẽ một mình đâu,\ncó anh ở đây mà.' },
        { title: 'Lúc nào cũng thương :heart-sparkle:', body: 'Anh thương lúc bé cười, thương cả lúc bé dỗi,\nthương luôn giọng bé lúc mới ngủ dậy nói chuyện nhỏ xíu nữa.\nBé lúc nào cũng dễ thương hết trơn á :>>' },
        { title: 'Lời hứa nhỏ :heart-gold:', body: 'Anh hứa sẽ kiên nhẫn hơn, lắng nghe nhiều hơn,\nvà nắm tay bé chặt hơn nữa.\nCó gì bé cứ nói với anh nha, mình cùng sửa.' },
        { title: 'Mùa đầu tiên :stars:', body: 'Sáu tháng chỉ mới là mùa đầu tiên thôi đó.\nAnh muốn cùng bé trồng thêm thiệt nhiều mùa nữa,\nmùa nào cũng có bé ở bên cạnh.' },
        // ---- Mùa 2 · Mùa Hoa Tết (từ 06/01/2027) ----
        { title: 'Tay lạnh :heart:', body: 'Tay bé mà lạnh thì đưa anh nắm nà,\nanh nắm một xíu cho tay bé ấm lên :>>' },
        { title: 'Dọn nhà đón Tết :sparkles:', body: 'Tết này anh muốn dành thiệt nhiều thời gian để đi chơi với bé.\nMình tìm mấy chỗ xinh xinh rồi đi chơi chung nhaaa :>>' },
        { title: 'Điều ước đầu năm :stars:', body: 'Năm mới anh hong ước gì nhiều đâu.\nAnh chỉ ước bé khoẻ mạnh, bé vui,\nvà năm nào anh cũng được đón giao thừa cùng bé.' },
        { title: 'Lì xì :heart-gold:', body: 'Năm nay anh lì xì bé một bao đặc biệt:\nbên trong có thiệt nhiều thương thương,\nxài hoài hong hết, hết thì anh nạp thêm nha.' },
        { title: 'Hoa mai :heart-sparkle:', body: 'Hoa mai nở vàng cả sân,\nmà anh nhìn hoài vẫn thấy bé cười đẹp hơn.\nTết nào có bé cũng là Tết vui nhất.' },
        { title: 'Pháo hoa :hearts:', body: 'Lúc pháo hoa nổ giữa trời,\nngười ta ngước lên nhìn trời,\ncòn anh chỉ muốn quay sang nhìn bé thôi.' },
        // ---- Mùa 3 · Mùa Xuân Hồng (từ 06/02/2027) ----
        { from: '2027-02-06', title: 'Mùng 1 Tết :heart-gold:', body: 'Trùng hợp ghê hăm bé,\nmùng 1 Tết năm nay lại đúng mùng 6.\nVừa được chúc Tết bé, vừa được chúc mừng kỷ niệm tụi mình lunnn.' },
        { from: '2027-02-14', title: 'Valentine :heart:', body: 'Valentine anh hong cần sô-cô-la đâu,\nanh có bé là ngọt đủ cả năm gòi.\nMà bé tặng thì anh vẫn nhận nha :>>' },
        { title: 'Hoa đào :sparkles:', body: 'Cánh đào bay lả tả ngoài vườn,\nanh nhặt một cánh kẹp vào sổ,\nđể sau này mở ra là nhớ mùa xuân có bé.' },
        { title: 'Đi chùa đầu năm :stars:', body: 'Đầu năm nếu có đi chùa,\nanh muốn cầu cho bé khỏe mạnh, bình an,\nvà cho tụi mình có thêm nhiều ngày vui vẻ bên nhau.' },
        { title: 'Tám tháng :heart-sparkle:', body: 'Mới đó mà tụi mình yêu nhau được 8 tháng ùi á.\nAnh vẫn còn muốn cùng bé làm quá chời thứ nữa lunnn :>>' },
        { title: 'Đi chơi mùa xuân :hearts:', body: 'Mùa xuân này anh muốn cùng bé đi chơi,\ntìm mấy chỗ có hoa xinh xinh rồi chụp hình cho bé.\nNghĩ tới thôi là anh thấy vui ùi :>>' },
        // ---- Mùa 4 · Mùa Nắng Ấm (từ 06/03/2027) ----
        { from: '2027-03-08', title: 'Mùng 8 tháng 3 :heart-gold:', body: 'Ngày của phụ nữ nè!\nCảm ơn bé vì đã là cô gái dịu dàng, mạnh mẽ\nvà dễ thương nhất mà anh từng biết.' },
        { title: 'Tin nhắn của bé :sparkles:', body: 'Có những hôm anh đang làm việc mệt,\nchỉ cần thấy bé nhắn tin thôi là anh thấy vui hơn hẳn á.\nNhớ bé quá chời :>>' },
        { title: 'Chở bé đi chơi :heart:', body: 'Anh muốn chở bé đi một vòng thành phố,\nhong cần đi đâu xa,\nchỉ cần bé ngồi sau ôm anh là đủ gòi.' },
        { title: 'Bé giỏi lắm :stars:', body: 'Anh biết dạo này bé bận nhiều chuyện lắm.\nBé đã cố gắng rất nhiều gòi đó,\nanh tự hào về bé lắm luôn.' },
        { title: 'Chín tháng :heart-sparkle:', body: '9 tháng ùi nàaa,\ncòn 3 tháng nữa là tụi mình yêu nhau được một năm lunnn.\nNhanh ghê á bé.' },
        { title: 'Ngủ ngon :moon:', body: 'Tối nay bé nhớ ngủ sớm nha.\nAnh hong ở bên cạnh được thì gửi vô giấc mơ của bé\nmột cái ôm thiệt chặt nè.' },
        // ---- Mùa 5 · Mùa Trái Ngọt (từ 06/04/2027) ----
        { title: 'Trái ngọt :heart:', body: 'Người ta nói trồng cây lâu thì mới có trái ngọt.\nTụi mình chăm nhau mười tháng gòi,\nngọt nhiều lắm gòi á bé.' },
        { title: 'Hiểu nhau thêm :hearts:', body: 'Có những hôm tụi mình hong hiểu nhau, làm nhau buồn nữa.\nNhma anh vẫn mong tụi mình sẽ hiểu nhau thêm một xíu\nvà biết cách thương nhau hơn á.' },
        { title: 'Mưa đầu mùa :sparkles:', body: 'Mưa đầu mùa mát rượi,\nanh muốn cùng bé ngồi nghe mưa,\nuống ly trà, kể chuyện linh tinh tới tối.' },
        { title: 'Nụ cười :heart-gold:', body: 'Hôm nào anh mệt, anh mở hình bé ra coi.\nBé cười một cái là anh sạc đầy pin liền,\nbé là cục sạc dự phòng của anh đó.' },
        { title: 'Mười tháng :heart-sparkle:', body: 'Kỷ niệm 10 tháng yêu công chúa nàaa.\nAnh vẫn còn muốn dẫn công chúa đi chơi nhiều nhiều lắm :>>' },
        { title: 'Mai sau :stars:', body: 'Anh hay nghĩ về mai sau,\nmà mai sau nào anh nghĩ tới cũng có bé trong đó.\nChắc tại bé là tương lai của anh gòi.' },
        // ---- Mùa 6 · Mùa Hè Oải Hương (từ 06/05/2027) ----
        { title: 'Đầu hè :sparkles:', body: 'Trời nóng quá chời ùi, bé nhớ uống nước nhiều nhiều nha.\nHôm nào mình đi ăn kem i :3' },
        { title: 'Ngắm sao :stars:', body: 'Tối nay trời nhiều sao lắm.\nAnh đếm hoài hong hết,\ny như mấy lý do anh thương bé vậy đó.' },
        { title: 'Oải hương :heart:', body: 'Người ta nói hoa oải hương là lời hứa chờ đợi.\nAnh hứa nè: dù bao lâu,\nanh vẫn chờ, vẫn thương, vẫn ở đây.' },
        { title: 'Mười một tháng :heart-sparkle:', body: 'Còn đúng một tháng nữa là tròn một năm tụi mình yêu nhau ùi.\nAnh cũng đang háo hức lắm á :>>' },
        { title: 'Cảm ơn :heart-gold:', body: 'Cảm ơn bé vì đã ghé cái nông trại nhỏ anh làm nhaaa.\nHong cần phải trồng được thiệt nhiều cây đâu,\nchỉ cần bé thấy vui khi chơi là anh vui ùi.' },
        { title: 'Sắp một năm :hearts:', body: 'Sắp tròn một năm gòi bé ơi.\nMột năm nghe thì dài, mà sao anh thấy nhanh quá,\nchắc tại ở cạnh bé vui quá trời.' },
    ],
    // Từ mùa 2: tưới đủ vài ngày mới ra một trái tim
    drops: (n: number, need: number) => `Cây uống nước ngon lành! Tưới thêm [[${need - n} ngày]] nữa là ra trái tim mới nha :heart:`,
    waitSeason: 'Trái tim của mùa này hái hết gòi, mùng 6 tới có thêm nha :heart-gold:',
    // Sau khi đủ 6 trái tim: mỗi ngày tưới cây được thưởng 1 tim và một câu nhắn nhỏ
    daily: [
        'Hôm nay anh cũng thương bé nè :heart:',
        'Bé tưới cây chăm ghê, thưởng bé một tim nha :>>',
        'Cây khen bé dễ thương đó, anh nghe thấy rõ luôn :3',
        'Một ngày nữa bên bé, cảm ơn bé nha :heart-gold:',
        'Hoa nở đẹp quá, mà vẫn thua bé xíu :>',
    ],
    dailyTitle: 'Cây Thương Thương :heart-sparkle:',
};

// ---------------- Hộp thư (thư anh gửi theo cột mốc) ----------------
export const MAIL = {
    title: 'Hộp thư',
    from: 'Từ anh Hậu',
    unread: 'Mới',
    empty: 'Chưa có thư nào nè.',
    locked: 'Thư bí mật',
    lockedHint: (when: string) => `Mở khi ${when}`,
    lockedSoft: 'Một lá thư đang đợi bé, tới lúc sẽ tự mở nha',
    tabs: { letters: 'Thư', hearts: 'Trái tim', bottles: 'Chai thư' },
    heartsEmpty: 'Chưa hái trái tim nào nè. Tưới Cây Thương Thương là có nha :heart:',
    heartsLocked: (n: number) => `Còn ${n} trái tim chưa nở`,
    bottlesEmpty: 'Chưa vớt được chai thư nào. Câu cá ở ao sen thỉnh thoảng có nha :envelope:',
    replay: 'Xem lại lúc cây nở hoa',
    bottle: (n: number) => `Chai thư số ${n}`,
    button: 'Bé đọc xong ùi :heart-gold:',
};

// Gợi ý cách mở từng lá thư (hiện trong hộp thư khi thư còn khoá).
// null = không ghi điều kiện (thư theo cột mốc cày cuốc: cấp cao, số ngày ghé...) → hiện "Một lá thư đang đợi bé" cho nhẹ nhàng.
export const LETTER_HINTS: Record<LetterId, string | null> = {
    intro: 'bé nhận nông trại',
    firstHarvest: 'bé thu hoạch lần đầu',
    firstOrder: 'bé giao đơn hàng đầu tiên',
    level3: 'lên cấp 3',
    firstAnimal: 'có bạn thú đầu tiên',
    level5: 'lên cấp 5',
    night: 'bé ghé nông trại lúc khuya',
    level7: 'lên cấp 7',
    rose: 'bé hái được hoa hồng',
    allPlots: null,
    level10: null,
    tree6: 'hái đủ 6 trái tim',
    season2: 'tới mùng 6 tháng 1',
    level15: null,
    season3: 'tới mùng 6 tháng 2',
    visit30: null,
    season4: 'tới mùng 6 tháng 3',
    level20: null,
    season5: 'tới mùng 6 tháng 4',
    collector: null,
    visit100: null,
    season6: 'tới mùng 6 tháng 5',
    level30: null,
    tree36: null,
    year1: 'tới ngày 06/06/2027',
};

export const LETTERS: Record<LetterId, { title: string; body: string }> = {
    intro: {
        title: 'Thư tròn 6 tháng',
        body: 'Hôm nay là [[{date}]], tròn [[6 tháng]] tụi mình yêu nhau ùi nàaa.\n\nAnh muốn làm một cái gì đó đặc biệt cho bé, một cái gì đó mà sau này bé vẫn có thể mở ra chơi mỗi khi bé muốn.\n\nNên anh làm cho bé một cái nông trại nhỏ nè, có cây cối, có mấy bạn động vật xinh xinh, có cả những lời anh muốn nói với bé mà anh giấu ở trong đây nữa :>>\n\nBé cứ từ từ khám phá nhaaa, hong cần phải vội đâu.\nMừng 6 tháng yêu nhau nha bé yêu của anh :heart-gold:',
    },
    firstHarvest: {
        title: 'Vụ mùa đầu tiên',
        body: 'Củ cải đầu tiên do chính tay bé trồng nè!\nNhìn nhỏ xíu vậy chứ là cả một mùa vụ đó nha.\nAnh mong mấy điều nhỏ xíu tụi mình làm cho nhau\ncũng lớn lên từng chút, từng chút như vậy.',
    },
    firstOrder: {
        title: 'Bé bán hàng giỏi ghê',
        body: 'Bác Gấu khen rau nhà bé ngon nhất xóm luôn á.\nAnh thì khen bé dễ thương nhất xóm,\nmà cái này khỏi ai khen anh cũng biết gòi :>>',
    },
    level3: {
        title: 'Cấp 3 gòi nè',
        body: 'Bé thấy hông, chăm một chút là mọi thứ lớn lên liền.\nTụi mình cũng vậy đó,\nmỗi ngày thương nhau thêm một chút là đủ để lớn lên cùng nhau gòi.',
    },
    firstAnimal: {
        title: 'Thành viên mới',
        body: 'Nông trại có bạn mới gòi!\nBé nhớ cho ăn đều đều nha,\ngiống anh vậy đó, cho ăn là ngoan liền à :3',
    },
    level5: {
        title: 'Góc vườn nhỏ',
        body: 'Cấp 5 gòi! Nông trại càng ngày càng giống nhà của tụi mình.\nSau này có nhà thiệt, anh muốn có một góc vườn nhỏ,\nđể bé trồng hoa còn anh ngồi ngắm bé :>>',
    },
    night: {
        title: 'Khuya gòi nè',
        body: 'Khuya vậy mà bé còn ghé thăm vườn hả?\nCây ngủ gòi, gà cũng ngủ gòi,\nbé cũng đi ngủ sớm đi nha, mai anh đợi bé nè :moon:',
    },
    level7: {
        title: 'Bảy ngày một tuần',
        body: 'Cấp 7 gòi đó bé. Bảy ngày trong tuần,\nngày nào anh cũng muốn được nghe bé kể chuyện,\nchuyện vui chuyện buồn gì anh cũng muốn nghe hết.',
    },
    rose: {
        title: 'Bông hồng đầu tiên',
        body: 'Bé tự trồng được hoa hồng luôn gòi.\nNgoài đời anh sẽ tặng bé hoa thiệt,\nnhưng bông này là bé tự trồng, nên đặc biệt hơn nữa :heart-gold:',
    },
    allPlots: {
        title: 'Kín đất gòi nè',
        body: '16 ô đất, ô nào cũng có dấu tay của bé.\nCảm ơn bé đã chăm chút nơi này,\ny như cách bé chăm chút cho tụi mình.',
    },
    level10: {
        title: 'Cấp 10 lunnn',
        body: 'Bé lên cấp 10 lunnn, giỏi quá chời á :>>\n\nThiệt ra anh biết đôi lúc anh vẫn còn vụng về lắm, có nhiều thứ anh nghĩ là mình đã làm tốt rồi, nhma lại chưa thực sự tốt như anh nghĩ.\n\nAnh cũng muốn mình ngày càng hiểu bé hơn, để có thể thương bé theo cách mà bé cảm nhận được á.',
    },
    tree6: {
        title: 'Cây Thương Thương nở hoa :heart-sparkle:',
        body: 'Tadaaaa, Cây Thương Thương của bé nở hoa ùi nà :heart-sparkle:\n\nHong biết trong 6 trái tim vừa rồi có cái nào làm bé cười hong ta :>>\nAnh vẫn còn giấu nhiều thứ trong cái nông trại này lắm, nhma anh muốn để dành cho bé từ từ khám phá.\n\nAnh vẫn còn muốn làm thêm nhiều thứ xinh xinh cho bé nữa.\nThương [[bé Trăm]] của anh nhiều lắm lunnn :heart-gold:',
    },
    season2: {
        title: 'Bảy tháng · Mùa Hoa Tết',
        body: 'Tròn [[7 tháng]] gòi nè bé!\nNông trại mình bắt đầu chuẩn bị Tết đó,\nanh gửi bé hạt [[cúc vàng]] với một [[chậu mai]] trong cửa hàng.\nNăm mới này, mình đón Tết chung nha :heart-gold:',
    },
    season3: {
        title: 'Tám tháng · Mùa Xuân Hồng',
        body: 'Tròn [[8 tháng]], mà còn trùng [[mùng 1 Tết]] nữa!\nChúc bé năm mới thiệt nhiều sức khoẻ, thiệt nhiều niềm vui,\nvà năm nào cũng có anh bên cạnh.\nXuân này anh gửi bé hạt [[tulip]] nè :heart:',
    },
    season4: {
        title: 'Chín tháng · Mùa Nắng Ấm',
        body: 'Tròn [[9 tháng]] gòi đó.\nNắng tháng Ba ấm áp, y như những ngày có bé.\nAnh gửi bé hạt [[việt quất]], trái nhỏ xíu mà ngọt lịm,\ngiống mấy điều nhỏ xíu bé làm cho anh vậy :sparkles:',
    },
    season5: {
        title: 'Mười tháng · Mùa Trái Ngọt',
        body: 'Tròn [[10 tháng]] nè bé!\nCây lớn, trái ngọt, mà tụi mình cũng lớn lên cùng nhau nữa.\nMùa này có [[dứa]] với [[võng đung đưa]],\ntrưa nào mệt thì ra võng nằm nghỉ nha :heart-gold:',
    },
    season6: {
        title: 'Mười một tháng · Mùa Hè Oải Hương',
        body: 'Tròn [[11 tháng]] gòi, chỉ còn một tháng nữa là tròn một năm!\nAnh gửi bé hạt [[oải hương]] và một [[kính ngắm sao]].\nTối nào rảnh, mình cùng ngắm sao nha,\nnhư hồi tụi mình bắt sao cho Kabigon đó :stars:',
    },
    year1: {
        title: 'Tròn một năm :heart-sparkle:',
        body: 'Hôm nay là [[06/06/2027]], tròn [[một năm]] anh được thương bé.\nTừ mảnh đất 6 ô nhỏ xíu, giờ thành cả một nông trại,\ny như tụi mình, từ hai người lạ thành người thương nhất của nhau.\nCảm ơn bé vì một năm này.\nNăm sau, năm sau nữa, anh vẫn muốn trồng cây cùng bé.\n\nThương bé nhiều lắm, [[bé Trăm]] :heart-gold:',
    },
    level15: {
        title: 'Cấp 15 gòi đó',
        body: 'Bé biết hong, mỗi lần thấy bé lên cấp,\nanh vui y như chính anh được lên cấp vậy :>>\nAnh cũng muốn được nghe bé kể mấy chuyện nhỏ nhỏ trong ngày nữa á.',
    },
    level20: {
        title: 'Hai mươi',
        body: 'Cấp 20 lunnn! Bé kiên nhẫn quá trời.\nAnh học được từ bé nhiều lắm đó,\nhọc cách chăm chút, học cách chờ đợi, học cách thương.',
    },
    level30: {
        title: 'Cấp 30 · Bà chủ nông trại',
        body: 'Ba mươi cấp, chắc bé tưới cây cả ngàn lần gòi.\nCảm ơn bé đã chăm nông trại này kỹ như vậy,\nnơi này là món quà anh tặng, mà bé biến nó thành nhà :heart-gold:',
    },
    visit30: {
        title: 'Ba mươi ngày',
        body: 'Bé đã ghé nông trại [[30 ngày]] gòi đó!\nMỗi lần bé ghé, cây cối vui, Gà Bông vui,\nmà vui nhất là anh nè :>>',
    },
    visit100: {
        title: 'Một trăm ngày',
        body: '[[100 ngày]] ghé thăm nông trại!\nTrăm ngày, đúng tên bé luôn á, [[Trăm]].\nMột trăm lần ghé là một trăm lần anh thấy mình may mắn :heart:',
    },
    collector: {
        title: 'Đủ bộ gòi nè',
        body: 'Bé đã trồng đủ [[mọi loại cây]] trong nông trại!\nTừ củ cải đầu tiên tới oải hương cuối cùng,\nmỗi loại cây là một mùa tụi mình đã đi qua cùng nhau.',
    },
    tree36: {
        title: 'Ba mươi sáu trái tim :heart-sparkle:',
        body: 'Bé đã hái đủ [[36 trái tim]] trên Cây Thương Thương gòi.\nBa mươi sáu lời anh muốn nói, mà thật ra còn thiếu nhiều lắm,\nphần còn lại anh để dành nói với bé mỗi ngày nha :heart-gold:',
    },
};

// ---------------- 6 mùa (theo lịch thật, xem seasons.ts) ----------------
export const SEASON_TEXT: Record<SeasonId, { name: string; short: string; intro: string }> = {
    winter: {
        name: 'Mùa Đông Ấm', short: 'Đông',
        intro: 'Trời se se lạnh gòi, mà nông trại mình vẫn ấm áp lắm nè.\nMùa này có [[bắp cải]] và [[cây thông Noel]] trong cửa hàng.\nGiáng sinh này anh chỉ muốn ở cạnh bé thôi :heart:',
    },
    tet: {
        name: 'Mùa Hoa Tết', short: 'Tết',
        intro: 'Sắp Tết gòi bé ơi! Mùa này mở hạt [[cúc vàng]] và [[chậu mai vàng]].\nKhách trong xóm ai cũng muốn mua hoa chưng Tết đó,\ntrồng nhiều nhiều nha :sparkles:',
    },
    spring: {
        name: 'Mùa Xuân Hồng', short: 'Xuân',
        intro: 'Chúc mừng năm mới! Mùng 1 Tết năm nay trùng đúng mùng 6 luôn á.\nMùa này có [[tulip]] và [[chùm bóng bay]] trái tim cho Valentine,\nhoa đào bay khắp vườn luôn nè :heart-sparkle:',
    },
    sunny: {
        name: 'Mùa Nắng Ấm', short: 'Nắng',
        intro: 'Nắng tháng Ba ấm áp gòi.\nMùa này có [[việt quất]] (hái được 3 vụ!) và [[xe đạp chở hoa]].\nMùng 8/3 anh tặng bé thiệt nhiều hoa nha :heart-gold:',
    },
    fruit: {
        name: 'Mùa Trái Ngọt', short: 'Trái',
        intro: 'Tới mùa trái ngọt gòi! Mùa này có [[dứa]], lớn lâu mà bán được giá lắm,\nvới một cái [[võng]] để bé nằm nghỉ trưa.\nTrồng trước khi đi ngủ, sáng ra là có dứa nha :sparkles:',
    },
    summer: {
        name: 'Mùa Hè Oải Hương', short: 'Hè',
        intro: 'Mùa cuối cùng trước khi tròn một năm nè!\nCó [[oải hương]] tím mộng mơ và [[kính ngắm sao]].\nMùng 6 tháng 6 tới, anh có lá thư đặc biệt cho bé đó :stars:',
    },
};

export const SEASON_UI = {
    eyebrow: (n: number) => `Mùa ${n} / 6`,
    newSeason: 'Mùa mới tới gòi!',
    unlocks: 'Mới mở nè',
    button: 'Đi trồng thuiii!',
    dayOf: (d: number, len: number) => `Ngày ${d}/${len}`,
    nextIn: (n: number) => (n <= 1 ? 'Mùa sau mở ngày mai' : `Mùa sau mở sau ${n} ngày`),
    yearIn: (n: number) => (n <= 1 ? 'Mai là tròn một năm!' : `Còn ${n} ngày nữa là tròn một năm`),
    yearDone: 'Đã tròn một năm :heart-gold:',
    opensOn: (date: string) => `Mở ngày ${date}`,
    goal: (crop: string, n: number) => `Thu hoạch ${n} ${crop}`,
    claim: 'Nhận thưởng',
    claimed: 'Đã nhận',
    farmDay: (n: number) => `Ngày thứ ${n} ở nông trại`,
    hearts: '+6 trái tim mới · tưới 3 ngày ra 1 trái',
};

// ---------------- Sổ tay: nhiệm vụ hằng ngày · mùa · bộ sưu tập ----------------
export const BOOK = {
    title: 'Sổ tay nông trại',
    tabs: { today: 'Hôm nay', seasons: 'Sáu mùa', collection: 'Bộ sưu tập', code: 'Mã quà' },
    tasksTitle: 'Nhiệm vụ hôm nay',
    tasksHint: 'Mỗi ngày có 3 nhiệm vụ mới, làm xong nhận quà nha',
    claim: 'Nhận',
    claimed: 'Đã nhận',
    bonus: 'Làm xong cả 3 nhiệm vụ',
    bonusClaim: 'Mở hộp quà',
    streakTitle: 'Quà ghé thăm',
    streakHint: 'Mỗi lần ghé (ngày nào cũng được, bỏ vài hôm cũng hong sao) là có quà, cứ 7 lần ghé có quà to',
    visits: (n: number) => `Tổng cộng ${n} ngày ghé thăm`,
    day: (n: number) => `Lần ${n}`,
    collectionHint: 'Thu hoạch đủ số lượng mỗi loại để nhận tim',
    medal: (n: number) => `Mốc ${n}`,
    notYet: 'Chưa trồng',
    notYetItem: 'Chưa có',
};

// ---------------- Sổ tay: nhập mã quà ----------------
export const FARM_VISIT = {
    tab: 'Ghé thăm',
    shareTitle: 'Mời anh ghé nông trại',
    shareHint: 'Tải tệp rồi gửi cho anh. Tệp có cảnh nông trại lúc này và lời nhờ bé viết bên dưới.',
    note: 'Bé muốn nhờ anh điều gì?',
    download: 'Tải tệp ghé thăm',
    title: 'Ghé thăm nông trại',
    giverTitle: (name: string) => `Góc của ${name}`,
    file: 'Mở tệp ghé thăm',
    prompt: 'Chọn tệp ghé thăm mà bé gửi để đọc lời nhờ và đi dạo quanh nông trại.',
    reading: 'Đang mở tệp…',
    invalidFile: 'Không mở được tệp này. Hãy chọn đúng tệp ghé thăm được tải từ Sổ tay.',
    loading: 'Đang mở cổng nông trại…',
    loadFailed: 'Chưa tải được hình nông trại.',
    retry: 'Thử lại',
    date: (value: string) => `Bản chụp lúc ${value}`,
    request: 'Lời nhờ',
    emptyNote: 'Tệp này chưa có lời nhờ.',
    controls: 'Kéo nền hoặc dùng phím mũi tên để đi dạo.',
    close: 'Rời nông trại',
    invite: 'Mời anh ghé thăm',
    inviteHint: 'Sau khi bé mời, anh có thể xem bản chụp nông trại cả khi bé đã thoát game.',
    invited: 'Anh có thể ghé bất cứ lúc nào, kể cả khi bé đã thoát game.',
    waitingInvite: 'Khi bé gửi lời mời trong Sổ tay, anh có thể ghé bất cứ lúc nào.',
    openOnline: 'Ghé nông trại của bé',
    onlineBusy: 'Đang mở nông trại…',
    onlineFailed: 'Chưa mở được nông trại. Anh thử lại nhé.',
    checkFailed: 'Chưa kết nối được tính năng ghé thăm.',
    loadingRequests: 'Đang tải lời nhờ…',
    askGift: 'Nhờ anh gửi quà',
    pickGift: 'Món quà',
    requests: 'Lời nhờ tặng quà',
    noRequests: 'Chưa có lời nhờ tặng quà nào.',
    waitingGift: 'Đang chờ quà',
    sentGift: 'Đã gửi quà',
    receivedGift: 'Bé đã nhận quà',
    sendGift: 'Gửi quà',
    sendGiftLabel: (gift: string) => `Gửi quà ${gift}`,
    requested: 'Đã gửi lời nhờ cho anh.',
    gifts: {
        coins: (n: number) => `${n} xu`,
        hearts: (n: number) => `${n} tim`,
        fertilizer: (n: number) => `${n} túi phân bón`,
        seeds: (n: number, crop: string) => `${n} hạt ${crop.toLocaleLowerCase('vi-VN')}`,
    },
};

export const GIFT_CODE = {
    title: 'Nhập mã quà',
    hint: 'Có mã quà thì gõ vô đây nha, mỗi mã nhận được một lần thôi',
    placeholder: 'Gõ mã quà...',
    redeem: 'Đổi quà',
    checking: 'Đang mở...',
    bad: 'Mã này hong đúng gòi, bé xem lại nha',
    used: 'Mã này bé đổi gòi nè',
    noCrypto: 'Trình duyệt này chưa mở mã được, bé thử mở lại trang nha',
    done: 'Mở quà thành công gòi! :sparkles:',
    redeemed: (n: number) => `Đã đổi ${n} mã quà`,
    offline: 'Chưa kiểm tra được mã, bé xem lại mạng rồi thử lại nha',
    noteTitle: 'Anh gửi kèm lời nhắn nè :heart:',
    noteOk: 'Cảm ơn anh!',
};

// Anh tạo mã quà online (chỉ tài khoản giver thấy, trong Sổ tay › Mã quà)
export const GIFT_MAKER = {
    title: 'Tạo mã cho bé',
    hint: 'Gõ mã rồi chọn quà. Bé nhập đúng mã ở Sổ tay là nhận được liền, mỗi mã một lần.',
    code: 'Mã quà',
    random: 'Ngẫu nhiên',
    coins: 'Xu',
    hearts: 'Tim',
    fertilizer: 'Phân bón',
    seeds: 'Hạt giống',
    note: 'Lời nhắn (bé thấy khi mở quà)',
    create: 'Tạo mã',
    creating: 'Đang tạo...',
    created: (code: string) => `Đã tạo mã ${code}, gửi cho bé nha`,
    copy: 'Sao chép',
    copied: 'Đã sao chép mã',
    empty: 'Chọn ít nhất một món quà nha',
    badCode: 'Mã cần có chữ hoặc số',
    exists: 'Mã này có rồi, chọn mã khác nha',
    failed: 'Chưa tạo được mã, thử lại sau nha',
    listTitle: 'Mã đã tạo',
    listEmpty: 'Chưa tạo mã nào.',
    listFailed: 'Chưa tải được danh sách mã.',
    unused: 'Chưa dùng',
    usedAt: (date: string) => `Bé nhận ${date}`,
    remove: 'Xoá',
    removeConfirm: 'Xoá mã chưa dùng này?',
    offline: 'Cần đăng nhập tài khoản để tạo mã.',
};

export const TASK_TEXT: Record<TaskKind, (n: number, crop: string) => string> = {
    harvest: (n) => `Thu hoạch ${n} lần`,
    plant: (n) => `Gieo ${n} ô hạt giống`,
    order: (n) => `Giao ${n} đơn hàng`,
    water: (n) => `Tưới nước ${n} lần`,
    clean: (n) => `Nhổ cỏ, bắt sâu ${n} lần`,
    feed: (n) => `Cho thú ăn ${n} lần`,
    butterfly: (n) => `Bắt ${n} con bướm`,
    season: (n, crop) => `Thu hoạch ${crop} ${n} lần`,
    fish: (n) => `Câu cá ${n} lần ở ao sen`,
};

export const CHECKIN = {
    title: 'Quà cho bé nèee!',
    body: (visits: number) => (visits <= 1 ? 'Bé ghé nông trại hôm nay, anh vui lắm á :heart:' : `Lần ghé thứ [[${visits}]] nè, có quà nhỏ cho bé :sparkles:`),
    button: 'Nhận quà',
    today: 'Hôm nay',
};

// ---------------- Bấm vào các bạn trong nông trại ----------------
export const MASCOT_TIPS = [
    'Giữ chuột hoặc chạm giữ rồi [[kéo qua nhiều ô]] để làm một lúc nha!',
    'Ô đất khô thì tưới nước nha, để khô tới lúc hái là bị hụt nông sản đó :sparkles:',
    'Giao [[đơn hàng]] được nhiều xu hơn bán ở kho nè',
    '[[Bướm vàng]] bay qua thì bấm vào bắt nha, có quà đó!',
    'Hôm nào ghé thì tưới [[Cây Thương Thương]] một cái nha :heart:',
    'Bấm phím [[1 – 6]] để đổi công cụ cho lẹ nè',
    'Lăn chuột hoặc chụm hai ngón để phóng to thu nhỏ nha',
    'Cỏ với sâu làm mất nông sản đó, nhổ bỏ liền nha!',
    'Mở [[Sổ tay]] xem nhiệm vụ hôm nay nè, làm xong có quà đó!',
    'Cây của mùa lớn lâu lắm, [[gieo trước khi đi ngủ]] là sáng ra thu hoạch nha',
    'Lần đầu ghé trong ngày là có [[quà ghé thăm]], bỏ vài hôm cũng hong mất gì đâu nha',
    'Mùng 6 mỗi tháng là [[mùa mới]] mở á, có cây mới, đồ mới với thư mới nữa',
];
export const CORGI_LINES = ['Gâu gâu! Bé Corgi thương bé Trăm nè :heart:', 'Gâu! Nay có bánh mới hong bé? :3', 'Bé Corgi canh vườn giùm bé nha :>>'];
// Bé Corgi (thú cưng ở nhà chó): phản ứng khi chạm / xoa / cho ăn
export const CORGI_TEXT = {
    roll: ['Lăn một vòng nè! Corgi giỏi hong? :3', 'Ui chóng mặt quá, gâu~ :>>'],
    wake: ['Zzz... ủa bé hả... Corgi ngủ xíu nữa nha... Zzz', 'Corgi hé mắt nhìn bé một cái rồi ngủ tiếp :3'],
    pet: ['Corgi lim dim, thích được bé xoa đầu lắm á :heart:', 'Xoa nữa đi bé, Corgi sướng rung đuôi luôn nè :>>'],
    feed: (item: string) => `Cho Corgi ăn ${item}`,
    fed: ['Măm măm! Corgi cảm ơn bé nha :heart:', 'Ngon quá trời! Corgi thương bé nhất :heart-gold:'],
    full: 'Hôm nay Corgi ăn no rồi, mai bé cho ăn tiếp nha :3',
};
export const KABIGON_LINES = ['Kabigon đang ngủ trưa... Zzz :moon:', 'Zzz... Kabigon mơ thấy dưa hấu... Zzz', 'Suỵt, Kabigon ngủ ngon quá nè :3'];
export const HOUSE_LINE = 'Nhà của bé nè! Thư anh gửi nằm trong hộp thư đó :envelope:';

// ---------------- Linh tinh ----------------
export const BUTTERFLY = { coins: (n: number) => `+${n} xu`, heart: '+1 tim' };
export const NIGHT_BUG_NAME: Record<NightBugId, string> = { firefly: 'Đom đóm', luna: 'Bướm trăng', rosy: 'Bướm hồng', star: 'Bướm sao' };
export const DECOR_LINES: Partial<Record<string, string[]>> = {
    xmas: ['Giáng sinh an lành nha bé :sparkles:', 'Ông già Noel nói năm nay bé ngoan nhất xóm đó'],
    mai: ['Mai nở vàng rực luôn, Tết tới gòi :heart-gold:', 'Chúc bé năm mới thiệt nhiều niềm vui, khỏe mạnh,\năn ngon ngủ ngon nhaaa :>>'],
    balloons: ['Bóng bay trái tim, bay lên tới chỗ anh luôn nè :heart:', 'Valentine zui zẻ nha bé!'],
    bike: ['Leng keng! Lên xe anh chở đi hái hoa nè', 'Giỏ xe đầy hoa, mà bé vẫn là bông đẹp nhất'],
    hammock: ['Nằm võng nghe gió, mát rượi luôn :3', 'Đung đưa đung đưa... buồn ngủ quá Zzz'],
    telescope: ['Sao nào sáng nhất? Sao tên Trăm đó :stars:', 'Nhìn thấy cả chòm sao mang tên bé luôn nè'],
};

export const OBJECTS = { house: 'Nhà của bé', barn: 'Nhà kho', board: 'Bảng đơn hàng', shop: 'Cửa hàng', mailbox: 'Hộp thư', tree: TREE_TEXT.name, coop: 'Chuồng gà', teaShop: SHOP.teaShop.name };

// ---------------- Thời tiết trong ngày ----------------
export const WEATHER_TEXT: Record<DayWeather, { name: string; tip: string }> = {
    sunny: { name: 'Nắng đẹp', tip: 'Trời nắng đẹp, nhớ tưới cây nha' },
    cloudy: { name: 'Nhiều mây', tip: 'Trời râm mát, đi dạo vườn thích ghê' },
    rain: { name: 'Mưa nhẹ', tip: 'Trời mưa tự tưới cả ruộng gòi, khỏi tưới nha :sparkles:' },
};

// ---------------- Bảng "Hôm nay" (việc nên làm mỗi lần ghé) ----------------
export const TODAY = {
    title: 'Hôm nay',
    allDone: 'Xong hết việc hôm nay gòi, bé giỏi quá :heart:',
    tree: 'Tưới Cây Thương Thương',
    heart: 'Hái trái tim trên cây',
    ripe: (n: number) => `Thu hoạch ${n} ô đã chín`,
    empty: (n: number) => `Gieo hạt ${n} ô còn trống`,
    chores: (n: number) => `Nhổ cỏ, bắt sâu ${n} ô`,
    animals: (n: number) => `Lấy quà của ${n} bạn thú`,
    hungry: (n: number) => `Cho ${n} bạn thú ăn`,
    orders: (n: number) => `Giao ${n} đơn hàng`,
    tasks: (d: number, n: number) => `Nhiệm vụ trong Sổ tay ${d}/${n}`,
    fish: (n: number) => `Câu cá (còn ${n} lần)`,
    mail: (n: number) => `Đọc ${n} lá thư mới`,
    market: (item: string) => `Chợ phiên: ${item} giá ×2`,
    nextVisit: (when: string) => `Cây chín lúc ${when} nà`,
};

// ---------------- Câu cá ----------------
export const FISH_TEXT = {
    title: 'Câu cá ở ao sen',
    hint: 'Đợi phao chìm rồi bấm [[Giật cần]] khi kim nằm trong vùng xanh nha!',
    cast: 'Thả câu',
    pull: 'Giật cần!',
    waiting: 'Đợi cá cắn câu...',
    bite: 'Cá cắn câu gòi!',
    left: (n: number) => `Còn ${n} lần câu hôm nay`,
    perfect: 'Chuẩn quá chời!',
    good: 'Được nè!',
    miss: 'Cá chạy mất tiêu gòi :<',
    nothing: 'Hông có gì hết, lần sau nha',
    got: (name: string) => `Câu được ${name}!`,
    bottleTitle: 'Vớt được chai thư :envelope:',
    done: 'Hôm nay câu đủ gòi, mai ghé ao tiếp nha',
    close: 'Xong',
};
// Lời nhắn trong chai thư (vớt ngẫu nhiên khi câu cá). Thêm bớt thoải mái.
export const BOTTLE_LINES = [
    'Ai vớt được chai này thì người đó là người anh thương nhất. Là bé đó :heart:',
    'Hôm nay bé ăn cơm chưa? Ăn no rồi mới câu cá tiếp nha :3',
    'Ủa, chai thư ở đâu ra z ta?\nHình như anh lén thả xuống ao cho bé á :>>',
    'Lời nhắn bí mật: anh nhớ bé :heart-gold:',
    'Nếu bé đang mệt thì nghỉ xíu nha, nông trại chờ bé được mà.',
    'Cá trong ao nhiều lắm, mà anh chỉ cần một bé Trăm thôi :>>',
    'Chai này chứa đầy thương thương, mở ra là bay ra hết đó :sparkles:',
    'Cuối tuần này mình đi đâu chơi hông bé?',
    'Hong biết hôm nay bé của anh có vui hong ta,\ngửi bé một cái ôm trước nàaa :3',
    'Gửi bé của tương lai: anh vẫn thương bé như hôm nay nha.',
];

// ---------------- Tình thân với hàng xóm ----------------
export const FRIEND_TEXT = {
    tab: 'Hàng xóm',
    hint: 'Giao đơn cho ai thì thân với người đó hơn. Càng thân khách trả càng nhiều xu, mỗi mức thân có quà nữa.',
    levels: ['Mới quen', 'Người quen', 'Hàng xóm tốt', 'Bạn thân', 'Bạn chí cốt', 'Như người nhà'],
    progress: (n: number, next: number) => `${n}/${next} đơn`,
    max: 'Thân hết cỡ gòi',
    up: (name: string) => `${name} thân với bé hơn gòi!`,
    bonus: (pct: number) => `trả thêm ${pct}% xu`,
};
// Mỗi khách nói một câu khi lên mức thân (theo thứ tự mức 1 → 5)
export const FRIEND_LINES: Record<NpcId, string[]> = {
    bear: ['Rau nhà cháu ngon ghê, bác ghé hoài luôn!', 'Bác tặng cháu ít phân bón nè, trồng cho tốt nha.', 'Cháu với cậu Hậu đẹp đôi quá chừng!', 'Nồi súp nào của bác cũng có rau nhà cháu đó.', 'Từ giờ cháu là con cháu trong nhà bác luôn nha!'],
    rabbit: ['Cô Thỏ ghi tên bé vô sổ khách quen gòi nha!', 'Cà rốt nhà bé là ngon nhất xóm đó.', 'Cô Thỏ kể cả nhà nghe về bé hoài á.', 'Bé dễ thương y như mấy đứa nhỏ nhà cô.', 'Nhà cô Thỏ cũng là nhà của bé nha!'],
    cat: ['Meo~ Mèo Mun nhớ mặt bé gòi.', 'Meo meo, Mèo Mun cho bé vuốt lông nè.', 'Mèo Mun hứa không ăn vụng cá trong ao của bé nữa... chắc vậy.', 'Meo! Mèo Mun ngủ trưa trên ghế đôi được hông?', 'Mèo Mun là mèo của bé luôn gòi đó, meo~'],
    duck: ['Cạp cạp! Chị nhớ bé gòi nha.', 'Tiệm cơm chị đông khách nhờ rau nhà bé đó.', 'Chị Vịt Bầu kể bé nghe bí mật nè: cậu Hậu hay ngồi nhìn hình bé cười hoài.', 'Cạp! Bé là khách VIP của tiệm chị.', 'Cạp cạp! Hôm nào hai đứa ghé chơi với chị nha, chị có nhiều chuyện kể lắm á!'],
    corgi: ['Gâu! Bé Corgi vẫy đuôi chào bé nè!', 'Gâu gâu, bánh hôm nay làm bằng dâu nhà bé đó.', 'Bé Corgi canh vườn cho bé mỗi đêm luôn á.', 'Gâu! Corgi muốn được bé ôm một cái.', 'Bé Corgi thương bé Trăm nhất trên đời, gâu!'],
    kabigon: ['Zzz... Kabigon... nhớ bé gòi... Zzz', 'Kabigon thức dậy chỉ để ăn rau nhà bé thôi đó... Zzz', 'Zzz... Kabigon mơ thấy bé với anh Hậu nắm tay nhau... Zzz', 'Kabigon cho bé dựa vào bụng ngủ trưa nè... Zzz', 'Kabigon với bé là bạn thân nhất vũ trụ... Zzz'],
};

// ---------------- Phiếu hẹn hò (đổi xu lấy phiếu ngoài đời thật) ----------------
// Bé nhận phiếu trong game → chụp màn hình gửi anh → anh thực hiện ngoài đời. Sửa tên / mô tả tuỳ ý; số trái tim để mở: data.ts → VOUCHER_HEARTS.
export const VOUCHER_TEXT = {
    tab: 'Phiếu hẹn hò',
    hint: 'Mỗi trái tim bé hái trên Cây Thương Thương là gần thêm một phiếu. Nhận phiếu rồi chụp màn hình gửi anh nha, phiếu nào anh cũng giữ lời :heart:',
    buy: 'Nhận phiếu',
    needHearts: (n: number) => `Hái ${n} trái tim`,
    owned: 'Đã nhận · chụp màn hình gửi anh nha',
    used: 'Đã dùng',
    markUsed: 'Đánh dấu đã dùng',
    confirm: (title: string) => `Nhận phiếu [[${title}]] nha?`,
    yes: 'Nhận luôn!',
    no: 'Để sau',
    got: 'Phiếu của bé nè!',
    gotBody: (title: string) => `Bé đã nhận phiếu [[${title}]].\nChụp màn hình gửi anh để mình hẹn ngày dùng phiếu nhaaa :heart-gold:`,
    signed: 'Ký tên: anh Hậu',
    serial: (n: number) => `Phiếu số ${String(n).padStart(3, '0')}`,
};
export const VOUCHERS: Record<VoucherId, { title: string; desc: string }> = {
    tea: { title: 'Một ly trà sữa', desc: 'Size to, full topping, anh mua tới tận nơi' },
    massage: { title: '15 phút đấm lưng', desc: 'Anh đấm lưng bóp vai, bé chỉ cần nằm im' },
    movie: { title: 'Một buổi xem phim', desc: 'Bé chọn phim, anh lo vé với bắp nước' },
    cook: { title: 'Anh nấu một bữa', desc: 'Anh vào bếp, bé ngồi chờ ăn thôi' },
    dinner: { title: 'Bé chọn quán, anh bao', desc: 'Quán nào cũng được, ăn bao nhiêu cũng được' },
    obey: { title: 'Một ngày nghe lời bé', desc: 'Cả ngày bé nói gì anh làm nấy' },
    photo: { title: 'Đi chụp ảnh đôi', desc: 'Một buổi chụp hình thiệt đẹp cho hai đứa' },
    flowers: { title: 'Một bó hoa thật', desc: 'Hoa thật, giao tận tay, kèm thiệp viết tay' },
    park: { title: 'Một ngày đi chơi', desc: 'Khu vui chơi, công viên, chỗ nào bé thích' },
    surprise: { title: 'Một món quà bất ngờ', desc: 'Anh giữ bí mật, tới lúc mở mới biết' },
    trip: { title: 'Một chuyến đi xa', desc: 'Hai đứa xách balo đi đâu đó thiệt xa' },
};

// ---------------- Chợ phiên ----------------
export const MARKET_TEXT = { tag: 'Chợ phiên ×2', hint: (item: string) => `Hôm nay chợ phiên mua ${item} giá gấp đôi nè!` };

// ---------------- Trứng màu (bí mật nhỏ) — số lần chạm, giờ giấc: data.ts → SECRETS ----------------
export const SECRET_TEXT = {
    kabigon: 'Kabigon trở mình một cái... Zzz... mơ thấy bé Trăm nè :heart:',
    scarecrow: ['Bù nhìn nháy mắt với bé kìa! Suỵt, đừng nói ai nha :3', 'Bù nhìn xoay một vòng khoe đồ mới nè :sparkles:'],
    scarecrowSeason: { 0: 'Trời lạnh, bù nhìn đội mũ len cho ấm nè', 1: 'Bù nhìn cầm cành mai chúc Tết bé nè :heart-gold:' } as Partial<Record<number, string>>,
    windmill: 'Vù vù vù! Cối xay gió quay tít, gió thổi bay cánh hoa khắp vườn luôn :sparkles:',
    koi: 'Cá koi vẫy đuôi một cái, mặt ao gợn thành hình trái tim kìa :heart:',
    stars: {
        title: 'Chòm sao Trăm',
        body: 'Mấy ngôi sao xếp thành hình trái tim nè.\nAnh đặt tên cho nó là chòm sao Trăm đó :stars:',
        button: 'Ngắm thêm chút nữa',
        close: 'Đóng',
    },
    starsDay: 'Ban ngày đâu thấy sao, tối khuya bé nhìn thử coi :moon:',
    lanterns: '06:06! Dây đèn lồng sáng lên từng chiếc một, chào buổi sáng bé nha :sparkles:',
    tet: 'Giao thừa gòi! Pháo hoa bay đầy trời, Corgi cũng đội mũ lân chúc Tết bé nè :heart-gold:',
    tetCorgi: ['Gâu! Corgi múa lân chúc bé năm mới phát tài nè!', 'Tùng tùng xèng! Năm mới bé zui nhất nhà nha, gâu!'],
    rainCorgi: ['Hắt xì! Mưa lạnh quá, Corgi trốn trong nhà thôi :3', 'Hắt... xì! Corgi chờ tạnh mưa rồi ra chơi với bé nha'],
    belly: 'Corgi nằm ngửa đòi gãi bụng nè! Gãi gãi gãi... Corgi sướng rung chân luôn :heart:',
    cat: {
        trailTitle: 'Mèo Mun có bí mật nè',
        trail: 'Meo~ Bé cho Mèo Mun nhiều đồ ngon quá.\nĐi theo Mèo Mun, Mèo Mun chỉ chỗ này cho nha!',
        follow: 'Đi theo Mèo Mun',
        later: 'Để sau',
        stashTitle: 'Chỗ giấu đồ của Mèo Mun',
        stash: (hearts: number) => `Sau cối xay gió có một hộp quà nhỏ, dấu chân mèo lấm tấm xung quanh.\nTrong hộp có [[${hearts} trái tim]] Mèo Mun để dành tặng bé nè, meo~`,
        thanks: 'Cảm ơn Mèo Mun!',
        nap: ['Meo~ Mèo Mun ngủ trưa ở đây nha', 'Prrr... Mèo Mun canh chỗ bí mật nè', 'Meo! Bé ghé thăm Mèo Mun hả?'],
    },
    duck: [
        'Cạp! Bé hỏi hoài nên chị kể nè: tiệm chị có món "Cơm Bé Trăm", khách gọi nhiều nhất luôn!',
        'Suỵt... chị lỡ ăn vụng một trái dâu nhà bé, bé tha cho chị nha, cạp cạp :3',
        'Cạp~ Chị Vịt Bầu thấy bé chăm vườn giỏi quá, chị phong bé làm Đại sứ Rau Tươi của xóm luôn!',
    ],
};
