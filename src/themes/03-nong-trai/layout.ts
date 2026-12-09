import { GRID, PLOT_CELLS } from './data';

// Bố cục thế giới nông trại (pixel art nhìn từ trên xuống).
// Đơn vị thế giới = 1 điểm ảnh của sprite (ô gạch T = 16). Camera phóng số nguyên (×2..×6) cho pixel sắc nét.
// Bản đồ rộng hơn màn hình nhiều lần: kéo / phím mũi tên / WASD để đi xem các khu.
//
//   ┌──────────────── rừng cây viền ───────────────────────────────┐
//   │  chuồng chó   NHÀ  hộp thư  biển tên      bóng bay   CÂY THƯƠNG THƯƠNG  kính thiên văn
//   │  cây thông Noel           cây mai                        ghế · tiệm trà
//   │  CHUỒNG GÀ   bảng đơn  [   RUỘNG 4×4   ] bù nhìn    NHÀ KHO     cối xay gió
//   │  [ BÃI CHĂN THẢ ]           xe đạp      SẠP HÀNG             AO SEN
//   │  Kabigon                   cổng hoa                         võng
//   └──────────────────────────────────────────────────────────────┘

export const T = 16;
export const MAP = { w: 72 * T, h: 50 * T };
export const PLOT = 32; // một ô ruộng = 2×2 ô gạch

// Góc trên trái của ruộng 4×4
export const FIELD = { x: 28 * T, y: 15 * T };
export const FIELD_SIZE = GRID * PLOT;

// Tâm ô ruộng (cột, hàng)
export function tileCenter(col: number, row: number) {
    return { x: FIELD.x + col * PLOT + PLOT / 2, y: FIELD.y + row * PLOT + PLOT / 2 };
}
export const plotCenter = (i: number) => tileCenter(PLOT_CELLS[i][0], PLOT_CELLS[i][1]);
export const plotOrigin = (i: number) => ({ x: FIELD.x + PLOT_CELLS[i][0] * PLOT, y: FIELD.y + PLOT_CELLS[i][1] * PLOT });

const CELL_TO_PLOT = new Map(PLOT_CELLS.map(([c, r], i) => [r * GRID + c, i]));

// Điểm (x, y) thuộc ô ruộng nào (null nếu ngoài ruộng)
export function plotAt(x: number, y: number): number | null {
    const c = Math.floor((x - FIELD.x) / PLOT), r = Math.floor((y - FIELD.y) / PLOT);
    if (c < 0 || r < 0 || c >= GRID || r >= GRID) return null;
    return CELL_TO_PLOT.get(r * GRID + c) ?? null;
}

// Chỗ trồng cây trong một ô (so với góc trên trái ô; điểm chân cây). 4 cây = lưới 2×2 kín ô.
export const PLANT_SPOTS: Record<number, [number, number][]> = {
    1: [[16, 26]],
    2: [[8, 16], [24, 32]],
    3: [[8, 16], [24, 16], [16, 32]],
    4: [[8, 16], [24, 16], [8, 32], [24, 32]],
    5: [[8, 16], [24, 16], [8, 32], [24, 32]],
};
export const WEED_SPOTS: [number, number][] = [[6, 30], [26, 12], [20, 30]];

// Chỗ đặt nhà cửa & đồ trang trí: điểm chân vật (giữa cạnh dưới), đơn vị thế giới
const at = (tx: number, ty: number) => ({ x: tx * T, y: ty * T });
export const OBJ = {
    house: at(18, 10),
    mailbox: at(21.6, 10.2),
    sign: at(25, 12.6),
    tree: at(50, 10),
    barn: at(51, 22),
    board: at(24.5, 19),
    shop: at(41, 29),
    coop: at(11, 17.5),
    windmill: at(60, 20),
    pond: at(56, 34),
    scarecrow: at(38.2, 18.5),
    doghouse: at(9, 10.5),
    bench: at(46, 11.2),
    teaShop: at(53.7, 11.3),
    kabigon: at(13, 39),
    arch: at(34, 35.2),
    // đồ trang trí theo mùa
    xmas: at(14, 11.8),
    mai: at(29, 9),
    balloons: at(41, 9),
    bike: at(27, 30),
    hammock: at(64, 41),
    telescope: at(56, 9),
    // trứng màu: góc Mèo Mun giấu quà (sau cối xay gió, gần ao)
    catNook: at(66.5, 27.5),
} as const;
export type ObjKind = keyof typeof OBJ;

// Bãi chăn thả (hình chữ nhật có hàng rào): tâm + nửa rộng / nửa cao
export const PEN = { x: 13 * T, y: 25.5 * T, rx: 6 * T, ry: 4 * T };

// Đường đất (ô gạch): [x, y, rộng, cao]
export const PATHS: [number, number, number, number][] = [
    [33, 31, 2, 5], // cổng hoa → dưới ruộng
    [16, 23.5, 30, 2], // đường ngang dưới ruộng (tới bãi chăn thả, sạp hàng)
    [17, 10, 2, 14], // trước cửa nhà → xuống
    [17, 11.5, 36, 2], // nhà → Cây Thương Thương
    [44, 13, 2, 21], // dọc: tới nhà kho, sạp hàng, ao
    [44, 32, 8, 2], // → ao sen
];

// Chỗ camera lia tới (Hôm nay, hướng dẫn, mua đồ)
export const FOCUS = {
    home: { x: 30 * T, y: 16 * T },
    field: { x: FIELD.x + FIELD_SIZE / 2, y: FIELD.y + FIELD_SIZE / 2 },
    pen: { x: PEN.x, y: PEN.y - 8 },
    tree: { x: OBJ.tree.x, y: OBJ.tree.y - 36 },
    board: { x: OBJ.board.x + 40, y: OBJ.board.y - 10 },
} as const;

export const BOUNDS = { x: 0, y: 0, w: MAP.w, h: MAP.h };

// Dây đèn lồng: từ mái nhà tới Cây Thương Thương
export const LANTERN_LINE = { a: { x: OBJ.house.x + 30, y: OBJ.house.y - 38 }, b: { x: OBJ.tree.x - 22, y: OBJ.tree.y - 30 }, sag: 14, count: 12 };
