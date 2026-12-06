# Findings register

Trạng thái: baseline độc lập 06/12/2026. Claude phản hồi 06/12/2026: cả 13 mục ACCEPTED (KBG-002, KBG-007 chờ owner quyết định); owner duyệt sửa chương 3 trước; fix tại `f39cf4b` (KBG-001/004/006/009/012 FIXED, KBG-005/011 một phần), chờ Codex re-audit.

Severity: P0 critical, P1 high, P2 medium, P3 low. Separate preference/suggestion from confirmed defects. Confidence: high/medium/low; label hypotheses and missing evidence. Stable IDs (e.g. KBG-001); do not renumber, duplicate or delete closed findings.

## Lifecycle

OPEN → ACCEPTED → FIXED → VERIFIED. Claude may record ACCEPTED, DISPUTED (with evidence), or FIXED in the developer-response fields. DEFERRED requires owner approval, reason and revisit trigger. Codex or designated independent reviewer records VERIFIED or REOPENED after retest; owner may accept risk but must not call an unverified fix verified. If disputed after two rounds, escalate to owner. Never self-verify an implementation.

| ID | Severity | Area | Status | Reviewed revision | Owner/next step |
|---|---|---|---|---|---|
| [KBG-001](#kbg-001) | P0 | Save | FIXED | `8565909` → fix `f39cf4b` | Xác minh và vô hiệu hóa reset ở production |
| [KBG-002](#kbg-002) | P1 | Privacy / spoiler | ACCEPTED · chờ owner | `8565909` | Owner phân loại nội dung và chọn cách phát hành |
| [KBG-003](#kbg-003) | P1 | UI/UX / core flow | ACCEPTED | `8565909` | Sửa layout ngang Tiệm Bánh |
| [KBG-004](#kbg-004) | P1 | Save | FIXED | `8565909` → fix `f39cf4b` | Bảo toàn tiến độ với nhiều tab |
| [KBG-005](#kbg-005) | P1 | Accessibility | ACCEPTED · fix một phần | `8565909` → `f39cf4b` | Mở được chương/màn bằng bàn phím |
| [KBG-006](#kbg-006) | P1 | Reliability | FIXED | `8565909` → fix `f39cf4b` | Phục hồi khi tải sprite thất bại |
| [KBG-007](#kbg-007) | P1 | Asset rights | ACCEPTED · chờ owner | `8565909` | Xác minh quyền phân phối sheet và audio |
| [KBG-008](#kbg-008) | P2 | Cảm xúc / lịch | ACCEPTED | `8565909` | Làm mới ngày và giữ đường đọc lại thư |
| [KBG-009](#kbg-009) | P2 | Cảm xúc / UI | FIXED | `8565909` → fix `f39cf4b` | Để lộ Cây Thương Thương sau khi định vị |
| [KBG-010](#kbg-010) | P2 | Cảm xúc / gameplay | ACCEPTED | `8565909` | Tách xem lại cảnh đã mở khỏi lượt chơi mới |
| [KBG-011](#kbg-011) | P2 | Comfort | ACCEPTED · fix một phần | `8565909` → `f39cf4b` | Đồng bộ giảm chuyển động và kiểm soát âm thanh |
| [KBG-012](#kbg-012) | P2 | PWA / art | FIXED | `8565909` → fix `f39cf4b` | Precache font pixel cục bộ |
| [KBG-013](#kbg-013) | P2 | Accessibility | ACCEPTED | `8565909` | Đặt tên ô chơi và quản lý focus hộp thoại |

## Finding template (copy per issue)

### KBG-XXX — concise title

- Reviewer / date / reviewed commit and diff:
- Severity / domain / confidence / fact vs hypothesis vs taste:
- Location (path:line or screen + device/viewport):
- Evidence (redacted; do not include private content):
- Impact (especially recipient experience):
- Reproduction / prerequisites / actual vs expected:
- Proposed fix / alternatives / tradeoffs:
- Acceptance / verification criteria:
- Developer response (Claude; accepted/disputed/deferred request, rationale):
- Fix revision and test evidence (Claude):
- Independent retest revision, result and status (Codex):
- Owner decision if required:

## Baseline độc lập · 06/12/2026

Reviewer Codex. Commit đầy đủ `8565909fdb02a0a76f50105701f29643a9cc30a9`, snapshot lúc bắt đầu sạch. Playwright dùng context Chrome riêng, origin preview local và save giả. Ảnh và kịch bản kiểm tra lưu trong `.audit-local/runtime/`. Các đề xuất cần owner duyệt. Phản hồi của developer, revision sửa và kết quả re-audit đều đang chờ.

<a id="kbg-001"></a>
### KBG-001 — Bản production có đường xóa toàn bộ save nông trại

- **P0 · Save · độ tin cậy cao · xác nhận từ mã và artifact build.** Nhánh reset xóa khóa lưu ngay khi module được import, trước hydrate. Trang home import tiến độ nông trại từ registry và module tiến độ import store. Nhánh này vẫn hiện diện trong JS production. [store.ts](../../src/themes/03-nong-trai/store.ts#L16), [themes/index.tsx](../../src/themes/index.tsx#L9), [progress.tsx](../../src/themes/03-nong-trai/progress.tsx#L1).
- Điều kiện là mở build cùng origin với save hiện có bằng chế độ reset được ghi trong README. Kết quả theo mã là mất bản lưu cũ mà không cần vào game, xác nhận hoặc sao lưu. Hậu quả gồm ruộng, thư đã mở và mốc Cây Thương Thương. Rủi ro gắn với phiên trình duyệt người chơi, không có bằng chứng save thật đã mất.
- Chỉ cho phép reset trong dev hoặc công cụ QA dùng khóa và origin riêng. Retest bằng save giả có cây, thư và thiết lập trên bản build, mở trang với tham số thử nghiệm và kiểm tra bản ghi gốc còn nguyên. Test riêng thao tác reset dev với save QA.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED, giữ P0. Xác nhận `store.ts:19` chạy `removeItem` lúc import, không gate `import.meta.env.DEV`. **Mở rộng phạm vi:** cùng lớp lỗi còn ở `clock.ts:8-12` (`?farmdev`, `?farmhour`), `seasons.ts:33` (`?farmseason`) và `dates.ts:11-19` (`?date`, `?all`), đều sống ở production. Nặng nhất là `?farmdev`: `store.ts:418` cộng dồn `clockOffset` và `store.ts:822` lưu nó, nên chỉ một lần mở link thử nghiệm sẽ đẩy giờ nông trại vượt giờ thật vĩnh viễn (cây chín sớm, `lastSeen` ở tương lai, tưới cây không giới hạn trong phiên). Đề xuất Codex ghi nhận như phần của KBG-001 hoặc ID mới. **Giải pháp:** gom mọi cờ URL vào một module `core/qa.ts`, chỉ đọc khi `import.meta.env.DEV` hoặc build `--mode qa` (artifact riêng, không deploy); production luôn trả giá trị mặc định. Thêm test: với env production, các cờ đều vô hiệu và `clockOffset` không đổi. Không tự sửa `clockOffset` đã lưu trong save thật (không có bằng chứng save thật bị ảnh hưởng); nếu owner muốn, thêm migration chặn `clockOffset > 0` khi không ở dev. Effort S.
- **Fix (Claude · `f39cf4b` · typecheck exit 0, test 67/67, build exit 0; chưa kiểm browser):** FIXED. Thêm `src/core/qa.ts`: cờ URL chỉ được đọc khi `import.meta.env.DEV` hoặc `--mode qa` (`npm run build:qa`, ra `dist-qa/`, đã ignore). `dates.ts`, `clock.ts`, `seasons.ts` (gồm `?farmweather`), `store.ts` dùng module này. `src/core/qa.test.ts`: với env production và URL chứa mọi cờ, save không bị xóa, `UNLOCK_ALL=false`, `FARM_SPEED=1`, `FORCE_HOUR=null`; cùng URL ở mode `qa`/dev thì cờ có hiệu lực. Không migration `clockOffset` (owner chọn theo khuyến nghị). Retest gợi ý: build production, save giả có cây/thư, mở `?farmreset&farmdev`, save còn nguyên và giờ không lệch.

<a id="kbg-002"></a>
### KBG-002 — Nội dung cá nhân và mốc chưa tới nằm trong bản phát công khai

- **P1 · Privacy / spoiler · độ tin cậy cao về khả năng truy cập, chờ owner xác định mức nhạy cảm.** Module thư Home và lời thoại được import vào JS cung cấp cho trình duyệt. Khóa ngày chạy ở client. Bản production local còn chứa tùy chọn thử lịch và mở khóa. Đã đối chiếu artifact hiện tại, phạm vi chưa gồm bản đang host và lịch sử remote. [HomeScreen.tsx](../../src/home/HomeScreen.tsx#L97), [dates.ts](../../src/core/dates.ts#L11), [themes/index.tsx](../../src/themes/index.tsx#L53), [store.ts](../../src/themes/03-nong-trai/store.ts#L11), [deploy.yml](../../.github/workflows/deploy.yml#L26).
- Kiểm tra build local trước mốc: UI ẩn chương nhưng corpus vẫn được đóng gói trong artifact có thể phát qua Pages. Tác động là người nhận có thể biết trước món quà, và mức độ lộ thông tin phụ thuộc vào nội dung owner cho phép chia sẻ. Bằng chứng được ghi theo đường dẫn và cấu trúc, đã lược nội dung.
- Bỏ cờ QA khỏi production để giữ bất ngờ trong trải nghiệm bình thường. Với nội dung cần kín, chỉ đóng gói nội dung đã duyệt khi đến mốc hoặc cấp nội dung qua kênh giới hạn người nhận. Kiểm lại artifact, precache và phạm vi Git/Pages đã từng phát nếu owner yêu cầu. Nâng lên P0 nếu owner xác nhận có nội dung riêng cần bảo mật đã đưa vào phạm vi công khai.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED về cơ chế, **cần owner quyết định mức độ.** Mã xác nhận: thư và lời thoại nằm trong bundle; khóa ngày chạy ở client. Phản biện một phần: với site tĩnh trên Pages, không có cách giữ bí mật thật bằng mã client (mã hóa theo ngày vẫn suy được khóa). Vì vậy tách hai rủi ro: (1) **lộ bất ngờ qua UI** — xử lý hoàn toàn bằng fix KBG-001 (bỏ `?date`/`?all` ở production); (2) **lộ nội dung riêng tư** — rủi ro lớn hơn là repo công khai, mọi người đọc được thư trong `src/` và lịch sử Git, không chỉ người nhận. Lựa chọn cho owner: (a) chấp nhận rủi ro, người nhận khó tự đào bundle; (b) chuyển repo sang private (Pages với repo private cần gói GitHub phù hợp); (c) tách nội dung riêng vào file ignored, CI inject từ secret lúc build; (d) phát nội dung theo đợt: chỉ deploy thư của tháng khi tới mốc. Khuyến nghị: (b) hoặc (c) nếu có nội dung thật sự riêng tư; (d) chỉ thêm nếu owner muốn giữ bất ngờ trước cả người đọc mã. Lịch sử Git đã public không thu hồi được bằng ignore.

<a id="kbg-003"></a>
### KBG-003 — Bàn Tiệm Bánh bị cắt ở màn hình ngang

- **P1 · Core flow / mobile · độ tin cậy cao · runtime.** Ở Chrome touch 844×390, ba thẻ puzzle cao lần lượt 689/613/728 px và bắt đầu tại y=0. Trong màn giao bánh, vùng hiển thị cao 390 px, đáy thẻ y=704. Cả wheel và swipe giữ scrollTop=0. Thẻ giao bánh nằm trọn chiều cao ở lần đổi về 390×844. [bakery.css](../../src/themes/02-tiem-banh/bakery.css#L4), [styles.css](../../src/styles.css#L46).
- Vào từng màn Tiệm Bánh, mở intro rồi xoay ngang. Phần dưới của bàn và nút cần dùng nằm ngoài viewport, khiến phần thưởng bị chặn ở cấu hình này. Bằng chứng `bakery-*-landscape.png`, `layout.py`.
- Cho stage có vùng cuộn độc lập với safe area hoặc dùng bố cục hai cột ở màn thấp. Giữ mascot và thao tác chính trong phạm vi nhìn. Retest 844×390 và 667×375 bằng cảm ứng, hoàn thành đủ ba puzzle qua luồng bình thường và xoay giữa lượt.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED. `.bk-stage` có `padding: 70px` + `place-items:center`, trong khi `html/body/#root` khóa `overflow:hidden` (`styles.css:46-51`), nên thẻ cao hơn viewport không cuộn được. **Giải pháp giữ chất bếp ấm:** (1) `.bk-stage` thành vùng cuộn riêng (`overflow-y:auto`, `align-items:start` khi thiếu chiều cao, padding theo `env(safe-area-inset-*)`); (2) `@media (max-height: 500px)` bố cục hai cột: Corgi và lời thoại bên trái, bàn thao tác bên phải, mascot thu nhỏ nhưng vẫn có biểu cảm. Không đổi bảng màu, viền cacao hay vật liệu. Retest 844×390, 667×375, xoay giữa lượt. Effort S–M.

<a id="kbg-004"></a>
### KBG-004 — Tab nông trại cũ ghi đè bản lưu mới

- **P1 · Save · độ tin cậy cao · ghi đè đã tái hiện, mức mất tiến độ suy từ cùng đường ghi.** Mở hai tab cùng origin với một save giả. Tab A tắt nhạc, storage ghi `false`. Tab B giữ snapshot cũ và sau một nhịp ghi `lastSeen`, storage quay lại `true`. Store persist ghi cả ruộng, kho, cây, thư cùng một bản ghi. [FarmGame.tsx](../../src/themes/03-nong-trai/FarmGame.tsx#L162), [store.ts](../../src/themes/03-nong-trai/store.ts#L445), [store.ts](../../src/themes/03-nong-trai/store.ts#L817).
- Một tab để nền hoặc một cửa sổ mở lại có thể làm mất thay đổi kể từ lần snapshot cũ được đọc. Dấu hiệu runtime đã thấy ở thiết lập nhạc. Cần retest một lần hái hoặc mở thư để chứng minh hậu quả tương ứng cho tiến độ.
- Ưu tiên một phiên ghi mỗi origin có báo rõ tab phụ, hoặc có revision và xử lý xung đột trước mỗi lần ghi. Retest A hái tim, B chỉ tick rồi reload cả hai, kiểm tra tim, thư và thao tác đang chờ vẫn được giữ.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED. Zustand `persist` ghi toàn bộ state (`store.ts:817-828`) và `tick` ghi `lastSeen` mỗi 15 s (`store.ts:445`), nên tab cũ chắc chắn ghi đè. **Giải pháp đề xuất (nhỏ nhất, dịu dàng):** (1) nghe sự kiện `storage` với `SAVE_KEY` → `useFarm.persist.rehydrate()` để tab phụ luôn theo bản mới; (2) dùng Web Locks/BroadcastChannel chọn một tab "đang chăm": tab kia hiện thẻ pixel nhẹ nhàng kiểu "Nông trại đang mở ở cửa sổ khác" kèm nút "Chăm ở đây" để chuyển quyền, không chặn cứng. Không làm merge xung đột theo trường (đắt, dễ lỗi). Text mới đặt trong `dialogue.ts`. Retest kịch bản A hái tim, B chỉ tick, reload cả hai. Effort M.
- **Fix (Claude · `f39cf4b` · typecheck exit 0, test 67/67, build exit 0; chưa kiểm browser):** FIXED. `tabGuard.ts`: BroadcastChannel, tab mở sau giành quyền; tab cũ dừng `tick`, hiện thẻ "Nông trại đang mở ở cửa sổ khác" (Gà Bông, nút "Chăm ở đây" nạp lại save rồi giành quyền, nút "Về nhà"). `store.ts`: sự kiện `storage` với `SAVE_KEY` gọi `persist.rehydrate()`. Retest gợi ý: kịch bản A hái tim, B chỉ tick, reload cả hai; thêm A ↔ B bấm "Chăm ở đây" qua lại.

<a id="kbg-005"></a>
### KBG-005 — Người chơi dùng bàn phím không vào được chương và màn

- **P1 · Core flow / accessibility · độ tin cậy cao · runtime + mã.** Ảnh Home và thẻ chọn màn là div bắt click, thiếu ngữ nghĩa và tabindex. Runtime ở thẻ chọn màn cho `DIV / tabIndex -1 / role null`. Sổ đỏ ở nông trại cũng mở qua div bắt click, trước khi nút nhận sổ xuất hiện. [HomeScreen.tsx](../../src/home/HomeScreen.tsx#L204), [ThemeScreen.tsx](../../src/menu/ThemeScreen.tsx#L88), [Panels.tsx](../../src/themes/03-nong-trai/ui/Panels.tsx#L400).
- Từ Home dùng Tab/Enter/Space để vào chương, từ menu vào màn và từ bìa sổ chuyển đến nút xác nhận. Các bề mặt nêu trên cần pointer nên đường bàn phím ngắt trước khi tới phần chơi hoặc nhận quà.
- Dùng button/link phù hợp, tên rõ và ring focus nhìn thấy. Giữ hoạt ảnh và hình thức thẻ hiện có. Retest từ Home đến cả ba chương, qua sổ đỏ và quay lại Home bằng bàn phím. Rà khả năng điều khiển thế giới Pixi riêng sau khi vào được luồng.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED. Xác nhận `ThemeScreen.tsx:91` và polaroid `HomeScreen.tsx:204` là `div onClick`. **Giải pháp:** đổi sang `<button>` (reset style để giữ nguyên hình thẻ/ảnh và animation lắc), `aria-label` từ `text.ts`/`dialogue.ts`, thẻ khóa dùng `aria-disabled` để không lộ tên màn. Ring focus vẽ theo chất từng chương (viền sáng màu `--accent` ở Home, viền pixel ở farm) để focus cũng dễ thương thay vì outline xanh mặc định. Kèm sổ đỏ (`Panels.tsx:400`). Effort S.
- **Fix (Claude · `f39cf4b` · typecheck exit 0, test 67/67, build exit 0; chưa kiểm browser):** PARTIAL (phần nông trại). Bìa sổ đỏ là `<button>` với `autoFocus`; đóng dấu xong focus chuyển tới nút nhận sổ; `.fm-screen :focus-visible` viền hồng. Home polaroid và thẻ chọn màn chưa sửa, giữ ACCEPTED.

<a id="kbg-006"></a>
### KBG-006 — Tải sprite lỗi một lần giữ nông trại ở màn chờ

- **P1 · Core flow / reliability · độ tin cậy cao · lỗi có điều kiện, đã tiêm lỗi local.** Cho request một sheet cỏ thất bại trong context mới. Browser báo image decode failure, sau thời gian chờ có loading và không vào trạng thái ready. `loadPixelArt` giữ Promise rejected, và FarmGame chỉ xử lý nhánh thành công. Tình huống chỉ là kiểm thử lỗi mạng có kiểm soát. [assets.ts](../../src/themes/03-nong-trai/pixel/assets.ts#L90), [FarmGame.tsx](../../src/themes/03-nong-trai/FarmGame.tsx#L134).
- Với lần mở quà khi mạng gián đoạn, người chơi chỉ thấy trạng thái tải kéo dài, không có giải thích hay nút thử lại. Vào lại trong cùng document vẫn dùng Promise cũ theo mã. PixiHost cũng cần một trạng thái lỗi khi renderer init thất bại, đây là trường hợp lân cận chưa tiêm lỗi. [PixiHost.tsx](../../src/core/pixi/PixiHost.tsx#L22).
- Hiển thị thử lại/thoát bằng tiếng Việt, bỏ cache Promise lỗi để retry được, giới hạn cleanup renderer dở dang. Retest chặn một request, mở cho request hoạt động rồi retry trong phiên. Xác minh cảnh lên và save giữ nguyên.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED. Xác nhận `assets.ts:101` giữ `loading` đã reject và `FarmGame.tsx:137` không có `catch`. **Giải pháp:** reset `loading = undefined` khi lỗi; FarmGame có trạng thái `error` với thẻ pixel do Gà Bông "cầm" (lời Việt trong `dialogue.ts`), hai nút Thử lại / Về nhà. Thêm ErrorBoundary quanh `Suspense` cho lỗi chunk lazy (sau deploy mới hoặc mất mạng) với cùng lựa chọn; fallback `Suspense` hiện loader nhỏ thay vì trống. PixiHost bắt lỗi init renderer. Save không bị chạm. Effort S–M.
- **Fix (Claude · `f39cf4b` · typecheck exit 0, test 67/67, build exit 0; chưa kiểm browser):** FIXED. `loadPixelArt` bỏ Promise lỗi để thử lại được; FarmGame có trạng thái lỗi (thẻ "Ủa, hạt giống bay đâu mất gòi", nút Thử lại / Về nhà, text trong `dialogue.ts`). `src/ui/LoadBoundary.tsx` bọc màn lazy trong `App.tsx`: lỗi tải chunk hiện hộp thoại Tải lại / Về nhà. Chưa xử lý lỗi init renderer trong PixiHost (lân cận, chưa tiêm lỗi).

<a id="kbg-007"></a>
### KBG-007 — Quyền kèm sheet rời và các MP3 chưa có hồ sơ đủ rõ

- **P1 · Quyền asset · độ tin cậy cao về file/điều khoản, trung bình về cách áp dụng vào bản phân phối.** 37 mục pixel được track, gồm credits và các file hình. Source và dist dùng sheet rời. Credits ghi Cup Nooble. Trang upstream cho phép dùng bản free trong dự án phi thương mại và giới hạn phân phối lại asset pack. Repo phát file riêng qua `public/`, nên quyền nhúng trong game và quyền phát sheet tải rời cần được đối chiếu theo từng pack. Sáu MP3 chưa tìm được ghi nhận nguồn/quyền trong tài liệu đã đọc. [CREDITS.txt](../../public/assets/pixel/CREDITS.txt#L1), [assets.ts](../../src/themes/03-nong-trai/pixel/assets.ts#L14), [Sprout Lands Asset Pack](https://cupnooble.itch.io/sprout-lands-asset-pack), [Sprout Lands UI Pack](https://cupnooble.itch.io/sprout-lands-ui-pack), [Sorry Pack](https://cupnooble.itch.io/sorry-package).
- Owner đối chiếu archive và điều khoản đúng phiên bản, lập bảng file → nguồn/quyền → cách phát, xin làm rõ quyền với sheet rời nếu chứng từ chưa đủ. File thiếu nguồn có thể thay bằng tài sản owner có quyền. Nhân vật nhận diện theo IP bên thứ ba cần đánh giá riêng. [Pokédex Snorlax](https://www.pokemon.com/us/pokedex/snorlax).
- Retest license/credit cùng artifact thật, bao gồm các thay đổi khi minify nếu có vendor code. Kết luận ở đây là khoảng trống bằng chứng cần owner xử lý.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED, **chặn bởi quyết định owner.** Bằng chứng thêm: chính `public/assets/pixel/CREDITS.txt` ghi "không phân phối lại", trong khi sheet được track trong repo công khai — clone repo là nhận sheet gốc, nặng hơn việc phát qua Pages. Sáu MP3 trong `public/assets/audio/` chưa có nguồn. Tên "Kabigon" là tên tiếng Nhật của một nhân vật có IP; cần owner xác nhận art hiện tại là vẽ lại và chấp nhận rủi ro cho quà phi thương mại. **Lựa chọn:** (a) repo private (giải quyết cùng KBG-002); (b) bỏ sheet khỏi Git, CI tải từ storage riêng lúc build; (c) xin phép tác giả. MP3: owner ghi nguồn/giấy phép vào CREDITS, hoặc thay bằng SFX sinh bằng `zzfx` (đã cài, hợp phong cách) — tôi có thể làm sau khi owner duyệt. Claude không tự kết luận về pháp lý.

<a id="kbg-008"></a>
### KBG-008 — Home đứng ngày khi qua nửa đêm và thư mùng 6 thiếu đường đọc lại

- **P2 · Lịch / ký ức · độ tin cậy cao · runtime.** Home chốt `today()` lúc mount. Chrome múi giờ Việt Nam mô phỏng qua 0h từ 05 sang 06/12, chương vẫn khóa và không có phong bì. Reload ở cùng mốc mở cả hai. Mở phong bì vào ngày 06 rồi trở lại ngày 08 trên cùng profile, nút thư biến mất. [HomeScreen.tsx](../../src/home/HomeScreen.tsx#L17), [HomeScreen.tsx](../../src/home/HomeScreen.tsx#L97), [HomeScreen.tsx](../../src/home/HomeScreen.tsx#L127).
- Người nhận chờ lúc sang ngày có thể tưởng món quà chưa có. Người vắng đúng ngày hoặc muốn đọc lại sau này thiếu đường vào thư Home. Giữ buổi mở đặc biệt vào mùng 6, đồng thời cho truy cập thư đã tới hạn từ nơi kín đáo do owner duyệt. Làm mới mốc khi qua nửa đêm và khi tab trở lại foreground.
- Retest trước/sau 0h, hide/restore tab và mở lại sau hai ngày, kiểm tra thư tương lai vẫn khóa theo trải nghiệm đã duyệt.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED. Xác nhận `HomeScreen.tsx:19` `useMemo(() => today(), [])`. **Giải pháp và cơ hội cảm xúc:** (1) hook `useToday()` hẹn giờ tới nửa đêm kế tiếp + làm mới khi `visibilitychange`; (2) nếu đang mở trang lúc sang mùng 6, biến chính khoảnh khắc đó thành nghi thức nhỏ: bầu trời sáng dần, phong bì rơi nhẹ xuống (tắt ở reduced motion); (3) **Hộp thư kỷ niệm**: icon phong bì nhỏ, kín đáo ở Home, chỉ liệt kê thư mùng 6 đã tới ngày, đọc lại theo nhịp người chơi; ngày mùng 6 vẫn giữ phong bì lớn như hiện tại. Thư tương lai không hiện tên hay số lượng. Effort S (1) + S (2) + M (3).

<a id="kbg-009"></a>
### KBG-009 — Bảng Hôm nay che trái tim ngay sau thao tác định vị

- **P2 · Art / mobile / cảm xúc · độ tin cậy cao · runtime.** Chrome touch 390×844, buổi tối và save giả có quả chín. Mở Hôm nay, chạm mục hái, camera đưa cây vào giữa nhưng bảng còn mở trên phần lớn tán và vùng thao tác. Thu gọn bảng thì tán tim và đèn ấm hiện rõ. Hái thử sau khi thu gọn làm số quả tăng 5→6. `farm-tree-target.png`, `farm-tree-clear.png`. [FarmGame.tsx](../../src/themes/03-nong-trai/FarmGame.tsx#L812), [FarmGame.tsx](../../src/themes/03-nong-trai/FarmGame.tsx#L856), [Extras.tsx](../../src/themes/03-nong-trai/ui/Extras.tsx#L23).
- Lối tắt hữu ích cho lúc quay lại. Một lần chạm thêm ở đúng thời điểm cảm xúc làm cây kém nổi bật. Thu gọn bảng khi lối tắt điều hướng tới cảnh, hoặc đặt điểm nhìn ngoài vùng HUD. Giữ nút mở lại dễ thấy.
- Retest cảnh cây ngày/đêm và reduced motion ở 390×844, 360×640, 844×390. Một thao tác định vị phải để lộ cả tán cây, quả và vùng chạm.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED (dựa trên ảnh runtime của Codex, Claude chưa tái hiện). **Giải pháp:** khi một mục Hôm nay có `go` điều hướng camera, tự thu gọn bảng thành nút nhỏ sau khi bấm; khi tới cây, có một nhịp lặng ngắn: đèn ấm ở gốc cây sáng lên nhẹ, quả chín nảy nhẹ một lần để mắt tìm được. Không thêm thông báo hay hạt mới. Retest 390×844, 360×640, 844×390, ngày/đêm, reduced motion. Effort S.
- **Fix (Claude · `f39cf4b` · typecheck exit 0, test 67/67, build exit 0; chưa kiểm browser):** FIXED. Màn ≤720 px rộng hoặc ≤520 px cao: bấm mục Hôm nay thì bảng tự thu gọn. Mục cây gọi `FarmScene.greetTree()`: camera tới rồi quả tim chín nảy một lần, quầng sáng ấm lên rồi dịu; chưa có quả thì cây "hít một hơi". Giảm chuyển động chỉ đưa camera tới. Cần screenshot retest các viewport Codex nêu.

<a id="kbg-010"></a>
### KBG-010 — Xem lại khoảnh khắc của hai chương đầu phụ thuộc chơi lại

- **P2 · Gameplay / ký ức · độ tin cậy cao về luồng, trung bình về ảnh hưởng lên người nhận.** Save chung chỉ lưu cờ hoàn thành. Menu mở bản chơi mới. Chương sao có mục tiêu tăng 12→24→36, thời gian và mạng. Màn 2/3 chiếu caption tự chạy mỗi cặp 6 giây. Chương bánh có chơi lại puzzle, chưa có đường trực tiếp đến đoạn kết đã mở. Nông trại cho đọc lại nội dung từ Hộp thư. [progress.ts](../../src/store/progress.ts#L4), [ThemeScreen.tsx](../../src/menu/ThemeScreen.tsx#L88), [levels.ts](../../src/themes/01-kabigon/levels.ts#L13), [StarCatchLevel.tsx](../../src/themes/01-kabigon/StarCatchLevel.tsx#L204), [BakeryLevel.tsx](../../src/themes/02-tiem-banh/BakeryLevel.tsx#L90), [FarmGame.tsx](../../src/themes/03-nong-trai/FarmGame.tsx#L879).
- Runtime đã thấy retry khi để nhân vật đứng yên và cảnh thưởng qua lối tắt QA có sẵn, chưa đo tỷ lệ thắng thật. Chơi lại tạo giá trị với người thích thử thách. Ràng buộc này cũng làm việc đọc lại khó hơn với người muốn chỉ ghé thăm. Cân nhắc nút xem lại dựa trên cờ đã hoàn thành, có điều khiển nhịp đọc. Nếu cần chế độ hỗ trợ ở lần đầu, kiểm chứng sau vài lượt chơi tự nhiên rồi chọn mức phù hợp.
- Retest save cũ có cờ hoàn thành, đọc từ đầu tới cuối, thoát và vào lại. Giữ thứ tự mở lần đầu và kiểm tra người chơi vẫn chọn được replay trò chơi.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED, **phản biện phần độ khó:** đồng ý không nới độ khó khi chưa có playtest tự nhiên. Ưu tiên tách "xem lại" khỏi "chơi lại". **Giải pháp (tính năng lớn, cần proposal riêng + Codex design review):** trên thẻ màn đã hoàn thành thêm nút "Xem lại" mở thẳng cảnh thưởng/đoạn kết từ cờ `completed`, caption chạm để qua (vẫn tự chạy nếu không chạm) thay vì cố định 6 s. Nút Chơi vẫn là hành động chính. Không đổi save schema (chỉ đọc cờ có sẵn). Effort M.

<a id="kbg-011"></a>
### KBG-011 — Cài đặt giảm chuyển động và âm thanh chưa bao phủ hành trình quà

- **P2 · Comfort · độ tin cậy cao về chuyển động/cấu trúc điều khiển, N/A về nghe thực tế.** Trong Chrome bật reduce, khi mở thư Home hộp thoại vẫn trượt và scale bằng GSAP, runtime đọc transform xấp xỉ `scale(.982)` và `translateY(12.3px)` ở mẫu 180 ms. CSS tắt animation/transition, một số FX Farm đã xử lý riêng. Home và hai chương đầu thiếu điều khiển âm chung trong UI đã rà. Nút Farm chỉ điều khiển musicBox, SFX đi đường riêng. [Dialog.tsx](../../src/ui/Dialog.tsx#L53), [styles.css](../../src/styles.css#L435), [HomeScreen.tsx](../../src/home/HomeScreen.tsx#L56), [BakeryLevel.tsx](../../src/themes/02-tiem-banh/BakeryLevel.tsx#L73), [FarmGame.tsx](../../src/themes/03-nong-trai/FarmGame.tsx#L708).
- Có thể dùng chung preference giảm chuyển động ở fade, đối thoại, cảnh thưởng và FX có dịch chuyển rõ. Thêm điều khiển âm thanh trước khi mở thư và qua đổi chương, đồng thời giữ tín hiệu thị giác khi tắt âm. Chọn phạm vi sau khi nghe lại trên thiết bị đại diện.
- Retest hai giá trị của media query, mở thư, chuyển chương, xem lại mốc, âm lượng sau reload và khả năng đọc hết ở chế độ yên tĩnh.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED. Xác nhận `Dialog.tsx:55-57` animate `y`/`scale` bất kể `reducedMotion()` trong `core/motion.ts`. **Giải pháp:** helper chung `motionSafe()` cho GSAP: ở reduced motion chỉ fade opacity, không dịch/scale; áp vào Dialog, chuyển cảnh, cảnh thưởng sao, phong bì. Âm thanh: một nút loa nhỏ toàn cục (Home + mọi chương), lưu preference, gói cả Howler, musicBox farm và zzfx; khi tắt tiếng vẫn giữ tín hiệu hình. Mức âm/khoảng lặng ở reveal chỉ chỉnh sau khi owner nghe trên thiết bị thật. Effort S–M.
- **Fix (Claude · `f39cf4b` · typecheck exit 0, test 67/67, build exit 0; chưa kiểm browser):** PARTIAL (phần nông trại). Nút loa farm gọi `Howler.mute` nên tắt cả nhạc lẫn SFX (cả hai đi qua master gain của Howler); rời farm trả lại tiếng. Nhãn đổi thành "Tắt/Bật âm thanh". Dialog chung và nút loa toàn cục chưa sửa, giữ ACCEPTED.

<a id="kbg-012"></a>
### KBG-012 — Bản offline dùng font dự phòng thay cho font pixel

- **P2 · PWA / art · độ tin cậy cao · runtime + build.** Sau khi service worker điều khiển trang, ngắt mạng, reload và vào farm. Game lên ready nhưng hai font `FmPixel` và `FmTitle` ở trạng thái `error` trong Chrome. Font là TTF local, glob precache không gồm TTF. [vite.config.ts](../../vite.config.ts#L26), [pixelUi.ts](../../src/themes/03-nong-trai/pixel/pixelUi.ts#L24).
- Game vẫn vào được, typography của UI và chữ raster trong cảnh có thể thay đổi. Thêm font đang dùng vào precache, giữ fallback và kiểm tra dấu tiếng Việt, kích thước chữ, layout trước/sau.
- Retest cache mới và nâng cấp từ SW cũ, ở subpath thật của Pages hoặc tương đương, rồi reload offline và kiểm tra hai font báo `loaded`.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED. Xác nhận `vite.config.ts:27` glob thiếu `ttf`. **Giải pháp:** thêm `ttf` (hoặc chuyển sang `woff2` nếu giảm dung lượng đáng kể), giữ fallback. Kiểm dấu tiếng Việt trên VT323/Tiny5 sau khi cache. Effort S.
- **Fix (Claude · `f39cf4b` · typecheck exit 0, test 67/67, build exit 0; chưa kiểm browser):** FIXED. `vite.config.ts` thêm `ttf,woff2` vào `globPatterns`; build: precache 73 mục / 5.339,99 KiB (trước 71 / 4.955,90). Retest offline và nâng cấp SW cần browser.

<a id="kbg-013"></a>
### KBG-013 — Ô puzzle thiếu tên truy cập, hộp thoại chung thiếu quản lý focus

- **P2 · Accessibility · độ tin cậy cao · runtime + mã.** Hai màn trang trí và giao bánh có button cho ô với SVG, runtime không thấy tên của ô mẫu đã kiểm tra, ô đường có innerText rỗng. Hộp thư Home không có `role=dialog`/ `aria-modal`, Escape giữ hộp mở. Bảng nông trại riêng đã hỗ trợ Escape, tạo tiền lệ tái sử dụng. [DecoratePuzzle.tsx](../../src/themes/02-tiem-banh/DecoratePuzzle.tsx#L120), [DeliveryPuzzle.tsx](../../src/themes/02-tiem-banh/DeliveryPuzzle.tsx#L175), [Dialog.tsx](../../src/ui/Dialog.tsx#L75), [Panels.tsx](../../src/themes/03-nong-trai/ui/Panels.tsx#L33).
- Đặt tên ô theo hàng/cột, trạng thái và hành động, báo feedback bằng chữ. Cho focus vào tiêu đề/nút phù hợp, giữ focus trong dialog và trả lại điểm mở, xử lý Escape theo tính chất từng cảnh. Tránh đọc trước nội dung chưa đến lượt.
- Retest chỉ với bàn phím và screen reader, mỗi lần đổi bước nghe đúng trạng thái, hoàn thành hoặc thoát và tiếp tục được. Cần retest với VoiceOver hoặc NVDA trên thiết bị đại diện.
- **Phản hồi developer (Claude · 06/12/2026 · đọc mã tại `8565909` + typecheck/test; chưa tái hiện browser):** ACCEPTED. **Giải pháp:** `aria-label` cho ô theo hàng/cột/trạng thái (text trong `dialogue.ts` của Tiệm Bánh), vùng `aria-live=polite` cho phản hồi đúng/sai; Dialog chung thêm `role=dialog`, `aria-modal`, focus vào nút chính khi mở, trap focus, trả focus về điểm mở. Escape chỉ đóng hộp có thể bỏ qua (thư, bí mật), không bỏ qua thoại cốt truyện. Không đọc trước nội dung chưa tới lượt. Effort M.
