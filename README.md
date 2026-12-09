# Mùng 6 Của Trăm ✨

Bộ sưu tập các màn chơi nhỏ, làm bằng **Vite + React + PixiJS + GSAP**.

## Chạy trên máy

```bash
npm install
npm run dev        # mở http://localhost:5173, sửa code là trang tự tải lại
npm run dev -- --host  # thử trên điện thoại cùng Wi-Fi: mở địa chỉ "Network" mà Vite in ra
npm run typecheck  # kiểm tra kiểu TypeScript
npm run build      # build ra thư mục dist/
```

## Cách tổ chức 

- **PixiJS** vẽ phần "thế giới" (bầu trời, sao băng, nhân vật, hiệu ứng) trên một canvas toàn màn hình.
  Vòng lặp của Pixi chạy theo `gsap.ticker` nên tween và khung hình luôn khớp nhau → mượt.
- **React (DOM + CSS)** lo giao diện: menu, HUD, khung thoại kính mờ — chữ luôn sắc nét.
- **GSAP** lo mọi chuyển động (xuất hiện, chuyển cảnh, parallax...).
- **Howler** phát âm thanh.

```
src/
  App.tsx                 home → chọn theme → chọn màn → chơi (tối dần / sáng dần)
  styles.css              phong cách chung: kính mờ, nút, chữ lấp lánh, bụi sao theo chuột
  store/                  Zustand: progress (tự lưu localStorage), hud
  core/
    dates.ts              ngày của từng màn (màn 1 = 06/06/2026, +1 tháng/màn), khoá theo ngày, đếm ngày bên nhau
    pixi/PixiHost.tsx     canvas Pixi dùng chung + hook usePixiScene / useMetrics
    pixi/art.ts           "xưởng vẽ" texture, tự xếp vào 1 atlas (thay cho TexturePacker)
    pixi/particles.ts     bộ phát hạt trên ParticleContainer của Pixi 8
    pixi/sky.ts, comet.ts bầu trời đêm, sao băng
  ui/                     Dialog, Glass (thẻ kính), RichText, CursorTrail, HomeButton
    Icon.tsx              bộ icon SVG vẽ tay (thay emoji). Trong lời thoại viết `:heart:`, `:moon:`... là ra icon
  home/                   màn hình home: dây đèn treo ảnh polaroid (mỗi ảnh 1 theme)
    text.ts               MỌI CHỮ của home: lời chào theo giờ, thư mùng 6, lời nhắn bí mật
    backdrop.ts           nền Pixi: thế giới theme hiện dần khi rê chuột (chương chưa mở: chỉ bầu trời bí ẩn), pháo hoa mùng 6
  menu/ThemeScreen.tsx    màn chọn màn của một theme
  themes/
    index.tsx             DANH SÁCH THEME — mỗi theme 3 màn
    01-kabigon/           Chương 1 · Vì Sao & Kabigon
      levels.ts           cấu hình 3 màn (12 / 24 / 36 sao)
      dialogue.ts         toàn bộ lời thoại + chữ của chòm sao màn 3
      kabigon.ts          Kabigon rig bằng code (thở, bước, vung tay, vui, buồn)
      game.ts             lối chơi bắt sao (Pixi)
      world.ts            "thế giới" của theme (trăng + Kabigon ngủ) cho home & màn chọn màn
      cutscenes.ts        đèn lồng + tia trăng / trái tim 3D / chòm sao mang tên
      StarCatchLevel.tsx  giao diện React của màn
    02-tiem-banh/         Chương 2 · Tiệm Bánh Corgi (3 màn giải đố, nền ban ngày)
      dialogue.ts         toàn bộ lời thoại
      art.tsx             corgi, nguyên liệu, topping, ảnh bìa (SVG)
      world.ts            thế giới Pixi ban ngày: trời pastel, mây, đồi, tiệm bánh
      BakeryLevel.tsx     khung chung: giới thiệu → giải đố → pháo giấy + lời nhắn
      RecipePuzzle.tsx    màn 4 · đoán công thức (kiểu Mastermind)
      DecoratePuzzle.tsx  màn 5 · trang trí bánh đối xứng
      DeliveryPuzzle.tsx  màn 6 · xoay đường giao bánh
    03-nong-trai/         Chương 3 · Nông Trại Của Trăm — quà 6 tháng (06/12/2026), MỘT game riêng chơi lâu dài
      dialogue.ts         MỌI CHỮ: thư 6 tháng, sổ đỏ, 6 lời nhắn trong Cây Thương Thương, thư theo cột mốc, hướng dẫn
      data.ts             cân chỉnh game: cây trồng (thời gian lớn, giá), vật nuôi, đồ trang trí, cấp độ, giá mở đất
      store.ts            luật chơi + tự lưu tiến trình (Zustand persist): xới, gieo, tưới, thu hoạch, đơn hàng...
      clock.ts            giờ thật, ngày/đêm, tham số thử nghiệm (?farmdev, ?farmhour, ?farmreset)
      seasons.ts          6 mùa theo lịch (06/12/2026 → 06/06/2027): cây, đồ trang trí, thời tiết, mục tiêu mỗi mùa
      art/                toàn bộ hình vẽ cartoon bằng SVG (cây theo giai đoạn, nhà cửa, vật nuôi, Gà Bông, icon)
      FarmScene.ts        cảnh Pixi: ruộng isometric, camera kéo/zoom, vật nuôi đi dạo, ngày đêm, hiệu ứng
      FarmGame.tsx        giao diện React: thanh công cụ, cửa hàng, kho, đơn hàng, hộp thư, mở đầu, hướng dẫn
      progress.tsx        tiến độ dưới ảnh polaroid ở home (FarmGame tải lười khi bé bấm vào, xem themes/index.tsx)
      world.ts            cảnh nông trại hiện ở home khi rê chuột vào ảnh polaroid
public/assets/            âm thanh, hình ảnh...
```

