# Hiệu ứng nướng sẵn bằng PixelFX

`public/assets/pixel/fx-water.png` (hiệu ứng tưới, phương án A) được xuất từ [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx)
commit `5294518ce7c72e48b6100a744596e0acf57f2826` (MIT, xem `LICENSE` cùng thư mục; NOTICE upstream: hạt nước trong
`src/fx/water/_lib.js` phỏng theo Sprite Fusion của Hugo Duprez, MIT). Không dùng font Patch Pixel.

Hiệu ứng `kabigon-water.js` là bản tự viết bằng các hàm `ring` / `bead` của PixelFX, cỡ 40×24 cho vừa ô ruộng 32 px.

Xuất lại:

```sh
git clone https://github.com/patch-gg/pixelfx && cd pixelfx && git checkout 5294518ce7c72e48b6100a744596e0acf57f2826
cp <kabigon>/scripts/pixelfx/kabigon-water.js src/fx/water/
node tools/render.mjs water/kabigon-water --sheet --no-actor --bg none --out /tmp/fx
# → /tmp/fx/water/kabigon-water/kabigon-water.png (lưới 4 cột, 17 khung 40×24, 50 ms/khung, tâm 20,15)
```

`public/assets/pixel/fx-tea-steam.png` là hơi trà của Tiệm trà của thỏ. Hiệu ứng dùng Painter của cùng phiên bản PixelFX.

```sh
cp <kabigon>/scripts/pixelfx/kabigon-tea-steam.js src/fx/water/
node tools/render.mjs water/kabigon-tea-steam --sheet --no-actor --bg none --out /tmp/fx
# → /tmp/fx/water/kabigon-tea-steam/kabigon-tea-steam.png (lưới 5 cột, 20 khung 16×20, 12 fps, tâm 8,18)
```
