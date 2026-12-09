# Agent handoff

Chỉ ghi nội dung an toàn cho repo công khai. Mỗi phiên thêm entry mới; không ghi thông tin riêng tư, thư bí mật hay screenshot nhạy cảm. Đọc `WORKFLOW.md` trước.

## Trạng thái khởi tạo

- Baseline audit: NOT STARTED.
- Implementation: không có thay đổi game từ việc tạo bộ tài liệu này.
- Next: Codex baseline audit; Claude phản hồi; owner duyệt backlog.

## Mẫu entry (copy cho mỗi phiên)

- Session ID / date / agent / role:
- Task / owner-approved scope:
- Branch / base SHA / reviewed SHA / dirty diff scope:
- Goal (emotion/art/gameplay/technical):
- Relevant skills:
- Proposal / alternatives / acceptance criteria (if applicable):
- Changed files or reviewed scope:
- Decisions / reasons / disputes:
- Finding IDs (see `audit/FINDINGS.md`):
- Tests and evidence (command + actual result; skipped + reason; redacted local reference):
- Open risks / limitations:
- Next action / responsible agent / approval required:

## 2026-12-06 · KBG-AUDIT-BASELINE · Codex

- **Vai trò và phạm vi.** Independent Full Game Audit do owner yêu cầu, ưu tiên cảm xúc, nghệ thuật, sự dễ thương và trải nghiệm người nhận. Rà từ Home qua ba chương, bao gồm build, save/lịch, accessibility, performance, privacy, quyền tài sản và PWA. Chỉ sửa ba tài liệu review.
- **Revision.** `feat/farm-phase1-2` tại `8565909fdb02a0a76f50105701f29643a9cc30a9`. Workspace sạch lúc chốt. Diff cuối phiên gồm `docs/audit/AUDIT_REPORT.md`, `docs/audit/FINDINGS.md`, `docs/HANDOFF.md`. Evidence browser ở `.audit-local/runtime/` với context/origin local và save giả.
- **Skill.** Bộ full audit theo AGENTS, thêm critical thinking, accessibility và các skill về narrative, cozy art/pixel, puzzle, farm economy và audio. Danh sách và độ phủ chi tiết ở [AUDIT_REPORT.md](audit/AUDIT_REPORT.md).
- **Quyết định reviewer.** HOLD. `KBG-001` là P0 đường xóa save production, xác nhận từ đường import và artifact. `KBG-002`–`KBG-007` là P1 cần xử lý trước release, gồm phạm vi công khai, Tiệm Bánh ngang, ghi đè giữa tab, bàn phím, lỗi tải asset và quyền phân phối. `KBG-008`–`KBG-013` là P2, ưu tiên làm rõ Cây Thương Thương khi điều hướng tới, giữ đường xem lại và hỗ trợ đọc thoải mái. Mọi mục đang OPEN. [FINDINGS.md](audit/FINDINGS.md)
- **Kết quả kiểm.** Typecheck exit 0, unit suite 64/64, build exit 0, cài từ cache trên snapshot HEAD exit 0, `npm audit --omit=dev` exit 0 với 0 advisory. Chrome preview 1280×800, 390×844 và 844×390. Đã đi luồng Home, sao/retry và ba cảnh thưởng sao qua lối tắt có sẵn, hoàn thành ba puzzle bakery desktop, nhận sổ nông trại và xác minh cột mốc với fixture. Test qua 0h, hai tab, offline root/subpath, save JSON hỏng và asset fail đã chạy. Bảng chi tiết, giới hạn và điểm tạm 70,55/94 ở báo cáo.
- **Điều còn mở.** Chưa nghe âm thanh thật, hoàn thành tự nhiên cả ba màn sao, chơi hết tutorial farm và các mùa, chạy trên thiết bị thật hoặc xác minh nâng cấp PWA từ bản trước. Không có dữ liệu phản ứng của người nhận. Chưa kiểm tra bản Pages đang chạy hoặc phạm vi lịch sử remote.
- **Bàn giao.** Owner duyệt thứ tự và phạm vi sửa, xác nhận chính sách tiết lộ nội dung và quyền asset. Claude phản hồi từng ID trong finding và bàn giao revision sửa kèm bằng chứng. Codex re-audit trên revision mới. Owner quyết định phát hành sau re-audit.

## 2026-12-06 · KBG-RESPONSE-BASELINE · Claude Code

- **Vai trò và phạm vi.** Lead Developer & Creative Director. Owner yêu cầu xác minh, phản biện từng finding baseline và đề xuất roadmap; chưa duyệt sửa source. Chỉ sửa `docs/audit/FINDINGS.md` (trường phản hồi developer, cột Status), `docs/planning/BACKLOG.md`, `docs/HANDOFF.md`. Không sửa nội dung evidence của reviewer.
- **Revision.** `feat/farm-phase1-2` tại `8565909`. Dirty diff trước phiên: ba tài liệu của Codex (`HANDOFF.md`, `AUDIT_REPORT.md`, `FINDINGS.md`) chưa commit; phiên này thêm phản hồi vào chúng và `BACKLOG.md`. Không đụng `AUDIT_REPORT.md`.
- **Cách xác minh.** Đọc mã tại các dòng Codex dẫn và vùng lân cận. Không chạy browser; KBG-003, KBG-009 chấp nhận dựa trên evidence runtime của Codex. `npm run typecheck` exit 0; `npm test` 64/64 pass. Chưa chạy build (không đổi mã).
- **Kết luận.** 13/13 ACCEPTED, không dispute. KBG-002, KBG-007 cần owner quyết định. Phát hiện thêm khi xác minh KBG-001: mọi cờ URL thử nghiệm (`?farmdev`, `?farmhour`, `?farmseason`, `?date`, `?all`) đều sống ở production; `?farmdev` lưu `clockOffset` vào save nên lệch giờ vĩnh viễn. Đề nghị Codex ghi nhận vào KBG-001 hoặc ID mới. Thêm ghi chú: `CREDITS.txt` cấm phân phối lại sheet trong khi sheet được track trong repo công khai (KBG-007). Phản biện KBG-002: site tĩnh không giữ được bí mật bằng mã client; rủi ro chính là repo công khai, không chỉ bundle.
- **Roadmap.** G0 hotfix an toàn → G1 luồng chính P1 → G2 khoảnh khắc cảm xúc/thoải mái → G3 "Xem lại" (cần proposal + Codex design review); song song owner quyết định quyền riêng tư và quyền asset. Chi tiết trong [BACKLOG.md](planning/BACKLOG.md).
- **Rủi ro mở.** Hôm nay là mùng 6/12/2026, chương nông trại mở; nếu Pages đang phát `8565909`, KBG-001 và cờ `?farmdev` đang sống. Âm thanh chưa nghe. Chưa kiểm tra bản Pages thật.
- **Next.** Owner duyệt giai đoạn và trả lời KBG-002/KBG-007. Claude triển khai phạm vi đã duyệt, ghi SHA và bằng chứng. Codex re-audit.