## Nông Trại Của Trăm (chương 3)

- Bấm ảnh polaroid là vào thẳng game (theme `single: true`). Cây lớn theo **giờ thật**, kể cả lúc thoát game.
- Lần đầu vào: thư tròn 6 tháng → sổ đỏ → Gà Bông hướng dẫn (thu hoạch, xới, gieo, tưới, giao đơn, tưới Cây Thương Thương).
- **Cây Thương Thương**: mỗi ngày tưới một lần → ra một trái tim → hái là đọc một lời nhắn. Đủ 6 trái tim thì cây nở hoa,
  hiện thư cuối và đánh dấu hoàn thành chương (sao trên ảnh polaroid). Sửa 6 lời nhắn trong `dialogue.ts` → `TREE_TEXT.hearts`.
- Hộp thư nhận thư anh gửi theo cột mốc (thu hoạch đầu tiên, lên cấp 3/5/7/10, vật nuôi đầu tiên, hoa hồng đầu tiên...) → `LETTERS`.
  Tab **Trái tim** / **Chai thư** đọc lại mọi lời nhắn đã hái / đã vớt. Mở thư "Cây Thương Thương nở hoa" là xem lại cả cảnh cây nở.
- **Cây Thương Thương** vẽ riêng (`loveTree` trong `pixel/art.ts`): tán hình trái tim đổi theo 6 mùa, 36 trái tim đã hái treo trên tán (màu theo mùa).
  Trái thứ 6: cảnh nở hoa riêng (`FarmScene.playBloom`, `sfx.bloom`), không pháo giấy; tôn trọng cài đặt giảm chuyển động.
- Nhạc theo mùa + bài ru ban đêm (`FARM_SONGS`, `NIGHT_SONG` trong `core/sfx.ts`), mỗi vòng có 2 ô nhịp lặng.
- Ảnh polaroid và nền home của nông trại vẽ bằng pixel cùng sprite với game (`pixel/diorama.ts`).
- Công cụ: Giỏ (thu hoạch) · Cuốc · Hạt giống · Bình tưới · Găng tay (nhổ cỏ, bắt sâu) · Phân bón; phím 1–6 để đổi nhanh.
  Giữ chuột rồi kéo qua nhiều ô để làm một lúc. Lăn chuột / chụm 2 ngón để phóng to thu nhỏ, kéo nền cỏ để di chuyển.
  Cầm nhầm công cụ (vd: cầm Giỏ bấm vào đất hoang) thì nút công cụ đúng nhấp nháy nhắc.
- Việc đang chờ mà nằm ngoài màn hình (Cây Thương Thương cần tưới / có trái tim, vật nuôi có quà) → bong bóng ở mép màn hình,
  chạm vào là camera lia tới. Hộp thư ghi sẵn cách mở từng lá thư còn khoá (`LETTER_HINTS` trong `dialogue.ts`).
