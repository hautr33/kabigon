# Independent Full Game Audit

## Baseline · 06/12/2026

**HOLD phát hành.** Bản production có đường xóa save nông trại. Bàn Tiệm Bánh bị cắt trên màn hình ngang, người dùng bàn phím không vào được chương, và hai tab có thể ghi đè bản lưu. Owner cần xác định ranh giới phát hành nội dung cá nhân và quyền phân phối tài sản trước khi duyệt bản tặng. Trạng thái này độc lập với điểm trải nghiệm. [FINDINGS.md](FINDINGS.md)

Ba chương tạo được ba kiểu gần gũi rõ ràng. Đồi sao có khoảng lặng và độ sâu, căn bếp làm Corgi giống bạn đồng hành, nông trại biến một việc chăm sóc nhỏ thành lý do quay lại. Cây Thương Thương ở buổi tối là hình ảnh cô đọng nhất của hướng đó. Ở 390×844, bảng việc trong ngày lại che đúng tán cây và quả khi người chơi dùng lối tắt. Ưu tiên sau các lỗi chặn là làm những khoảnh khắc đã có dễ thấy, dễ nhận và dễ xem lại. [KBG-009](FINDINGS.md#kbg-009), [KBG-010](FINDINGS.md#kbg-010)

### Phạm vi và phương pháp

- Reviewer Codex, vai trò độc lập với implementation. Nhánh `feat/farm-phase1-2`, HEAD `8565909fdb02a0a76f50105701f29643a9cc30a9`. `git status --short --branch` chỉ báo tên nhánh lúc bắt đầu. Deliverable sửa ba tài liệu audit/handoff. Các kịch bản, ảnh và fixture nằm trong thư mục ignore `.audit-local/runtime/`.
- macOS, Node 22.16.0, npm 10.9.2, Chrome headless 158.0.8127.108 qua Playwright. Preview từ build production, origin loopback, context mới cho các nhóm ca, múi giờ `Asia/Ho_Chi_Minh`. Viewport chính 1280×800, 390×844 và 844×390. Dùng ngày giả khi cần đi thẳng tới mốc, dùng đồng hồ trình duyệt riêng cho ca qua 0h. Một số cột mốc dùng lối tắt QA đã có hoặc fixture save. Nhận xét độ khó và độ tự nhiên của hành trình chỉ dựa trên ca chơi tương ứng.
- Skill audit gồm `audit-orchestrator`, `architecture-code-audit`, `performance-audit`, `save-time-audit`, `security-privacy-audit`, `release-pwa-audit`, `asset-license-audit`, `qa-playtesting`, `emotional-experience-audit`, `visual-art-audit`, `game-critique`, `critical-thinking`, `ui-ux-accessibility`. Đối chiếu thêm `cozy-art-direction`, `pixel-art-direction`, `narrative-emotional-design`, `cozy-economy-balance`, `level-puzzle-design`, `audio-game-feel` ở từng chương.
- Bằng chứng gồm hành vi browser, hình render, state giả, test repo và rà code. Nhận xét về điểm nhìn, khoảng lặng và mức dễ thương là đánh giá của reviewer. Phản ứng của người nhận, âm thanh nghe thực tế, Safari/iOS/Android vật lý và thiết bị cấu hình thấp đều N/A. Nội dung thư và ảnh có thể lộ bất ngờ nằm ngoài tài liệu tracked.

## Hành trình và nghệ thuật

| Chặng | Điều quan sát được | Điều cần kiểm chứng hoặc cải thiện |
|---|---|---|
| **Home · gặp món quà** | 1280×800 thấy cả dây ảnh, ảnh có màu riêng giúp nhận ra ba thế giới. Ánh vàng ở mốc ngày cân với nền tím, kiểu ghim ảnh hợp cảm giác quà thủ công. Đã mở phong bì trong profile riêng. 390×844 chỉ thấy khoảng hai ảnh đầu trước khi dịch dải ảnh, trong khi tiêu đề và phong bì vẫn ở vùng nhìn. | Có thể làm rõ khả năng vuốt tới chương mới bằng phần mép ảnh hoặc một dấu điều hướng nhẹ. Thư mùng 6 không còn nút vào từ Home khi quay lại hai ngày sau. Điều đó giữ tính nghi thức trong ngày nhưng cắt đường xem lại. [KBG-008](FINDINGS.md#kbg-008) |
| **Vì Sao & Kabigon · chờ, bắt, thưởng** | Thấy màn chọn, một lượt bắt sao, thất bại khi để nhân vật gần như đứng yên và nút thử lại. Nền tím chàm và mặt trăng sáng tạo chiều sâu. Kabigon có hình khối mềm, rõ ở vùng chơi, dù khá nhỏ so với bầu trời trên desktop. Lối tắt có sẵn đưa tới được cả ba cảnh thưởng và ghi nhận hoàn thành. Đã thấy dải sáng vàng, hạt hồng chuyển động và cảnh nét sao đang hiện. Màn đầu có đóng/mở lại thoại trong phiên. | Khoảng trống giúp mắt theo vật rơi, đồng thời làm nhân vật ít nổi bật khi đang chơi. HUD nhỏ ở desktop. Mục tiêu tăng và có mạng/thời gian, nên cần xác minh với người chơi mới trước khi chỉnh độ khó. Các checkpoint cảnh thưởng được quan sát qua lối tắt, chưa có lần thắng tự nhiên đủ ba màn. Chờ chữ và xem lại ở nhịp người đọc là ưu tiên cao hơn thêm hạt. [KBG-010](FINDINGS.md#kbg-010) |
| **Tiệm Bánh Corgi · cùng làm** | Tường gạch kem, ca-rô, lò cam và nét viền cacao tạo căn bếp nhận diện rõ, khác hẳn trời đêm. Corgi có biểu cảm bám đúng lúc thao tác. Đã thử input chưa đủ ở màn công thức, giải bằng phản hồi ô và thấy đoạn kết lò nướng. Đã hoàn thành cả hai vòng trang trí, gồm lần dùng nút nhìn lại, và xác nhận cờ hoàn thành. Đã nối đường qua nút từng ô trên một board và thấy Corgi chạy tới đích. | Corgi và lò nướng cùng hiện diện khiến công sức có kết quả trong thế giới. Trên ngang, viền thẻ và hàng mascot chiếm phần cửa sổ, thao tác phía dưới bị cắt. Màn trí nhớ của trang trí có nút nhìn lại, nhưng nên đánh giá độ thoải mái qua lượt cảm ứng và người chơi mới. [KBG-003](FINDINGS.md#kbg-003), [KBG-013](FINDINGS.md#kbg-013) |
| **Nông trại · nhận, chăm, quay lại** | Đã chạm vào chương, qua thư trước/sau, mở sổ đỏ, thấy dấu và Gà Bông. Pixel nét, nút viền giống vật thể trong thế giới, Gà Bông nhỏ và có biểu cảm. Ở 390×844, crop đầu ưu tiên luống nên nhìn được việc làm ngay. Ban đêm, vùng sáng tại gốc cây giúp dẫn mắt giữa nền tối. Sau khi cho save giả vắng ba ngày, thẻ chào xuất hiện. Từ fixture quả kế tiếp chín, chạm hái thật tăng 5→6, cột mốc ghi thư và có thể mở Hộp thư. | Mở đầu có nhiều lần xác nhận trước khi thao tác. Chưa đo độ dài gây mệt. Hôm nay, toolbar và menu cùng có trọng lượng thị giác. Khi quay lại để hái, việc làm chính nên giữ một điểm nhìn sạch. Chưa chơi hết tutorial bằng cách thực hiện tất cả việc hoặc đi qua mọi mùa trên thiết bị thật. [KBG-009](FINDINGS.md#kbg-009), [KBG-012](FINDINGS.md#kbg-012) |

Trao quà từ những thao tác có ý nghĩa là điểm nên giữ. Bắt sao tạo cảm giác nhặt một thứ mong manh. Giải bánh đưa phản hồi của Corgi vào hành động. Chăm cây đòi ghé lại, nhưng quà lượt ghé tích theo số ngày đã ghé. Store và bài mô phỏng cho thấy vắng ngày không xóa chuỗi quà. Chính bộ đếm việc, thẻ mùa và nhịp mở tim có thể khiến người chơi cảm thấy mình đang hoàn thành danh sách. Đó là giả thuyết UX, chưa có phản hồi của người nhận. [store.ts](../../src/themes/03-nong-trai/store.ts#L634), [store.ts](../../src/themes/03-nong-trai/store.ts#L688), [pacing.test.ts](../../src/themes/03-nong-trai/pacing.test.ts)

### Nhịp farm qua mô phỏng

| Ngày | Cấp nếu ghé mỗi ngày | Cấp nếu ghé 2–3 ngày/lần | Cấp nếu ghé mỗi tuần | Trái đã hái theo 3 nhịp |
|---:|---:|---:|---:|---:|
| 1 | 2 | N/A | N/A | N/A |
| 7 | 5 | 2 | 2 | 6 / 2 / 1 |
| 30 | 12 | 7 | 4 | 6 / 6 / 5 |
| Khoảng 6 tháng | 30 | 19 | 12 | 36 / 24 / 13 |

Bảng từ suite pacing hiện có, dùng chiến lược script và mốc 182 ngày cho cấp, 183 ngày cho trái. Trái đầu hoàn thành nhanh hơn ở nhịp đều. Nhịp mỗi tuần vẫn lên cấp và hái được, nhưng kết thúc cửa sổ đo chỉ có 13/36 trái. Mùa cuối vẫn giữ sau mốc năm theo mã, vì vậy bảng không chứng minh nội dung đã mất vĩnh viễn. Lúc ngày chưa tới, nhịp lịch có ý nghĩa như một lời hẹn. Sau khi tới hạn, có thể giảm ma sát xem lại đã mở và làm rõ khả năng tiếp tục sau nghỉ, trước khi thay tốc độ tăng trưởng. Chi phí thấp là đổi thứ tự trình bày để Cây/Hộp thư ưu tiên hơn tiến độ công việc. [pacing.test.ts](../../src/themes/03-nong-trai/pacing.test.ts), [seasons.ts](../../src/themes/03-nong-trai/seasons.ts#L40)

## Scorecard theo trọng số dự án

Điểm 0–10, 5 là đủ dùng, 8 là rất tốt. Điểm quy đổi bằng điểm × trọng số / 10. Độ phủ là tổng trọng số có bằng chứng để cho điểm, mỗi dòng vẫn nêu phần thiếu.

| Tiêu chí | Trọng số | Điểm /10 | Quy đổi | Căn cứ |
|---|---:|---:|---:|---|
| Cảm xúc · dấu ấn cá nhân | 12 | 8,5 | 10,20 | Nhịp ngày, thư, quà gắn nhân vật và việc chăm sóc. Người nhận chưa phản hồi. |
| Cảm xúc · hành trình và phần thưởng | 10 | 8 | 8,00 | Cảnh thưởng mỗi chương có hình thức riêng. Luồng ngang và đường xem lại còn ma sát. |
| Cảm xúc · dịu dàng và ít áp lực | 8 | 7,5 | 6,00 | Ghé thưa vẫn có tiến độ. Màn sao và hệ thống việc ngày có thể tạo áp lực khác nhau theo người chơi. |
| Cảm xúc · ký ức và quay lại | 5 | 8 | 4,00 | Nông trại có Hộp thư. Home và hai chương đầu hạn chế đọc/xem lại. |
| **Cảm xúc** | **35** | | **28,20/35** | |
| Nghệ thuật · bố cục/màu/nhất quán | 12 | 8,5 | 10,20 | Ba bảng màu và chất liệu rõ, có điểm nhìn riêng. Card/HUD che cảnh ở một số kích thước. |
| Nghệ thuật · nhân vật/chi tiết | 9 | 8,5 | 7,65 | Silhouette Kabigon, biểu cảm Corgi, Gà Bông và vật thể pixel có chủ đích. |
| Nghệ thuật · chuyển động/ánh sáng/cảnh thưởng | 8 | 7,5 | 6,00 | Quan sát các mốc bằng runtime, nhiều lần chụp và chờ. Chưa đo nhịp toàn cảnh với audio và thiết bị thật. |
| Nghệ thuật · nhạc/SFX/phối hợp giác quan | 6 | N/A | N/A | Có rà luồng âm thanh và nút nhạc. Chưa nghe và đối chiếu với hình ảnh. |
| **Nghệ thuật và giác quan** | **35** | | **23,85/29 quan sát** | **83% trọng số miền** |
| Gameplay | 10 | 7,5 | 7,50 | Puzzle có phản hồi, tiến độ farm nhiều nhịp. Độ khó sao và vòng farm dài còn thiếu playtest tự nhiên. |
| UI/UX | 10 | 5,5 | 5,50 | Phân cấp rõ trên desktop, cắt ở ngang, thiếu lối bàn phím. |
| Kỹ thuật | 10 | 5,5 | 5,50 | Build/test đều qua. Save, tải lỗi, PWA có thiếu sót tái hiện được. |

**Điểm tạm theo bằng chứng 70,55/94, tương đương 75,1/100 khi chuẩn hóa. Độ phủ theo rubric 94%.** Điểm này chưa đánh giá âm thanh và không đại diện cho độ phủ thiết bị hoặc mọi nhánh gameplay. Độ tin cậy cao với lỗi đã tái hiện, trung bình với điểm thẩm mỹ và nhận định về nhịp cảm xúc.

## Kỹ thuật, save và phát hành

| Miền | Bằng chứng và nhận định |
|---|---|
| Kiến trúc | React quản DOM và các màn, Pixi giữ canvas, GSAP cấp tick. `usePixiScene` có dispose theo vòng đời. Farm tách state Zustand và gọi scene theo đăng ký state. Registry preload ba chunk theo timer 3s. Điểm yếu tập trung ở nhánh bất đồng bộ lỗi của Pixi/ảnh và `Suspense` fallback rỗng. Farm asset failure đã tái hiện. Lỗi renderer và chunk update chưa tiêm lỗi. [App.tsx](../../src/App.tsx#L23), [PixiHost.tsx](../../src/core/pixi/PixiHost.tsx#L17), [themes/index.tsx](../../src/themes/index.tsx#L53), [KBG-006](FINDINGS.md#kbg-006) |
| Performance | Mẫu foreground Chrome desktop 1280×800, 120 khoảng rAF mỗi cảnh, khoảng 60 callbacks/s và p95 khoảng 17 ms ở Home, bắt sao, công thức và lúc mở farm. Đây là nhịp callback trong mẫu ngắn, chưa có CPU/GPU, frame presentation, memory, draw call hoặc đuôi latency trên thiết bị thật. Build đo index JS 350,93 kB / 119,04 kB gzip, FarmGame JS 178,93 kB / 55,97 kB gzip, precache 71 mục / 4.955,90 KiB. BGM 2.864.179 byte. Đo trước khi cắt hiệu ứng hoặc làm đổi art, ưu tiên trace ngày/đêm, thao tác camera và chuyển qua lại nhiều lần trên điện thoại. |
| Save và lịch | Test sẵn có xác nhận save cũ thiếu trường, giới hạn tưới và boundary mùa. Runtime xác nhận khóa 05/12, mở 06/12 khi tải mới, Home mở sẵn bị đứng qua 0h, luồng vắng mặt bằng fixture và ghi mốc 6 trái. Tab B ghi đè thiết lập của tab A. Một số nhánh ghi cả blob state, cần kiểm chứng bảo toàn cây/thư. Fixture JSON hỏng vào được game và lần ghi sau thay giá trị hỏng bằng trạng thái mới có 0 trái. Đây là fallback cho dữ liệu không đọc được, không có bản khôi phục từ dữ liệu gốc trong ca này. Thời gian lịch và giờ lớn cây đều lấy từ client. Đổi múi giờ và tua lùi còn thiếu trace runtime. [KBG-001](FINDINGS.md#kbg-001), [KBG-004](FINDINGS.md#kbg-004), [KBG-008](FINDINGS.md#kbg-008) |
| Privacy và dependency | Quà nằm trong source/bundle local, ngày client điều khiển việc hiển thị. Scan giới hạn theo mẫu khóa phổ biến ở src/public/workflow không trả kết quả, rà các đường render cho thấy dùng React/SVG thay cho HTML từ text, và npm audit production trả 0 advisory. Chưa xác minh phân loại từng đoạn cá nhân với owner, lịch sử remote, deploy đang chạy hay dependency dev. [KBG-002](FINDINGS.md#kbg-002), [RichText.tsx](../../src/ui/RichText.tsx) |
| PWA và CI | Workbox build dùng base tương đối, scope/start URL tương đối. Runtime ở root và subpath mô phỏng `/kabigon/` có SW điều khiển, farm vào được offline với cache đã làm nóng. Subpath không ghi nhận HTTP lỗi nội bộ trong ca test, hai font TTF báo lỗi ở root offline. Workflow dùng Node 22, `npm ci` và build, Pages job phụ thuộc build. Typecheck và test chưa là bước của workflow. Cần kiểm tra nâng cấp hai revision, xác thực save cũ và đường thoát offline, rồi kiểm tra bản cài trên thiết bị. [vite.config.ts](../../vite.config.ts#L11), [deploy.yml](../../.github/workflows/deploy.yml#L17), [KBG-012](FINDINGS.md#kbg-012) |
| Asset | Sprout Lands gồm các sheet cho thế giới và UI, có credits và điều khoản upstream cần đối chiếu cách phân phối. VT323/Tiny5 có tệp OFL. Hai vendor `psg` và `zzsprite` có notice MIT trong source, cần kiểm provenance phiên bản và notice ở artifact nơi áp dụng. Có sáu MP3 đóng gói, quyền/nguồn chưa được xác nhận từ tài liệu đã đọc. Nhạc và một số SFX Farm/Bakery được sinh bằng mã, tách với MP3. Tiếp tục xử lý quyền dùng nhân vật nhận diện từ IP ngoài qua owner. [KBG-007](FINDINGS.md#kbg-007), [OFL VT323](../../public/assets/fonts/OFL-VT323.txt), [OFL Tiny5](../../public/assets/fonts/OFL-Tiny5.txt) |

## Phản biện và thứ tự xử lý

1. **Khoanh lỗi phát hành trước.** Sửa đường reset, bảo toàn save khi nhiều tab và xác định phạm vi công khai của quà. Kiểm chứng bằng build sạch, fixture cũ và hai context/tab. Hồ sơ quyền sheet, âm thanh và nhân vật cần được owner giải quyết trước khi phân phối công khai. Chỉ giữ date override ở công cụ QA nếu câu chuyện cần lịch thật. [KBG-001](FINDINGS.md#kbg-001), [KBG-002](FINDINGS.md#kbg-002), [KBG-004](FINDINGS.md#kbg-004), [KBG-007](FINDINGS.md#kbg-007)
2. **Giữ đường vào và ra trọn vẹn.** Sửa màn ngang, bàn phím và retry khi load hỏng. Làm xong puzzle ngang, đọc thư, đi lại về menu và vào farm sau mất kết nối ngắn là tiêu chí chấp nhận. Art hiện có đủ dấu riêng để giữ qua thay đổi layout. [KBG-003](FINDINGS.md#kbg-003), [KBG-005](FINDINGS.md#kbg-005), [KBG-006](FINDINGS.md#kbg-006), [KBG-013](FINDINGS.md#kbg-013)
3. **Trả điểm nhìn cho Cây Thương Thương.** Bảng việc có ích khi quay lại, nên giữ lối tắt. Thu gọn sau thao tác định vị là thay đổi nhỏ có thể kiểm bằng ảnh cùng giờ, camera và viewport. Quả, tán và cử chỉ hái cần đọc được trong một lần nhìn. [KBG-009](FINDINGS.md#kbg-009)
4. **Cho đọc lại theo nhịp người chơi.** Thử một đường vào các mốc đã mở ở hai chương đầu và thư Home đã đến ngày. Chơi lại vẫn có ý nghĩa với người thích kỹ năng/puzzle. Đặt lý do để ghé lại vào cảm giác được nhớ đến và những việc người chơi tự chọn. Chỉ nới độ khó lần đầu nếu playtest tự nhiên cho thấy quà bị chặn đáng kể. [KBG-008](FINDINGS.md#kbg-008), [KBG-010](FINDINGS.md#kbg-010)
5. **Tinh chỉnh nhịp cảm giác và font.** Bảo đảm được đọc trong yên tĩnh và khi giảm chuyển động, giữ đối lập đêm sao, bếp ấm, farm pixel. Thử nghiệm âm thanh thật trước khi chỉnh nhạc, cân mức âm và khoảng lặng ở reveal, tải font trong offline. [KBG-011](FINDINGS.md#kbg-011), [KBG-012](FINDINGS.md#kbg-012)

## Kiểm chứng và release gate

| Kiểm tra | Kết quả |
|---|---|
| `npm ci --offline --prefix <snapshot-HEAD> --no-fund --no-audit` | Exit 0, cài 606 package từ cache, cảnh báo deprecation `glob` và `fluent-ffmpeg`. Chạy trên archive tách riêng. Chưa chạy install lạnh không cache. |
| `npm run typecheck` | Exit 0. |
| `npm test` | Exit 0, 5 file / 64 ca. |
| `npm test -- --reporter=verbose src/themes/03-nong-trai/pacing.test.ts` | Exit 0, 1 file / 13 ca. |
| `npm run build` | Exit 0, Vite 8.3.8, PWA 2.0.0, có `sw.js` và precache. |
| `npm audit --omit=dev --json --fetch-retries=0 --cache /tmp/kabigon-audit-npm` | Exit 0 sau khi cho lệnh chạy với truy cập registry. Lần đầu trong sandbox lỗi DNS. |
| Chrome production local | Home, khóa ngày, letter, chapter menus, bắt sao/retry, ba cảnh thưởng sao qua lối tắt, cả ba puzzle bakery tới cờ hoàn thành, intro/return/farm milestone, fallback JSON hỏng, subpath có SW và offline đã làm nóng. Hành vi màn ngang, bàn phím, nhiều tab, giảm chuyển động, sprite lỗi và offline có finding. |
| Chưa chạy đầy đủ | Playthrough sao thắng tự nhiên ở cả ba màn, hoàn thành tutorial farm bằng mọi thao tác, mọi mùa/thư, audio nghe thật, kiểm screen reader, low-end/mobile vật lý, chuyển timezone/tua lùi hệ thống, nâng cấp SW từ bản phát hành cũ, môi trường Pages đang chạy. |

**Điều kiện re-audit.** Xác nhận P0/P1 bằng revision mới. Cần bằng chứng bản production giữ save qua lỗi, người chơi dùng màn ngang hoặc bàn phím vào được luồng chính, và owner đã duyệt cách xử lý quyền riêng tư và quyền phân phối. Mở lại quyết định release sau khi có bằng chứng của ca kiểm chứng liên quan. Nếu cần rollback sau một bản đã duyệt, chọn lại artifact/commit có sẵn được owner chấp thuận, kiểm compatibility save trên bản mới lưu và SW chuyển đúng cache trước khi phát. Dữ liệu nông trại cần được bảo toàn qua rollback. [WORKFLOW.md](../WORKFLOW.md)