## 2026-12-06 · KBG-FIX-CH3 · Claude Code

- **Phạm vi owner duyệt.** Sửa chương 3 trước, mục 1–7: KBG-001 (tắt luôn `?date`, `?all` ở production; không migration `clockOffset`), KBG-004, KBG-006, KBG-012, KBG-009, phần farm của KBG-005 và KBG-011.
- **Revision.** Base `8565909` → fix `f39cf4b` trên `feat/farm-phase1-2`. Các tài liệu (`FINDINGS.md`, `BACKLOG.md`, `HANDOFF.md`, `AUDIT_REPORT.md` của Codex) vẫn chưa commit.
- **Thay đổi.** Mới: `src/core/qa.ts`, `src/core/qa.test.ts`, `src/themes/03-nong-trai/tabGuard.ts`, `src/ui/LoadBoundary.tsx`. Sửa: `dates.ts`, `clock.ts`, `seasons.ts`, `store.ts` (export `SAVE_KEY`, listener `storage`), `FarmGame.tsx`, `FarmScene.ts` (`greetTree`), `ui/Extras.tsx`, `ui/Panels.tsx`, `farm.css`, `farm-pixel.css`, `dialogue.ts` (`LOADING`, `ELSEWHERE`, nhãn loa), `home/text.ts` (`LOAD_FAIL`), `App.tsx`, `vite.config.ts`, `package.json` (`build:qa`), `.gitignore`, `README.md`. Không đổi save schema, data/pacing hay art.
- **Kiểm tra.** `npm run typecheck` exit 0; `npm test` 6 file / 67 ca pass (thêm 3 ca QA gate); `npm run build` exit 0, precache 73 mục / 5.339,99 KiB. Không chạy browser: chưa có screenshot cho thẻ lỗi tải, thẻ nhiều tab, `greetTree`, viền focus; chưa nghe âm thanh; chưa test offline/SW.
- **Rủi ro mở.** Trình duyệt không có BroadcastChannel chỉ còn lớp `storage` rehydrate (khoảng race ms giữa hai lần ghi). `LoadBoundary` cũng bắt lỗi render thật, nút Tải lại có thể lặp nếu lỗi do code. Ngưỡng thu gọn bảng Hôm nay (≤720×≤520) lấy theo mặc định có sẵn. Câu chữ mới cần owner đọc duyệt giọng văn.
- **Next.** Owner duyệt câu chữ mới và quyết định push. Codex re-audit `f39cf4b` (KBG-001/004/006/009/012, một phần KBG-005/011) với browser. Còn lại: G1 Tiệm Bánh ngang, bàn phím Home/menu, G2–G3, KBG-002/007 chờ owner.


## 2026-12-07 · KBG-CH3-SECRETS · Claude Code

- **Phạm vi owner duyệt.** Thêm 11 trứng màu cho chương 3 (owner chọn từ danh sách ý tưởng): Kabigon trở mình (7 chạm), bù nhìn nháy mắt + đồ theo mùa (5 chạm; mũ len mùa Đông, cành mai mùa Tết), cối xay gió quay tít tung cánh hoa (6 chạm), cá koi nổi lên → gợn sóng trái tim, kính thiên văn 22h–4h → chòm sao trái tim, đèn lồng sáng như sóng lúc 06:06, giao thừa → pháo hoa ban đêm + Corgi đội mũ lân (05–08/02/2027), ngày mưa Corgi trốn trong nhà ló mũi + hắt xì, để yên gần nhà chó → Corgi nằm ngửa đòi gãi bụng, Mèo Mun (3 đơn có món mèo thích) dẫn tới hộp quà giấu (+3 tim, một lần) rồi ngủ ở đó, Chị Vịt Bầu (5 chạm vào hình trong bảng đơn) → câu tám chuyện hiếm. Không làm trang sưu tầm (mục 16 chưa được chọn).
- **Revision.** Base `510f2c7` trên `feat/farm-phase1-2`, diff chưa commit.
- **Thay đổi.** Mới: `secrets.test.ts`. Sửa: `data.ts` (`SecretId`, `SECRETS`), `dialogue.ts` (`SECRET_TEXT`), `store.ts` (trường lưu `secrets: { found, cat }`, `findSecret`, `openCatStash`, đếm đơn Mèo Mun trong `fulfillOrder`), `seasons.ts` (`tetDay`), `layout.ts` (`OBJ.catNook`), `pixel/art.ts` + `pixel/assets.ts` (bù nhìn 3 kiểu × nháy mắt, Corgi mũ lân / ló mũi / nằm ngửa, Mèo Mun, hộp quà), `FarmScene.ts` (bù nhìn và cối xay gió bấm được, koi, đèn lồng, pháo hoa, chế độ Corgi), `FarmGame.tsx` (đếm chạm, nối sự kiện), `ui/Panels.tsx` (hình khách bấm được), `ui/Extras.tsx` (`StarSky`), `farm-pixel.css`, `core/sfx.ts` (twinkle, sneeze, meow, quack, whoosh).
- **Save.** Trường mới `secrets` được `sanitize` bổ sung mặc định; save cũ nạp được (có test). Không đổi `v`/version.
- **Kinh tế.** Quà Mèo Mun +3 tim một lần; các trứng khác không cho tài nguyên. Không chạy lại `pacing.test.ts` riêng (nằm trong `npm test`, pass).
- **Kiểm tra.** `npm run typecheck` exit 0; `npm test` 7 file / 72 ca pass (thêm 5 ca); `npm run build` exit 0, precache 73 mục / 5.362,77 KiB. Không chạy browser: chưa xem pixel art mới, chưa nghe sfx mới, chưa thử chạm thực tế. QA: `?farmhour=6.1` (06:06), `?farmhour=23` (sao), `?farmweather=rain`, `?date=2027-02-05&farmhour=21` (Tết).
- **Rủi ro mở.** Ngày giao thừa 05/02/2027 giả định Tết Đinh Mùi là 06/02/2027 (khớp test mùa có sẵn) — owner xác nhận. Đèn lồng 06:06 và chòm sao chỉ thấy nếu đã mua đèn lồng / kính thiên văn (kính mở ở mùa 6). Lời thoại mới cần owner duyệt giọng văn. Bù nhìn và cối xay gió giờ bấm được nên có thể chặn cú bấm sát mép ruộng (đã giới hạn trong khung sprite).
- **Next.** Owner chơi thử, duyệt lời thoại và quyết định commit. Codex review diff (visual + emotional + save).