- Chơi được trên máy tính, điện thoại dọc lẫn xoay ngang (màn hình thấp: thanh công cụ thu gọn một hàng, khung thoại cuộn được).
- Ảnh polaroid ở home hiện số trái tim đã hái (♥ 2/36) thay cho ngôi sao (đủ 6 trái đầu thì có sao). Thư mùng 6 tháng 12 ở home (`src/home/text.ts`) dẫn bé tới nông trại.

Chơi lâu dài 6 tháng (06/12/2026 → 06/06/2027, theo lịch thật):

- **6 mùa** (`seasons.ts`): cứ mùng 6 mỗi tháng mở một mùa: Đông Ấm → Hoa Tết → Xuân Hồng → Nắng Ấm → Trái Ngọt → Hè Oải Hương.
  Mỗi mùa có một cây mới (lớn 4–10 giờ: gieo trước khi ngủ, sáng dậy hái), một món trang trí, một lá thư, 6 trái tim mới,
  thời tiết riêng (tuyết, cánh mai, cánh đào) và một mục tiêu mùa (thu hoạch đủ cây của mùa → thưởng xu + tim).
  Lần đầu vào game trong mùa mới có bảng chào mùa. 06/06/2027: thư tròn một năm.
- **Cây Thương Thương 36 trái tim**: 6 trái đầu mỗi ngày tưới một trái (như cũ, xong chương). Từ mùa 2, tưới đủ 3 ngày (không cần liên tiếp)
  ra một trái, tối đa 6 trái mỗi mùa; hái hết thì mỗi lần tưới được 1 tim. Lời nhắn: `TREE_TEXT.hearts` (36 câu, xếp theo mùa).
- **Sổ tay** (nút mới cạnh Hộp thư): 3 nhiệm vụ mỗi ngày (+ hộp quà khi xong cả 3), quà ghé thăm vòng 7 lần ghé (lần đầu mở game trong ngày, không cần liên tiếp, gộp vào thẻ chào),
  6 mùa và mục tiêu, bộ sưu tập (thu đủ 25 / 100 / 300 mỗi loại → tim).
- Cấp tối đa 50, kinh nghiệm mỗi cấp tăng dần (`xpToNext` trong `data.ts`). Thư mới theo cột mốc: cấp 15/20/30, ghé 30/100 ngày, đủ bộ cây, 36 trái tim.

Nhịp chơi chậm, mỗi ngày ghé 5–10 phút (sáng gieo, tối hái):

- Cây lớn lâu hơn (củ cải 2 phút → dưa hấu 12 giờ), vật nuôi 3–10 giờ. Đi vắng lâu thì mỗi ô chỉ có tối đa 1 sự cố (khô / cỏ / sâu).
  `pacing.test.ts` mô phỏng 2 lần ghé mỗi ngày và in bảng cấp độ theo ngày (tuần 1 ≈ cấp 5, tháng 1 ≈ cấp 12, 6 tháng ≈ cấp 30),
  thêm nhịp ghé thưa (2–3 ngày / mỗi tuần) và số trái tim + phiếu hẹn hò theo từng nhịp. `store.test.ts` kiểm tra thu hoạch, tưới cây, quà qua nửa đêm, bản lưu cũ.
- **Bảng "Hôm nay"** (góc trái, thu gọn được): danh sách việc trong ngày có dấu tick, bấm vào là đi tới chỗ làm; kèm mẹo thời tiết, chợ phiên, giờ cây chín tiếp.
- **Thời tiết theo ngày**: nắng / râm / mưa (mưa tự tưới cả ruộng, không bị khô). Giống nhau cả ngày, đổi qua ngày mới.
- **Câu cá** (mua Ao sen, cấp 4): bấm ao → thả câu → phao chìm thì giật cần khi kim nằm trong vùng xanh. 3 lần mỗi ngày;
  cá rô / chép / koi, thỉnh thoảng vớt được chai thư (`BOTTLE_LINES`).
