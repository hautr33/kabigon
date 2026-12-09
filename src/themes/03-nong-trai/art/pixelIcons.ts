// Icon pixel vẽ bằng lưới (mỗi ô = 1 điểm ảnh), xuất ra SVG nét sắc. Sinh từ lưới ký tự, sửa ở đây cho nhanh.
export type PixelArt = { w: number; h: number; p: [color: string, d: string][] };
export const PIXEL_ICONS = {
    pointer: {"w":12,"h":16,"p":[["#5b3f45","M0 0h1v1h-1zM0 1h2v1h-2zM0 2h1v1h-1zM2 2h1v1h-1zM0 3h1v1h-1zM3 3h1v1h-1zM0 4h1v1h-1zM4 4h1v1h-1zM0 5h1v1h-1zM5 5h1v1h-1zM0 6h1v1h-1zM6 6h1v1h-1zM0 7h1v1h-1zM7 7h1v1h-1zM0 8h1v1h-1zM8 8h1v1h-1zM0 9h1v1h-1zM6 9h4v1h-4zM0 10h1v1h-1zM3 10h1v1h-1zM6 10h1v1h-1zM0 11h1v1h-1zM2 11h1v1h-1zM4 11h1v1h-1zM7 11h1v1h-1zM0 12h2v1h-2zM4 12h1v1h-1zM7 12h1v1h-1zM0 13h1v1h-1zM5 13h1v1h-1zM8 13h1v1h-1zM5 14h1v1h-1zM8 14h1v1h-1zM6 15h2v1h-2z"],["#fffaf0","M1 2h1v1h-1zM1 3h2v1h-2zM1 4h3v1h-3zM1 5h4v1h-4zM1 6h5v1h-5zM1 7h6v1h-6zM1 8h7v1h-7zM1 9h3v1h-3zM5 9h1v1h-1zM1 10h2v1h-2zM5 10h1v1h-1zM1 11h1v1h-1zM6 11h1v1h-1zM5 12h2v1h-2zM6 13h2v1h-2zM6 14h2v1h-2z"],["#f4a0b5","M4 9h1v1h-1zM4 10h1v1h-1zM5 11h1v1h-1z"]]},
    coin: {"w":10,"h":10,"p":[["#5b3f45","M2 0h6v1h-6zM1 1h1v1h-1zM8 1h1v1h-1zM0 2h1v1h-1zM9 2h1v1h-1zM0 3h1v1h-1zM9 3h1v1h-1zM0 4h1v1h-1zM9 4h1v1h-1zM0 5h1v1h-1zM9 5h1v1h-1zM0 6h1v1h-1zM9 6h1v1h-1zM0 7h1v1h-1zM9 7h1v1h-1zM1 8h1v1h-1zM8 8h1v1h-1zM2 9h6v1h-6z"],["#ffd23f","M2 1h6v1h-6zM1 2h1v1h-1zM4 2h4v1h-4zM1 3h1v1h-1zM3 3h5v1h-5zM1 4h7v1h-7zM1 5h7v1h-7zM1 6h6v1h-6zM3 7h4v1h-4z"],["#fff6b0","M2 2h2v1h-2zM2 3h1v1h-1z"],["#e09a2b","M8 2h1v1h-1zM8 3h1v1h-1zM8 4h1v1h-1zM8 5h1v1h-1zM7 6h2v1h-2zM1 7h2v1h-2zM7 7h2v1h-2zM2 8h6v1h-6z"]]},
    heart: {"w":9,"h":9,"p":[["#5b3f45","M1 0h2v1h-2zM6 0h2v1h-2zM0 1h1v1h-1zM3 1h1v1h-1zM5 1h1v1h-1zM8 1h1v1h-1zM0 2h1v1h-1zM4 2h1v1h-1zM8 2h1v1h-1zM0 3h1v1h-1zM8 3h1v1h-1zM0 4h1v1h-1zM8 4h1v1h-1zM1 5h1v1h-1zM7 5h1v1h-1zM2 6h1v1h-1zM6 6h1v1h-1zM3 7h1v1h-1zM5 7h1v1h-1zM4 8h1v1h-1z"],["#ffd0dc","M1 1h1v1h-1zM1 2h1v1h-1z"],["#ff6b8b","M2 1h1v1h-1zM6 1h2v1h-2zM2 2h2v1h-2zM5 2h3v1h-3zM1 3h7v1h-7zM1 4h6v1h-6zM2 5h4v1h-4zM3 6h2v1h-2z"],["#d9466b","M7 4h1v1h-1zM6 5h1v1h-1zM5 6h1v1h-1zM4 7h1v1h-1z"]]},
    xp: {"w":11,"h":11,"p":[["#5b3f45","M5 0h1v1h-1zM4 1h1v1h-1zM6 1h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM0 3h4v1h-4zM7 3h4v1h-4zM0 4h1v1h-1zM10 4h1v1h-1zM1 5h1v1h-1zM9 5h1v1h-1zM2 6h1v1h-1zM8 6h1v1h-1zM2 7h1v1h-1zM8 7h1v1h-1zM1 8h1v1h-1zM5 8h1v1h-1zM9 8h1v1h-1zM1 9h1v1h-1zM4 9h1v1h-1zM6 9h1v1h-1zM9 9h1v1h-1zM1 10h3v1h-3zM7 10h3v1h-3z"],["#9be15d","M5 1h1v1h-1zM5 2h1v1h-1zM4 3h3v1h-3zM1 4h1v1h-1zM3 4h6v1h-6zM2 5h6v1h-6zM3 6h5v1h-5zM3 7h5v1h-5zM2 8h2v1h-2zM7 8h2v1h-2zM2 9h1v1h-1zM8 9h1v1h-1z"],["#d8f7b0","M2 4h1v1h-1z"],["#5fae3f","M9 4h1v1h-1zM8 5h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM3 9h1v1h-1zM7 9h1v1h-1z"]]},
    clock: {"w":9,"h":9,"p":[["#5b3f45","M2 0h5v1h-5zM1 1h1v1h-1zM7 1h1v1h-1zM0 2h1v1h-1zM4 2h1v1h-1zM8 2h1v1h-1zM0 3h1v1h-1zM4 3h1v1h-1zM8 3h1v1h-1zM0 4h1v1h-1zM4 4h3v1h-3zM8 4h1v1h-1zM0 5h1v1h-1zM8 5h1v1h-1zM0 6h1v1h-1zM8 6h1v1h-1zM1 7h1v1h-1zM7 7h1v1h-1zM2 8h5v1h-5z"],["#fffdf0","M2 1h5v1h-5zM1 2h3v1h-3zM5 2h3v1h-3zM1 3h3v1h-3zM5 3h3v1h-3zM1 4h3v1h-3zM7 4h1v1h-1zM1 5h7v1h-7zM1 6h7v1h-7zM2 7h5v1h-5z"]]},
    basket: {"w":16,"h":16,"p":[["#5b3f45","M5 1h6v1h-6zM4 2h1v1h-1zM11 2h1v1h-1zM3 3h1v1h-1zM5 3h1v1h-1zM10 3h1v1h-1zM12 3h1v1h-1zM3 4h2v1h-2zM6 4h3v1h-3zM11 4h2v1h-2zM2 5h4v1h-4zM9 5h1v1h-1zM11 5h3v1h-3zM1 6h1v1h-1zM5 6h1v1h-1zM9 6h1v1h-1zM13 6h2v1h-2zM1 7h1v1h-1zM8 7h2v1h-2zM12 7h1v1h-1zM14 7h1v1h-1zM1 8h1v1h-1zM14 8h1v1h-1zM2 9h1v1h-1zM13 9h1v1h-1zM2 10h1v1h-1zM13 10h1v1h-1zM2 11h1v1h-1zM13 11h1v1h-1zM3 12h1v1h-1zM12 12h1v1h-1zM3 13h1v1h-1zM12 13h1v1h-1zM4 14h8v1h-8z"],["#e8b77c","M5 2h2v1h-2zM9 2h2v1h-2zM4 3h1v1h-1zM11 3h1v1h-1zM2 7h4v1h-4zM13 7h1v1h-1zM3 9h1v1h-1zM5 9h1v1h-1zM7 9h1v1h-1zM9 9h1v1h-1zM11 9h1v1h-1zM3 11h1v1h-1zM5 11h1v1h-1zM7 11h1v1h-1zM9 11h1v1h-1zM11 11h1v1h-1z"],["#ff5a5a","M6 5h2v1h-2zM6 6h2v1h-2z"],["#c93a3a","M8 5h1v1h-1zM8 6h1v1h-1zM6 7h2v1h-2z"],["#ff9a3c","M10 5h1v1h-1zM10 6h3v1h-3zM10 7h2v1h-2z"],["#c98b52","M2 6h3v1h-3zM2 8h12v1h-12zM3 10h10v1h-10zM4 12h8v1h-8z"],["#9a6238","M4 9h1v1h-1zM6 9h1v1h-1zM8 9h1v1h-1zM10 9h1v1h-1zM12 9h1v1h-1zM4 11h1v1h-1zM6 11h1v1h-1zM8 11h1v1h-1zM10 11h1v1h-1zM12 11h1v1h-1zM4 13h8v1h-8z"]]},
    glove: {"w":16,"h":16,"p":[["#5b3f45","M6 1h2v1h-2zM5 2h1v1h-1zM7 2h1v1h-1zM9 2h2v1h-2zM2 3h2v1h-2zM5 3h1v1h-1zM7 3h2v1h-2zM10 3h1v1h-1zM1 4h1v1h-1zM3 4h1v1h-1zM5 4h1v1h-1zM7 4h2v1h-2zM10 4h3v1h-3zM1 5h1v1h-1zM3 5h1v1h-1zM5 5h1v1h-1zM7 5h2v1h-2zM10 5h1v1h-1zM12 5h1v1h-1zM1 6h1v1h-1zM4 6h2v1h-2zM7 6h2v1h-2zM10 6h1v1h-1zM12 6h1v1h-1zM1 7h1v1h-1zM5 7h1v1h-1zM13 7h1v1h-1zM1 8h1v1h-1zM13 8h3v1h-3zM1 9h1v1h-1zM12 9h1v1h-1zM15 9h1v1h-1zM2 10h1v1h-1zM14 10h1v1h-1zM2 11h1v1h-1zM13 11h1v1h-1zM2 12h11v1h-11zM2 13h1v1h-1zM12 13h1v1h-1zM2 14h1v1h-1zM13 14h1v1h-1zM3 15h9v1h-9z"],["#9be15d","M6 2h1v1h-1zM6 3h1v1h-1zM9 3h1v1h-1zM2 4h1v1h-1zM6 4h1v1h-1zM9 4h1v1h-1zM2 5h1v1h-1zM6 5h1v1h-1zM9 5h1v1h-1zM11 5h1v1h-1zM2 6h2v1h-2zM6 6h1v1h-1zM9 6h1v1h-1zM11 6h1v1h-1zM2 7h3v1h-3zM6 7h7v1h-7zM2 8h11v1h-11zM3 9h9v1h-9zM13 9h2v1h-2zM4 10h10v1h-10zM5 11h8v1h-8z"],["#5fae3f","M2 9h1v1h-1zM3 10h1v1h-1zM3 11h2v1h-2z"],["#ffd23f","M3 13h9v1h-9z"],["#e09a2b","M3 14h10v1h-10z"]]},
    fert: {"w":16,"h":16,"p":[["#5b3f45","M4 1h8v1h-8zM3 2h1v1h-1zM12 2h1v1h-1zM4 3h8v1h-8zM3 4h1v1h-1zM12 4h1v1h-1zM2 5h1v1h-1zM13 5h2v1h-2zM2 6h1v1h-1zM13 6h1v1h-1zM2 7h1v1h-1zM13 7h1v1h-1zM2 8h1v1h-1zM13 8h1v1h-1zM2 9h1v1h-1zM13 9h1v1h-1zM2 10h1v1h-1zM13 10h1v1h-1zM2 11h1v1h-1zM13 11h1v1h-1zM2 12h1v1h-1zM13 12h1v1h-1zM2 13h1v1h-1zM13 13h1v1h-1zM3 14h10v1h-10z"],["#b98a5e","M4 2h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM10 2h1v1h-1zM4 4h8v1h-8zM3 5h10v1h-10zM3 6h1v1h-1zM11 6h2v1h-2zM3 7h1v1h-1zM11 7h2v1h-2zM3 8h1v1h-1zM11 8h2v1h-2zM3 9h1v1h-1zM11 9h2v1h-2zM3 10h1v1h-1zM10 10h3v1h-3zM3 11h9v1h-9zM3 12h8v1h-8z"],["#8a6040","M5 2h1v1h-1zM7 2h1v1h-1zM9 2h1v1h-1zM11 2h1v1h-1zM12 11h1v1h-1zM11 12h2v1h-2zM3 13h10v1h-10z"],["#fff1d0","M4 6h7v1h-7zM4 7h3v1h-3zM9 7h2v1h-2zM4 8h2v1h-2zM9 8h2v1h-2zM4 9h1v1h-1zM9 9h2v1h-2zM4 10h2v1h-2zM7 10h3v1h-3z"],["#7cc24f","M7 7h2v1h-2zM6 8h1v1h-1zM8 8h1v1h-1zM5 9h1v1h-1zM7 9h2v1h-2z"],["#4f8e32","M7 8h1v1h-1zM6 9h1v1h-1zM6 10h1v1h-1z"]]},
} satisfies Record<string, PixelArt>;