## 2026-12-07 · KBG-CH3-CHEAT · Claude Code

- **Phạm vi owner duyệt.** Nút 🔧 trong nông trại (chỉ dev / `build:qa`) mở menu cheat theo tab: Kịch bản, Thời gian, Tài nguyên, Nông trại, Cây & thư, Trứng màu, Bản lưu. Chỉ chương 3.
- **Revision.** Base `8812a58` trên `feat/farm-phase1-2`, diff chưa commit.
- **Thay đổi.** Mới: `qa/cheats.ts` (thao tác trạng thái + 5 kịch bản), `qa/CheatMenu.tsx` (nạp lười), `qa/cheats.test.ts`. Sửa: `store.ts` (`QA_SAVE`, `SAVE_KEY` = `kabigon.farm.qa` khi `?cheat`; `QA_PENDING` nạp/xoá bản lưu sau khi tải lại), `FarmScene.ts` (`forceBelly`, `koiSurface`), `FarmGame.tsx` (nút + menu), `ui/Panels.tsx` (export `Sheet`), `farm-pixel.css`.
- **An toàn production.** Gate `import.meta.env.DEV || import.meta.env.MODE === 'qa'` viết thẳng tại chỗ `lazy(import())` để Vite thay hằng số. Bằng chứng gián tiếp: build production precache 73 mục (bằng trước khi thêm cheat; bản gate qua `QA_ENABLED` import từ module khác cho 78 mục), `build:qa` có chunk `CheatMenu-*.js` 12,92 kB. Chưa grep trực tiếp `dist/` (công cụ bị chặn) — Codex nên grep `Menu cheat` trong `dist/`. Chuỗi `kabigon.farm.qa` có thể còn trong bundle production (hằng số trong store), không chạy được vì `QA_SAVE` luôn false.
- **Bản lưu.** Không có `?cheat` thì menu sửa bản lưu dev thường (có hộp xác nhận trước khi ghi đè/nạp kịch bản). Thời gian đổi bằng tải lại trang với `?date`, `?farmhour`, `?farmweather`, `?farmdev`; `?farmdev` ghi `clockOffset` vào bản lưu đang dùng.
- **Kiểm tra.** `npm run typecheck` exit 0; `npm test` 8 file / 77 ca pass (thêm 5 ca cheat); `npm run build` exit 0 (73 mục / 5.363,62 KiB); `npm run build:qa` exit 0. Chưa chạy browser: chưa bấm thử menu, kịch bản, tải lại trang, xuất/nhập JSON.
- **Next.** Owner thử `npm run dev` → `?all&play=nong-trai&cheat`. Codex xác minh bundle production không chứa menu.
- **Bổ sung (cùng phiên).** Thêm 3 tab: *Màn hiện lên* (thẻ chào, quà ghé thăm theo lần, chào mùa 1–6, mở thư bất kỳ, cây nở hoa, mở đầu, sổ đỏ, nhảy bước hướng dẫn), *Sự kiện* (bướm vàng/thường, cỏ/sâu/đất khô, ép kết quả câu cá, ép món chợ phiên, đơn theo khách, đủ mục tiêu mùa, đủ huy hiệu), *Kiểm tra* (giả lập giảm chuyển động, tab khác, lỗi tải hình, FPS, `?farmlite`, camera tới từng khu + zoom, chụp PNG cảnh Pixi). Hook mới chỉ cho QA: `qaForce` (store, kiểm tra sau `QA_ENABLED`), `forceReducedMotion` (core/motion.ts, thêm class `qa-reduced-motion`), `fakeElsewhere` (tabGuard), `FarmScene.spawnButterfly(gold)` / `snapshot()` / `zoomLevel()`, `?farmlite`. Kiểm tra: typecheck exit 0; test 78/78; build production 73 mục / 5.364,77 KiB; `build:qa` chunk `CheatMenu` 18,88 kB. Chưa chạy browser.

## 2026-12-07 · KBG-CH3-GIFTCODE · Claude Code

- **Phạm vi owner duyệt.** Mã quà (gift code) cho chương 3: phần thưởng game thuần (xu / tim / phân bón), mỗi mã đổi 1 lần cho mỗi bản lưu, ô nhập là tab "Mã quà" trong Sổ tay. Không kèm lời nhắn, không hạn ngày, không phiếu hẹn hò / đồ trang trí.
- **Revision.** Base `012e398` trên `feat/farm-phase1-2`, diff chưa commit.
- **Thay đổi.** Mới: `giftCode.ts` (chuẩn hoá: bỏ dấu, bỏ ký tự ngoài A–Z0–9, viết hoa; SHA-256 qua Web Crypto với tiền tố muối), `giftCode.test.ts`, `scripts/giftcode.mjs` + `npm run giftcode`. Sửa: `data.ts` (`GIFT_CODES` hash → `StreakGift`, đang rỗng), `store.ts` (trường lưu `codes`, `redeemCode`, lỗi `badCode`), `dialogue.ts` (`GIFT_CODE`, `BOOK.tabs.code`), `ui/Panels.tsx` (`CodeTab`), `FarmGame.tsx` (`onRedeem`, tách `rewardAt` từ `rewardFx`), `farm-pixel.css` (`.fm-code*`), `package.json`.
- **Riêng tư.** Repo chỉ chứa hash, không chứa mã gốc. Đây là che giấu, không phải bảo mật: không có server, người sửa bản lưu vẫn tự cộng được tài nguyên; mã ngắn có thể dò được bằng từ điển, nên dùng mã ≥ 8 ký tự khó đoán.
- **Save.** Trường mới `codes` được `sanitize` bổ sung mặc định; save cũ nạp được (có test). Không đổi `v`/version.
- **Kinh tế.** Phần thưởng do owner tự đặt cho từng mã; chưa có mã nào nên pacing không đổi.
- **Kiểm tra.** `npm run typecheck` exit 0; `npm test` 9 file / 83 ca pass (thêm 5 ca); `npm run build` exit 0, precache 73 mục / 5.368,50 KiB. Không chạy browser: chưa xem tab mới, khung ô nhập, bàn phím mobile. Web Crypto chỉ có ở secure context (https / localhost); mở dev qua IP LAN sẽ báo `noCrypto`.
- **Bổ sung (cùng phiên).** Owner yêu cầu tặng cả nông sản: `GiftCodeReward = StreakGift & { items }` (`data.ts`), `redeemCode` cộng vào kho qua `addItems`, `Result.items` + hiệu ứng bay về Kho (`FarmGame.tsx`), script nhận khoá ItemId (vd `strawberry=10`). Test thêm kiểm tra nông sản; typecheck exit 0, test 83/83, build exit 0 (73 mục / 5.368,78 KiB).
- **Bổ sung 2 — tặng hạt giống.** Trường lưu mới `seeds` (túi hạt được tặng; `sanitize` mặc định `{}`). `plant` dùng hạt tặng trước (không trừ xu, `Result.free`), hết mới trả xu; vẫn cần đủ cấp / đúng mùa. Bảng chọn hạt hiện số hạt được tặng; script nhận `seed:<cây>=n`. Mã đầu tiên đổi từ tặng nông sản sang tặng hạt (ai đã đổi trước đó giữ phần nông sản cũ). Typecheck exit 0, test 86/86 (gồm test của phiên Ghé thăm chưa commit). Chưa xem trên browser.
- **Next.** Owner tạo mã bằng `npm run giftcode -- MAQUA coins=… hearts=… fertilizer=… strawberry=…` seed:…, dán dòng vào `GIFT_CODES`, duyệt câu chữ và quyết định commit. Codex review diff (UI + save + privacy).