- **Chợ phiên**: mỗi ngày một nông sản được giá gấp đôi ở Nhà kho.
- **Hàng xóm** (Sổ tay → Hàng xóm): giao đơn cho ai thì thân với người đó hơn, 5 mức thân, mỗi mức có quà và khách trả thêm 5% xu.
- **Phiếu hẹn hò** (Cửa hàng → Phiếu hẹn hò): phiếu ngoài đời thật (trà sữa, đấm lưng, đi chơi xa...), nhận miễn phí khi hái đủ số trái tim trên Cây Thương Thương.
  Bé bấm phiếu để xem và chụp màn hình gửi anh. Sửa tên / mô tả trong `VOUCHERS` (`dialogue.ts`), số trái tim cần trong `VOUCHER_HEARTS` (`data.ts`).
- Lời nhắn trong trái tim có thể gắn ngày (`from` trong `TREE_TEXT.hearts`): trước ngày đó trái tim lấy lời khác cùng mùa.
- Tôn trọng cài đặt "giảm chuyển động" của máy (`core/motion.ts`): không lia camera, không pháo giấy / bay chữ, cảnh nở hoa rút gọn.
- Cân chỉnh: cây/đồ/nhiệm vụ/điểm danh/bộ sưu tập trong `data.ts`, mục tiêu & thưởng mùa trong `seasons.ts`, mọi chữ trong `dialogue.ts`.

Thử nghiệm (chỉ dev / build QA):

- `?all&farmdev` — vào nông trại ngay, thời gian chạy nhanh 30 lần (`?farmdev=120` → 120 lần), tưới cây bao nhiêu lần cũng được
- `?farmhour=20` — xem nông trại ban đêm (hoặc `6` bình minh, `18` hoàng hôn)
- `?farmreset` — xoá tiến trình nông trại, chơi lại từ đầu
- `?farmseason=3` — giả làm đang ở mùa 4 (đếm từ 0; `6` = đã tròn 1 năm). Hoặc dùng `?date=2027-02-06`
- `?farmweather=rain` — ép thời tiết hôm nay (`sunny` / `cloudy` / `rain`)
- `?all&play=nong-trai` — vào thẳng nông trại, khỏi bấm ảnh polaroid (chỉ khi chạy `npm run dev`)
- `?fps` — đồng hồ khung hình/giây góc dưới (chỉ khi chạy `npm run dev`; đo trên điện thoại qua `npm run dev -- --host`)
- DevTools: `__farm.getState()` xem / sửa trạng thái (chỉ khi chạy `npm run dev`)

### Ghé thăm và gửi quà qua tài khoản

Trong Supabase, chạy [migration ghé thăm](supabase/migrations/202612070001_farm_visits.sql) sau khi đã tạo bảng `public.farm_saves`. Gán `kabigon_role` trong `app_metadata` của hai tài khoản thành `recipient` (Bé) và `giver` (Anh), mỗi vai trò một tài khoản. Sau đó chạy [migration mã quà online](supabase/migrations/202612090001_gift_codes.sql): tài khoản `giver` tạo mã ở Sổ tay › Mã quà, tài khoản `recipient` nhập mã là nhận (không cần deploy lại).

Bé vào **Sổ tay → Ghé thăm** để mời anh một lần và gửi lời nhờ. Anh mở **Góc của Anh** để xem bản chụp đã đồng bộ và gửi quà theo yêu cầu. Bé có thể thoát game trong lúc anh ghé thăm hoặc gửi quà. Quà được cộng khi bản lưu của Bé kết nối lại. Các gói quà có lượng cố định và không trừ tài nguyên từ bản lưu riêng của Anh.

## Nông trại pixel 2.5D

Nông trại thật giờ là pixel art nhìn từ trên xuống, bản đồ 72×50 ô (gấp nhiều lần màn hình):
kéo / vuốt, phím mũi tên hoặc WASD để đi; cuộn chuột, chụm 2 ngón hoặc nút +/− để phóng to (số nguyên ×2…×6 cho pixel sắc).
Việc đang chờ mà nằm ngoài khung nhìn (trái tim chín, vật nuôi có quà, ruộng chín) hiện bong bóng ở mép màn hình, bấm vào là camera lia tới.

- Bố cục (nhà, ruộng, bãi chăn thả, Cây Thương Thương, ao, đường đất…): `src/themes/03-nong-trai/layout.ts`
- Cảnh: `FarmScene.ts`. Sprite: `pixel/assets.ts` cắt từ sheet Sprout Lands; vật nuôi và đồ không có trong pack tự vẽ bằng code ở `pixel/art.ts`
  (gọi `__pxDump('cow-stand')` trong DevTools để tải PNG ra sửa bằng Pixelorama)