// Lưới ký tự → PixelArt. Mỗi ký tự khác '.' là một điểm ảnh, màu lấy theo bảng `colors`
// ('currentColor' để icon ăn theo màu chữ của nút).
export function pixelGrid(rows: string[], colors: Record<string, string> = { X: 'currentColor' }): PixelArt {
    const paths = new Map<string, string>();
    rows.forEach((row, y) => {
        let x = 0;
        while (x < row.length) {
            const ch = row[x];
            let n = 1;
            while (row[x + n] === ch) n++;
            if (ch !== '.' && colors[ch]) paths.set(colors[ch], `${paths.get(colors[ch]) ?? ''}M${x} ${y}h${n}v1h-${n}z`);
            x += n;
        }
    });
    return { w: Math.max(...rows.map((r) => r.length)), h: rows.length, p: [...paths] };
}

// Glyph nút bấm (×, +, −, mũi tên, nốt nhạc)
export const UI_GLYPHS = {
    close: pixelGrid(['XX....XX', 'XXX..XXX', '.XXXXXX.', '..XXXX..', '..XXXX..', '.XXXXXX.', 'XXX..XXX', 'XX....XX']),
    plus: pixelGrid(['...XX...', '...XX...', '...XX...', 'XXXXXXXX', 'XXXXXXXX', '...XX...', '...XX...', '...XX...']),
    minus: pixelGrid(['........', '........', '........', 'XXXXXXXX', 'XXXXXXXX', '........', '........', '........']),
    caret: pixelGrid(['........', 'XX....XX', 'XXX..XXX', '.XXXXXX.', '..XXXX..', '...XX...', '........', '........']),
    music: pixelGrid(['...XXXXX', '...XXXXX', '...X...X', '...X...X', '...X...X', '.XXX.XXX', 'XXXXXXXX', 'XXX.XXX.']),
    musicOff: pixelGrid(['X..XXXXX', '.X.XXXXX', '..XX...X', '...X...X', '...XX..X', '.XXX.XXX', 'XXXXXXXX', 'XXX.XXX.']),
} satisfies Record<string, PixelArt>;