## 2026-12-07 · KBG-CH3-BUMPER · Claude Code

- **Phạm vi owner yêu cầu.** Hái có tỉ lệ nhận gấp đôi nông sản ("được mùa").
- **Thay đổi.** `data.ts` (`BUMPER = { chance: 0.1, factor: 2 }`), `store.ts` (`harvest`: nhân phần còn lại sau cỏ/sâu/khô, XP không đổi, `lost` chỉ tính phần mất do chăm sóc, `Result.double`), `FarmGame.tsx` (lấp lánh + chime + món bay thêm + toast), `dialogue.ts` (`SAY.bumper`), `pacing.test.ts` (sản lượng kỳ vọng ×1,1), `store.test.ts` (cố định `Math.random` cho ca cũ, thêm 2 ca được mùa). Không đổi save.
- **Kiểm tra.** `npx vitest run` 88/88 pass (gồm pacing 13/13). Typecheck hiện FAIL nhưng mọi lỗi nằm ở `store.ts` do refactor `FarmSave`/cloud save của phiên khác đang làm dở cùng file; chưa xác minh typecheck riêng cho thay đổi này. Chưa chạy browser.
- **Next.** Owner duyệt tỉ lệ 10%. Commit tách khỏi phần cloud save / Ghé thăm khi phiên kia ổn định `store.ts`.

## 2026-12-07 · KBG-CH3-NIGHTBUGS · Claude Code

- **Phạm vi owner yêu cầu.** Côn trùng đêm xuất hiện nhiều, nhiều loại dễ thương, bắt được xu.
- **Thay đổi.** `data.ts` (`NIGHT_BUGS` 4 loại: đom đóm, bướm trăng, bướm hồng, bướm sao hiếm; `NIGHT_BUG_SPAWN` 5–10 s/con, tối đa 6), `pixel/art.ts` + `pixel/assets.ts` (`nightBug`, 2 khung cánh mỗi loại), `FarmScene.ts` (`updateNightBugs`, `spawnNightBug`: hình + quầng sáng ở lớp glow, vùng bấm vô hình ở objects; chỉ khi tối < `NIGHT_LIGHT_THRESHOLD`, không mưa; sự kiện `nightBug` tuỳ chọn để trang Ghé thăm không sinh côn trùng), `store.ts` (`catchNightBug`: xu theo loại + cấp, bướm sao 25% cho 1 tim; tính vào nhiệm vụ bắt bướm; không thêm trường lưu), `FarmGame.tsx`, `dialogue.ts` (`NIGHT_BUG_NAME`), `qa/CheatMenu.tsx` (nút gọi từng loại), `store.test.ts` (+2 ca). Thiêu thân quanh cửa sổ giữ nguyên (trang trí).
- **Kinh tế.** Chưa đưa vào `pacing.test.ts` (bướm ngày cũng chưa có). Ước tính một lần ghé tối bắt ~10 con ≈ 60–120 xu ở cấp thấp; chỉnh ở `NIGHT_BUGS` / `NIGHT_BUG_SPAWN`.
- **Kiểm tra.** Typecheck exit 0; test 96/96 (gồm test của phiên cloud/Ghé thăm chưa commit); build exit 0 (81 mục / 5.614,11 KiB, gồm phần chưa commit của phiên khác). Chưa chạy browser: chưa xem pixel art, độ sáng quầng, cảm giác chạm. QA: `?farmhour=22` + menu cheat › Sự kiện.

## 2026-12-07 · KBG-CH3-POINTER · Claude Code

- **Phạm vi owner chọn.** Chuột phải huỷ chọn dụng cụ; thêm dụng cụ "Chuột" (`pointer`) đứng đầu thanh, chọn sẵn: con trỏ pixel thường của UI, bấm ô đất chỉ hiện ghi chú, không dùng công cụ; chuột phải quay về Chuột.
- **Thay đổi.** `data.ts` (`ToolId` thêm `pointer`), `dialogue.ts` (`TOOLS.pointer`), `ui/Hud.tsx` (`TOOL_ORDER`, phím số dời: 1 = Chuột, 2 = Giỏ…), `art/pixelIcons.ts` + `art/common.tsx` (icon mũi tên), `FarmGame.tsx` (mặc định `pointer`, nhánh `pointer` trong thao tác ô đất, `cancelTool`, `contextmenu` trên canvas, `cursorStyles` Pixi → `--ui-cursor*`, không hiện hình công cụ theo chuột khi cầm Chuột), `FarmScene.ts` (`onDown` bỏ qua nút chuột ≠ trái → chuột phải/giữa không còn kéo cảnh).
- **Kiểm tra.** Typecheck exit 0; test 97/97; build exit 0. Chưa chạy browser. Rủi ro: thanh công cụ 7 nút trên màn ≤ 390 px có thể phải cuộn ngang (`overflow-x: auto` có sẵn); hướng dẫn bước 0 vẫn nhắc chọn Giỏ.

## 2026-12-09 · Chấm đỏ "!" chỗ có quà · Claude Code