- Dev: `?farmfocus=tree|pen|field|board|pond|…` mở thẳng một khu, `?farmzoom=2..6`

Giao diện (DOM) cũng là pixel: `farm-pixel.css` phủ lên `farm.css` — khung 9-slice từ Sprout Lands UI Pack (`public/assets/pixel/ui`, nạp qua `pixel/pixelUi.ts`),
font VT323 / Tiny5 tự host (`public/assets/fonts`), icon xu · tim · công cụ vẽ bằng lưới pixel (`art/pixelIcons.ts`), icon nông sản cắt từ sheet.
Bỏ dòng `import './farm-pixel.css'` trong `FarmGame.tsx` là về lại giao diện cũ. Dev: `?farmpanel=orders|barn|shop|mail|book|fish` mở sẵn một bảng, `&farmbook=today|seasons|friends|collection` chọn tab Sổ tay, `&farmfish=wait|bite` xem phao chìm.

### Phòng thử pixel

`npm run dev` rồi mở `/?pixellab` (thêm `&hour=18`, `&off=tilt,rays`, `&normals` để so sánh). Chỉ chạy khi dev, không vào bản build.
Một góc nông trại bằng sprite Sprout Lands (Cup Nooble, `public/assets/pixel`) với:

- **Ánh sáng normal map** (`src/themes/03-nong-trai/pixel/lightFilter.ts`): cách làm của pixi-lights / normalmap.js viết lại cho Pixi 8
  (hai thư viện đó chỉ chạy với Pixi 6/7 hoặc WebGL riêng). Normal map tự tạo từ sprite (`normalMap.ts`, giống Laigter).
- **pixi-filters**: tia nắng (Godray), toả sáng (AdvancedBloom), chỉnh màu (Adjustment). Mờ kiểu mô hình tự viết (`tiltShift.ts`)
  vì TiltShiftFilter làm mờ cả màn hình (pixijs/filters#458).
- **Sinh sprite bằng code** (`critters.ts`): bướm bằng pixel-sprite-generator, bọ bằng ZzSprite (cả hai MIT, chép vào `pixel/vendor`),
  tô lại theo bảng màu Sprout Lands. Cùng seed ra cùng con.
- **Sửa / vẽ sprite**: Pixelorama (https://github.com/Orama-Interactive/Pixelorama/releases, Homebrew đã gỡ bản cài) —
  mở PNG trong `public/assets/pixel`, lưu đè, tải lại trang.

## Thử nghiệm theo ngày

Các tham số URL dưới đây chỉ chạy khi `npm run dev` hoặc bản QA `npm run build:qa` (ra `dist-qa/`, không deploy). Bản production bỏ qua tất cả để không xoá save, không lệch giờ, không mở quà trước ngày (`src/core/qa.ts`).

- `?date=2026-12-06` — giả làm hôm nay là ngày đó (xem chế độ mùng 6, màn bị khoá…)
- `?all` — mở khoá mọi theme / màn

## Thêm theme / màn mới

- Mỗi theme có 3 màn. Màn thứ N tự động mang ngày 06/(5+N)/2026 (cứ thêm 1 tháng).
- Thêm theme: tạo `src/themes/02-ten-theme/`, viết các màn (component React; dùng `usePixiScene`
  nếu cần vẽ bằng Pixi), rồi thêm một mục vào `THEMES` trong `src/themes/index.tsx`
  (kèm `accent`, `cover` — hình trong ảnh polaroid — và `world` nếu muốn có nền riêng). Theme và màn tự mở vào mùng 6 của tháng tương ứng.
- Theme là một game riêng (chỉ 1 màn, như Nông Trại): thêm `single: true` → bấm ảnh polaroid là vào thẳng game, thoát ra về home.
  Muốn hiện tiến độ riêng dưới ảnh polaroid (thay cho các ngôi sao) thì thêm `progress: ComponentRiêng`.
- Khi người chơi qua màn: `useProgress.getState().markCompleted(id)`.

## Deploy lên GitHub Pages

Lần đầu: vào repo trên GitHub, chọn **Settings → Pages → Source: GitHub Actions**.
Sau đó mỗi lần push lên `main`, workflow `.github/workflows/deploy.yml` sẽ tự build và đăng.
