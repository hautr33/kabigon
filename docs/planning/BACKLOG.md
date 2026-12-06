# Backlog & roadmap

Status: đề xuất của Claude sau baseline audit Codex (06/12/2026). Tất cả mục PROPOSED, chưa có thay đổi game nào được duyệt. Owner duyệt từng giai đoạn trước khi Claude sửa source.

| ID | Idea / finding link | Emotion / art benefit | Risk / effort | Priority | Status | Owner decision |
|---|---|---|---|---|---|---|
| BL-01 | [KBG-001](../audit/FINDINGS.md#kbg-001) + cờ `?farmdev/?farmhour/?farmseason/?date/?all` | Bảo vệ ruộng, thư, Cây Thương Thương của người nhận; giữ bất ngờ theo lịch | Thấp / S | G0 · P0 | DONE · `f39cf4b` | Duyệt 06/12 (chương 3 trước) |
| BL-02 | [KBG-012](../audit/FINDINGS.md#kbg-012) | Font pixel giữ nét chữ nông trại khi offline | Thấp / S | G0 | DONE · `f39cf4b` | Duyệt 06/12 (chương 3 trước) |
| BL-03 | CI chạy `typecheck` + `test` trước build (báo cáo audit, chưa có ID) | Chặn bản lỗi tới tay người nhận | Thấp / S | G0 | PROPOSED | |
| BL-04 | [KBG-003](../audit/FINDINGS.md#kbg-003) | Tiệm Bánh trọn vẹn khi xoay ngang; Corgi vẫn trong khung | Trung bình / S–M | G1 · P1 | PROPOSED | |
| BL-05 | [KBG-005](../audit/FINDINGS.md#kbg-005) | Vào được quà bằng bàn phím; ring focus mang màu chương | Thấp / S | G1 · P1 | IN PROGRESS · phần farm `f39cf4b` | Duyệt phần nông trại 06/12 |
| BL-06 | [KBG-006](../audit/FINDINGS.md#kbg-006) | Mạng chập chờn không thành màn chờ vô tận; Gà Bông mời thử lại | Thấp / S–M | G1 · P1 | DONE · `f39cf4b` | Duyệt 06/12 (chương 3 trước) |
| BL-07 | [KBG-004](../audit/FINDINGS.md#kbg-004) | Không mất quả tim đã hái vì mở hai tab | Trung bình / M | G1 · P1 | DONE · `f39cf4b` | Duyệt 06/12 (chương 3 trước) |
| BL-08 | [KBG-009](../audit/FINDINGS.md#kbg-009) | Cây Thương Thương là điểm nhìn sạch khi tới hái | Thấp / S | G2 | DONE · `f39cf4b` | Duyệt 06/12 (chương 3 trước) |
| BL-09 | [KBG-008](../audit/FINDINGS.md#kbg-008) (1)(2) | Qua nửa đêm sang mùng 6 khi đang mở: trời sáng dần, phong bì rơi xuống | Thấp / S | G2 | PROPOSED | |
| BL-10 | [KBG-008](../audit/FINDINGS.md#kbg-008) (3) | Hộp thư kỷ niệm: đọc lại thư mùng 6 đã tới ngày | Trung bình / M | G2 | PROPOSED | |
| BL-11 | [KBG-011](../audit/FINDINGS.md#kbg-011) | Reduced motion nhất quán; một nút loa chung cho cả món quà | Thấp / S–M | G2 | IN PROGRESS · phần farm `f39cf4b` | Duyệt phần nông trại 06/12 |
| BL-12 | [KBG-013](../audit/FINDINGS.md#kbg-013) | Puzzle và hộp thoại dùng được với screen reader | Trung bình / M | G2 | PROPOSED | |
| BL-13 | [KBG-010](../audit/FINDINGS.md#kbg-010) | "Xem lại" cảnh thưởng hai chương đầu, caption chạm để qua | Trung bình / M · cần proposal + Codex design review | G3 | PROPOSED | |
| BL-14 | [KBG-002](../audit/FINDINGS.md#kbg-002) | Bảo vệ nội dung riêng tư khỏi repo công khai | Phụ thuộc lựa chọn | Owner | PROPOSED | Chờ owner: a/b/c/d |
| BL-15 | [KBG-007](../audit/FINDINGS.md#kbg-007) | Quyền sheet, MP3, tên nhân vật; MP3 thiếu nguồn có thể thay bằng `zzfx` | Phụ thuộc lựa chọn | Owner | PROPOSED | Chờ owner |

For each item: player need, intended emotional moment, aesthetic goal, smallest viable solution, alternatives, acceptance criteria, dependencies, risk and effort (S/M/L), related finding ID. Priority is driven by release gates first, then expected emotional/artistic value relative to effort; do not add unnecessary systems or features. Mark status PROPOSED, APPROVED, IN PROGRESS, DONE or DEFERRED. Only implement approved scope (or explicit owner request).

Suggested sequence: baseline audit → owner-approved quick wins → deeper art/emotional polish → selected new content → independent re-audit. Avoid public spoilers and personal content.

## Roadmap đề xuất · Claude · 06/12/2026

Chi tiết giải pháp từng mục nằm ở phần phản hồi developer trong [FINDINGS.md](../audit/FINDINGS.md). Thứ tự: release gate trước, rồi giá trị cảm xúc/nghệ thuật trên công sức.

- **G0 · Hotfix an toàn (S, một commit):** BL-01, BL-02, BL-03. Nếu bản Pages đang chạy và người nhận đang chơi, nên làm ngay.
- **G1 · Luồng chính trọn vẹn (P1):** BL-04, BL-05, BL-06, BL-07. Giữ nguyên art; chỉ đổi layout, ngữ nghĩa, trạng thái lỗi, đồng bộ tab.
- **G2 · Khoảnh khắc cảm xúc và thoải mái:** BL-08, BL-09, BL-10, BL-11, BL-12. Nhiều giá trị cảm xúc nhất trên công sức: cây là điểm nhìn, nửa đêm mùng 6 thành nghi thức, thư đọc lại được.
- **G3 · Ký ức (tính năng lớn):** BL-13. Viết proposal riêng trong HANDOFF, mời Codex design review trước khi owner duyệt.
- **Song song · Quyết định owner:** BL-14, BL-15. Không chặn G0–G2 nhưng chặn phát hành công khai cuối.
- **Sau mỗi giai đoạn:** typecheck, test, build; ghi SHA và bằng chứng vào HANDOFF; Codex re-audit. Âm thanh chỉ chỉnh sau khi owner nghe trên thiết bị thật.

Ngoài phạm vi đề xuất: không đổi độ khó màn sao, giá/thời gian farm hay art hiện có khi chưa có playtest tự nhiên hoặc bằng chứng.