- **Phạm vi.** Owner yêu cầu trực tiếp: thêm dấu đỏ ở các mục có thể nhận thưởng để dễ tìm.
- **Branch.** `feat/farm-phase1-2`, base `e887378`, diff chưa commit (chung với các thay đổi farm khác đang dở).
- **Thay đổi.** `ui/Panels.tsx`: tách `bookCounts()` theo tab (today/seasons/collection), `useBookBadge` cộng tổng như cũ; thêm `ClaimDot` trên tab Sổ tay có quà, nhiệm vụ xong chưa nhận, thưởng ngày, mục tiêu mùa đạt, huy hiệu bộ sưu tập, đơn hàng đủ hàng. `farm.css` + `farm-pixel.css`: `.fm-dot` (tròn ở skin thường, vuông + nhún theo bước điểm ảnh ở skin pixel), tắt animation khi `prefers-reduced-motion`.
- **Kiểm tra.** `npm run typecheck` pass; `npm test` 100/100 pass; `npm run build` pass. Chưa xem bằng trình duyệt.
- **Rủi ro.** Vị trí chấm trên tab trong vùng cuộn có thể bị cắt nhẹ ở màn hẹp; cần nhìn thực tế.

## 2026-12-09 · Menu cheat cho tài khoản giver trên bản phát · Claude Code

- **Phạm vi.** Owner yêu cầu: bản build production có nút 🔧 cho tài khoản của owner.
- **Thay đổi.** `src/cloud/cheatAccess.ts` (context `CheatAccess`), `CloudGame.tsx` bọc `ActiveGame` với `role === 'giver'` (từ `app_metadata.kabigon_role`, chỉ máy chủ sửa được). `FarmGame.tsx`: nút hiện khi `QA_ENABLED || giver`. `qa/CheatMenu.tsx`: ở bản phát ẩn tab Kịch bản / Thời gian / Bản lưu và nút cần tham số URL (giao thừa, `?farmlite`), vì production bỏ qua tham số QA; không mở lại tham số URL để tránh `?farmreset`/`?date` chạy trên máy của bé.
- **Ảnh hưởng.** Cheat sửa bản lưu tài khoản giver, đồng bộ lên `farm_saves` của giver; không chạm save của recipient. Chunk `CheatMenu` có trong `dist` nhưng chỉ tải khi giver bấm nút.
- **Kiểm tra.** Typecheck pass; test 100/100; build pass. Chưa thử đăng nhập thật trên bản build.

## 2026-12-09 · Mã quà online cho giver · Claude Code

- **Phạm vi.** Owner duyệt đề xuất: anh (giver) tạo mã quà ngay trong game, bé (recipient) nhập là nhận, không cần deploy.
- **Server.** `supabase/migrations/202612090001_gift_codes.sql`: bảng `kabigon_social.gift_codes` (chỉ hash SHA-256, RLS bật, không policy, revoke hết), RPC `kabigon_create_gift_code` / `kabigon_list_gift_codes` / `kabigon_delete_gift_code` (giver) và `kabigon_redeem_gift_code` (recipient, idempotent cho cùng người đổi). Trần quà: xu 5000, tim 50, phân 50, mỗi loại hạt/nông sản 99 — khớp `GIFT_LIMITS` trong `data.ts`.
- **Client.** `src/cloud/accountRole.ts` (thay `cheatAccess.ts`, context vai trò), `src/cloud/giftCodes.ts`, `ui/GiftCodeMaker.tsx` (form + danh sách, chỉ giver thấy trong tab Mã quà), `giftCode.ts` (`sanitizeGiftReward`, `randomCode`), `store.redeemCode(hash, online?)`, `FarmGame.onRedeem` async: mã tĩnh trước, không có thì recipient hỏi máy chủ; chống cộng trùng bằng `codes` trong bản lưu. Lời nhắn hiện bằng dialog sau khi nhận.
- **Kiểm tra.** Typecheck pass; test 103/103 (thêm 3 test lọc quà / đổi một lần / mã ngẫu nhiên); build pass. Chưa chạy migration trên Supabase thật, chưa thử đăng nhập hai vai trò trên trình duyệt.
- **Rủi ro.** Chưa chạy migration thì giver thấy "chưa tạo được mã", recipient đổi mã lạ báo lỗi mạng; mã tĩnh không ảnh hưởng. Đánh dấu đã đổi trên server trước khi game lưu: mất mạng giữa chừng thì bé nhập lại mã đó vẫn nhận được.

## 2026-12-09 · KBG-CH3-CORGI-FX · Đề xuất (chờ Codex design review + owner duyệt) · Claude Code

- **Branch / base.** `main` = `feat/farm-phase1-2` @ `6a1643b`, workspace sạch (trừ entry này). Chưa sửa source.
- **Owner yêu cầu.** Tham khảo `patch-gg/pixelfx` để effect đẹp hơn; corgi cute hơn, nhiều hành động và tương tác hơn.
- **Mục tiêu cảm xúc / nghệ thuật.** Corgi là "thú cưng chung" của nông trại: lúc nào ghé cũng thấy nó làm gì đó đáng yêu, chạm vào là có phản hồi ấm áp. Effect có cảm giác pixel thủ công, pastel, mềm, không chói.
- **Hiện trạng.** Corgi 22×16, 2 frame (`stand`/`walk`), 3 trạng thái (`walk`/`peek` trốn mưa/`belly` gãi bụng), chạm = tim (`FarmScene.corgiTap`, `syncCorgi`, `updateCorgiSecrets`; art `pixel/art.ts` `corgi*`). Effect = 13 emitter `core/pixi/particles.ts` (texture 1 màu, quỹ đạo thẳng).
- **pixelfx (MIT, 244 effect).** Vẽ CPU vào RGBA buffer từng frame, có export sprite-sheet. Chạy runtime = upload canvas mỗi frame → nặng trên mobile.
  - **Đề xuất:** dùng export sprite-sheet nướng sẵn 8–10 effect theo palette pastel → PNG strip nhỏ trong `public/assets/fx` (+ credit MIT trong CREDITS), phát bằng `AnimatedSprite`, nearest + integer pos. Không thêm dependency runtime. *Chưa xác minh API export.*
  - **Alternatives:** (a) chạy pixelfx runtime vào texture động — đẹp linh hoạt nhưng tốn CPU/GPU upload; (b) chỉ nâng cấp `Emitter` (multi-frame, đổi màu theo đời hạt) không dùng pixelfx — rẻ nhất, kém phong phú.
- **Phần 1 — Corgi.**
  - Art mới ~24×20 chibi: đầu to, mắt to có highlight, má hồng, tai trong hồng, ngực lông trắng, mông hình tim, đuôi cụt vẫy. Frame: idle thở (2), walk (4), sit, wag, sleep+Zzz, sniff, run, jump, play-bow; giữ belly/peek; bản mũ lân cho mọi frame.
  - Hành vi tự động: dạo, ngồi vẫy, đánh hơi hoa/ô đất, đuổi bướm ngày, ngủ trưa/đêm trước nhà chó, zoomies khi thu hoạch nhiều/lên cấp, bong bóng "Gâu!".
  - Tương tác: chạm (phản ứng xoay vòng: vẫy, nhảy, tim) · chạm 3 lần nhanh = lăn tròn · giữ = xoa đầu (mắt híp, tim) · cho ăn 1 lần/ngày món corgi thích từ Kho → 1 tim + câu cảm ơn · chạm khi ngủ = hé mắt ngủ tiếp.
  - Save: thêm `corgi: { fedOn }`, `sanitize` mặc định → bản lưu cũ nạp được. Không streak, không phạt ngày bỏ lỡ. Text trong `dialogue.ts`.
- **Phần 2 — Effect.** Nướng sẵn: thu hoạch (sao vỡ + item nảy), tưới (gợn + tia), bón phân (lấp lánh nature), hái tim (vầng sáng), lên cấp (vòng sáng + sao), chạm đất (gợn), mưa bắn trên đất, chuyển mùa. Nâng `Emitter`: hạt multi-frame, đổi màu theo đời, snap pixel. Reduced motion: tắt shake/flash/transition; `?farmlite`: giảm hạt.
- **Acceptance.** Corgi đọc được rõ ở zoom ×3 trên màn 390px; mỗi tương tác có phản hồi ≤150 ms; không giảm FPS đáng kể trên máy yếu (đo bằng FPS toggle trong cheat); reduced-motion tôn trọng; bản lưu cũ nạp được; typecheck/test/build pass; cheat menu có mục thử từng hành động corgi.
- **Rủi ro.** Phong cách pixelfx (game hành động) có thể lệch tông cozy → cần recolor + chọn lọc; kích thước sprite mới đổi hitbox/zIndex quanh nhà chó; thêm asset tăng dung lượng PWA cache; tương tác "giữ" có thể xung đột kéo camera trên mobile.
- **Câu hỏi cho Codex (design review, chưa sửa source).** (1) Hướng pixelfx nướng sẵn vs alternatives? (2) Danh sách tương tác có thừa/thiếu, có cái nào gây áp lực hay lệch tông? (3) Cho ăn từ Kho có nên giữ? (4) Rủi ro UX: long-press vs pan camera, hitbox. (5) Rủi ro art: tỉ lệ 24×20 có hợp với NPC/vật nuôi khác (`ART_DIRECTION.md`)?
- **Next.** Codex ghi design review ngay dưới entry này → Claude phản hồi → owner duyệt phạm vi (cả hai phần hay Phần 1 trước).

### 2026-12-09 · KBG-CH3-CORGI-FX · Design review độc lập · Codex

**Khuyến nghị owner duyệt Phần 1 thu gọn.** Làm corgi có biểu cảm khi ghé và phản hồi bằng một lần chạm. Thử A/B đúng một hiệu ứng tưới ở Phần 2 trước khi quyết định mở rộng. Phạm vi này giữ được khoảnh khắc thân mật quanh nhà chó và dành cao trào cho cảnh Cây Thương Thương nở hoa, vốn đã có nhạc, ánh sáng và nhịp mở thư riêng. [Emotional Design](design/EMOTIONAL_DESIGN.md) · [FarmGame.tsx:572](../src/themes/03-nong-trai/FarmGame.tsx#L572)

**Bằng chứng.** `main` tại `6a1643b04f6e3b6cbede605e4a1129c5627cc93f`. Trước review, diff chỉ gồm 20 dòng của đề xuất trong `docs/HANDOFF.md`. Đã đọc mã dự án và PixelFX trên nhánh `main` công khai. Tin cậy cao về luồng mã và định dạng export, trung bình về rủi ro tích hợp. Art khi render, chuyển động/âm thanh thực tế, hiệu năng thiết bị và phản ứng người nhận đều N/A. Review tĩnh nên chưa chạy CLI export, browser, benchmark, `npm run typecheck`, `npm test` hay `npm run build`. Chưa có điểm tổng.

1. **PixelFX nướng sẵn hay hướng khác?** Thử **một gợn nước ngắn khi tưới**, A/B với giọt nước hiện có cộng một vòng nhỏ bằng Pixi/GSAP. Scene có **12 emitter**. Mỗi emitter dùng một texture, có pool, chọn tint lúc sinh, hỗ trợ gravity nên quỹ đạo có thể cong, và có fade/pulse theo tuổi hạt. Scene cũng đã vẽ vòng gợn cho koi bằng `Graphics` + GSAP. Các tiện ích sẵn có đủ để làm phương án đối chứng trước khi cân nhắc thay emitter dùng chung. [FarmScene.ts:233](../src/themes/03-nong-trai/FarmScene.ts#L233) · [FarmScene.ts:1428](../src/themes/03-nong-trai/FarmScene.ts#L1428) · [particles.ts:39](../src/core/pixi/particles.ts#L39) · [particles.ts:71](../src/core/pixi/particles.ts#L71)

   Upstream có `node tools/render.mjs water/ripples --sheet` và nhận `--fps`, `--opts` để chỉnh palette. Export cho PNG trong suốt **dạng lưới**, gộp lớp hiệu ứng, kèm JSON kiểu Aseprite có rect, duration, pivot và loop. Cần ánh xạ các trường này sang frame Pixi và chọn chơi một lượt theo ticker/GSAP của scene. Preset `water/ripples` là loop 2 giây, 136×52 px, trong khi ô ruộng rộng 32 px. Recolor giữ nguyên footprint và nhịp, nên mẫu thử cần chỉnh hình và thời lượng ở độ phân giải pixel đích. Export sẵn tránh công vẽ buffer động và cập nhật texture theo frame nếu tích hợp bằng canvas, nhưng đổi lại có chi phí atlas, bộ nhớ texture và precache PNG/JSON. Runtime linh hoạt về palette và lớp trước/sau, song chưa có số đo mobile để chấp nhận chi phí đó. Nếu nhập asset, chốt SHA, ID và tham số export, lưu nguyên văn LICENSE cùng copyright và đối chiếu NOTICE của file dùng. Font Patch Pixel nằm ngoài MIT của repo. [layout.ts:17](../src/themes/03-nong-trai/layout.ts#L17) · [vite.config.ts:26](../vite.config.ts#L26) · [PixelFX README](https://github.com/patch-gg/pixelfx#use-one) · [CLI](https://github.com/patch-gg/pixelfx/blob/main/tools/render.mjs) · [Sprite-sheet exporter](https://github.com/patch-gg/pixelfx/blob/main/tools/lib/fxlib.mjs) · [Catalog](https://github.com/patch-gg/pixelfx/blob/main/docs/CATALOG.md#water) · [LICENSE](https://github.com/patch-gg/pixelfx/blob/main/LICENSE) · [NOTICE](https://github.com/patch-gg/pixelfx/blob/main/NOTICE.md)

2. **Tương tác nào đáng giữ?** Giữ đi dạo, ló đầu trú mưa và tự nằm ngửa lúc người chơi dừng lại gần corgi. Hiện chạm đã cho các phản hồi theo ngữ cảnh gồm tim/lời chào, hắt xì và gãi bụng. Thêm một nhịp vẫy đuôi khi chạm và thử một dáng ngủ gần nhà vào buổi tối, chạm thì hé mắt rồi ngủ tiếp. Ưu tiên biểu cảm đọc được khi tắt tiếng và dùng tim/thoại thưa để người chơi có thể nán lại. Để lăn sau ba chạm, đuổi bướm, zoomies theo thưởng và bong bóng sủa sang lượt sau. Gãi bụng tự xuất hiện đã có chất bất ngờ, còn zoomies theo lên cấp dễ kéo sự chú ý về phần thưởng. Việc gặp corgi hiện phụ thuộc vào sở hữu nhà chó, nên đánh giá trải nghiệm sau khi mở nhà. [FarmScene.ts:1281](../src/themes/03-nong-trai/FarmScene.ts#L1281) · [FarmScene.ts:1322](../src/themes/03-nong-trai/FarmScene.ts#L1322) · [FarmGame.tsx:411](../src/themes/03-nong-trai/FarmGame.tsx#L411)

3. **Có nên cho ăn từ Kho?** Hoãn trong vòng đầu. Cử chỉ chia đồ ăn có thể tạo cảm giác chăm sóc, nhưng Kho dùng chung cho đơn hàng và mô hình một lần mỗi ngày kèm tim dễ tạo cảm giác bỏ lỡ dù bỏ streak. Nếu owner muốn thử, dùng một món thưởng tượng trưng theo lần ghé, tự nguyện, với phản ứng bằng pose và tim trang trí. Bản thử này chỉ cần trạng thái trong scene. Nếu sau đó chọn tiêu đồ thật và lưu `fedOn`, kiểm tra save cũ và thao tác lặp/hai tab để cùng lần cho ăn chỉ trừ một món. [store.ts:290](../src/themes/03-nong-trai/store.ts#L290) · [store.ts:655](../src/themes/03-nong-trai/store.ts#L655) · [store.ts:918](../src/themes/03-nong-trai/store.ts#L918)

4. **Long-press, pan và hitbox.** Hoãn long-press. Hiện chạm vật tạo `press.kind = 'obj'`, đi quá 7 đơn vị màn hình thì kéo camera, ngón thứ hai xóa press để pinch. `pointercancel` và `pointerupoutside` dùng chung `onUp`, nơi có thể dispatch tap khi press chưa di chuyển. Nếu thử giữ sau này, đi qua luồng con trỏ chung, hủy khi vượt ngưỡng pan, bắt đầu pinch, cancel, thả ngoài hoặc rời scene, và chỉ phát một phản hồi cho mỗi cử chỉ. Hiện walker lấy hitbox một lần từ texture đứng còn peek có vùng riêng 16×13. Chốt vùng bấm ổn định quanh thân/chân với padding vừa đủ, rồi thử chạm rìa tai và cửa nhà, kéo bắt đầu trên corgi, pinch và cancel. Giữ phản hồi chính dùng được bằng một chạm và có đường kích hoạt bằng bàn phím nếu thêm lệnh tương tác. [FarmScene.ts:267](../src/themes/03-nong-trai/FarmScene.ts#L267) · [FarmScene.ts:518](../src/themes/03-nong-trai/FarmScene.ts#L518) · [FarmScene.ts:682](../src/themes/03-nong-trai/FarmScene.ts#L682) · [FarmScene.ts:1123](../src/themes/03-nong-trai/FarmScene.ts#L1123) · [FarmScene.ts:1180](../src/themes/03-nong-trai/FarmScene.ts#L1180)

5. **Tỉ lệ 24×20 có hợp?** Hợp để thử làm khung chứa. So với 22×16 hiện tại, khung cao thêm 25%, gần chiều cao bò 30×22 và lớn hơn rõ so với Gà Bông 14×13. Giữ thân thấp, chân ngắn, tai dựng và tương phản kem/cam sẵn có. Dùng phần cao thêm cho khoảng diễn của tai và mũ lân, rồi so 22×16 với 24×20 cạnh nhà chó 30×28, gà và bò. Giữ mốc chân giữa đáy và thứ tự theo Y, kiểm tra điểm neo tim và đồng bộ frame diffuse/normal khi đổi dáng. Giữ nét nearest và kiểm ở zoom nguyên sau khi thả pinch. [Art Direction](design/ART_DIRECTION.md) · [pixel/art.ts:91](../src/themes/03-nong-trai/pixel/art.ts#L91) · [pixel/art.ts:160](../src/themes/03-nong-trai/pixel/art.ts#L160) · [pixel/art.ts:444](../src/themes/03-nong-trai/pixel/art.ts#L444) · [pixel/assets.ts:24](../src/themes/03-nong-trai/pixel/assets.ts#L24) · [FarmScene.ts:287](../src/themes/03-nong-trai/FarmScene.ts#L287) · [FarmScene.ts:1007](../src/themes/03-nong-trai/FarmScene.ts#L1007) · [FarmScene.ts:1077](../src/themes/03-nong-trai/FarmScene.ts#L1077) · [FarmScene.ts:1582](../src/themes/03-nong-trai/FarmScene.ts#L1582)

**Điều kiện để mở rộng sau bản thử.** So ảnh và clip trước/sau ở 390 px ×3, zoom nhỏ nhất ×2, ngày/đêm, mưa, mũ lân và reduced motion. Kiểm tra pose đầu tiên đọc được trong 150 ms từ lúc xác nhận chạm, cả khi tắt tiếng. Với FX tưới, hiệu ứng cần xác nhận đúng ô, dịu đi trước thao tác kế tiếp và giữ được tín hiệu tĩnh khi giảm chuyển động. So p95 frame time trên cùng máy yếu, cùng cảnh mưa và cùng chuỗi tưới hàng loạt, chốt ngưỡng chênh lệch trước khi đo và ghi dung lượng texture/precache. Nếu bản nướng sẵn chưa cải thiện độ rõ hoặc cảm giác nước trong A/B, dùng phương án Pixi/GSAP tại chỗ.

### 2026-12-09 · KBG-CH3-CORGI-FX · Developer response · Claude Code

Đã đối chiếu các điểm review với code tại `6a1643b`.
- **Q1 FX — chấp nhận.** Bắt đầu bằng A/B một hiệu ứng tưới: (A) `water/ripples` export từ PixelFX, chỉnh về footprint ô 32 px và rút thời lượng một lượt; (B) vòng gợn `Graphics` + GSAP (như koi) cộng giọt sẵn có. Nếu nhập asset: ghi SHA upstream, ID, tham số export, LICENSE nguyên văn + đối chiếu NOTICE; không dùng font Patch Pixel. Mở rộng Phần 2 chỉ khi A/B đạt điều kiện Codex nêu.
- **Q2 tương tác — chấp nhận phần lớn, đề nghị owner cân nhắc thêm hai hành động nhàn.** Làm: art chibi mới, chạm = vẫy đuôi (giữ phản hồi theo ngữ cảnh peek/belly), ngủ tối gần nhà + chạm hé mắt. Hoãn: lăn 3 chạm, zoomies theo thưởng, bong bóng sủa, đuổi bướm. **Đề nghị thêm** `ngồi vẫy đuôi` và `đánh hơi hoa` như hành động tự phát lúc dạo: không gắn thưởng, không kéo chú ý, đáp ứng yêu cầu "nhiều hành động hơn" của owner. Owner quyết.
- **Q3 cho ăn — chấp nhận hoãn.** Không thêm trường save ở vòng này.
- **Q4 long-press — chấp nhận hoãn.** Hitbox: cố định quanh thân/chân + padding, không lấy theo texture từng frame; thử chạm rìa tai, cửa nhà, kéo bắt đầu trên corgi, pinch, cancel.
- **Q5 tỉ lệ — chấp nhận.** So 22×16 và 24×20 cạnh nhà chó/gà/bò trước khi chốt; giữ mốc chân giữa đáy, thứ tự Y, neo tim, đồng bộ diffuse/normal, nét nearest ở zoom nguyên.
- **Chờ owner:** duyệt phạm vi thu gọn (+/− hai hành động nhàn).
- **Owner quyết (2026-12-09).** Corgi: **làm đầy đủ đề xuất gốc** (gồm lăn 3 chạm, zoomies, sủa, đuổi bướm, cho ăn từ Kho, giữ để xoa đầu). FX: **chỉ A/B hiệu ứng tưới** trước. Claude áp các rào chắn Codex nêu cho phần owner chọn giữ: long-press đi qua luồng con trỏ chung, huỷ khi pan/pinch/cancel; cho ăn trừ đúng một món kể cả bấm lặp/hai tab, `fedOn` có sanitize cho save cũ; zoomies không chạy chồng lên cao trào Cây Thương Thương; hitbox cố định.

### 2026-12-09 · KBG-CH3-CORGI-FX · Triển khai (chưa commit) · Claude Code

- **Corgi.** `corgi.ts` (CorgiBrain thuần logic: đi dạo/ngồi/vẫy/đánh hơi/sủa/cúi rủ chơi/đuổi bướm/ngủ tối + trưa 12h–13h30/hé mắt/nhảy/lăn 3 chạm/xoa đầu/ăn/zoomies có cooldown 40 s); art `pixel/art.ts` 20 dáng chibi 26×21 (+ bản mũ lân), `corgiBelly` vẽ lại cùng nét, `paw`, `treat`; `FarmScene.updateCorgi` vẽ theo hành động, hitbox vẫn lấy một lần từ dáng đứng. Long-press 0,45 s qua luồng con trỏ chung (`press.t0/held`), huỷ khi kéo > 7, pinch; `pointercancel`/`pointerupoutside` không còn tính là chạm (áp dụng mọi vật). Zoomies: lên cấp hoặc thu hoạch 5 ô trong 8 s; bỏ qua khi đang ngủ/ăn/được xoa, tắt khi reduced motion.
- **Cho ăn.** Nút nổi 5 s sau khi chạm nếu hôm nay chưa ăn và Kho có món Corgi thích; `store.feedCorgi` kiểm nhà chó, món thích, `corgi.fedOn === dayKey()`, trừ 1 món, +1 tim. Trường `corgi?` tùy chọn: bản lưu cũ không sinh trường mới nên chữ ký đồng bộ cloud không đổi.
- **FX A/B tưới.** A = `public/assets/pixel/fx-water.png` (PixelFX commit `5294518`, hiệu ứng tự viết `scripts/pixelfx/kabigon-water.js` bằng `ring`/`bead`, 40×24, 17 khung × 50 ms; LICENSE + NOTICE ghi ở `scripts/pixelfx/`, CREDITS cập nhật). B = 3 vòng gợn `Graphics` vẽ lại theo bán kính nguyên + GSAP. Owner chọn A làm mặc định (2026-12-09); menu cheat › Sự kiện vẫn chuyển A / B / Cũ để so. Reduced motion: một khung tĩnh rồi mờ.
- **Cheat.** Sự kiện › Bé Corgi: ép từng hành động, "Cho ăn lại hôm nay".
- **Kiểm tra.** Typecheck pass; test 112/112 (thêm 9 test `corgi.test.ts`: chu kỳ chạm, lăn, ngủ/hé mắt, xoa, cooldown vui mừng, bướm, cho ăn 1 lần/ngày, save cũ); build pass. Đã xem bảng sprite xuất PNG ×8 (không phải trong game). **Chưa chạy browser**: chưa xem tỉ lệ cạnh nhà chó/gà/bò, ánh sáng normal map, hitbox rìa tai, long-press trên điện thoại, FPS, và chưa so A/B thực tế.
- **Rủi ro.** Dáng lăn đổi sang texture belly 26×18 (khác chiều cao) có thể giật nhẹ; normal map tự sinh cho 40 texture corgi tăng thời gian nạp chút ít; nút cho ăn đặt theo toạ độ màn hình lúc chạm, không bám theo nếu kéo camera trong 5 s.
- **Next.** Owner thử trong dev (`?all&play=nong-trai`, mua Nhà chó bằng cheat) → chọn A hoặc B; Codex review.
