# Kabigon — quy trình Claude Code × Codex

## Mục tiêu và quyền hạn

Kabigon là quà kỷ niệm tình yêu. Trọng số chung: cảm xúc 35%, nghệ thuật và trải nghiệm giác quan 35%, gameplay 10%, UI/UX 10%, kỹ thuật 10%. Chủ dự án quyết định phạm vi, ưu tiên, chấp nhận rủi ro và phát hành. Claude Code là developer/creative director; Codex là reviewer/auditor độc lập. Không coi điểm tổng là quyền bỏ qua lỗi nghiêm trọng về quyền riêng tư, mất save, luồng chơi chính hoặc khả năng tiếp cận.

## Chu trình làm việc

1. **Đề xuất:** Claude ghi mục tiêu cảm xúc, ý tưởng, thiết kế, alternatives, phạm vi, rủi ro, acceptance criteria vào `HANDOFF.md`; với thay đổi lớn, yêu cầu Codex phản biện trước khi chủ dự án duyệt. Sửa nhỏ đã được yêu cầu rõ có thể bỏ qua bước đề xuất riêng.
2. **Design review:** Codex kiểm tra giả định, tác động tới người chơi, vẻ đẹp, scope, chi phí; ghi kết luận và đề xuất trong handoff hoặc báo cáo. Chưa sửa source.
3. **Implementation:** Claude làm đúng phạm vi đã duyệt, tự test và ghi kết quả, file thay đổi, SHA (hoặc base SHA và trạng thái diff), các rủi ro còn lại. Không tự ý mở rộng phạm vi.
4. **Audit:** Codex dùng `game-critique`, `critical-thinking`, `audit-orchestrator` và các skill liên quan. Xác minh commit/diff, chạy các kiểm tra có thể chạy, ghi báo cáo vào `audit/AUDIT_REPORT.md` và finding vào `audit/FINDINGS.md`. Không sửa source.
5. **Fix:** Claude kiểm tra bằng chứng, ghi phản hồi từng ID, sửa finding đã được chấp thuận. Không tự đánh dấu VERIFIED. Nếu phản đối, nêu phản ví dụ và điều kiện xác minh.
6. **Re-audit:** Codex tái hiện trên revision mới, xác nhận VERIFIED hoặc REOPENED. Chủ dự án quyết định phát hành; không tự động merge, push hay deploy.

Giới hạn vòng lặp: sau hai vòng fix/re-audit cho cùng một finding chưa thống nhất, trình chủ dự án các lựa chọn và bằng chứng; không tự lặp vô hạn. P0/P1 là ưu tiên; không thêm tính năng chỉ vì một ý kiến chủ quan.

## Bàn giao và Git

- Đọc `HANDOFF.md`, `audit/FINDINGS.md`, `planning/BACKLOG.md` trước nhiệm vụ liên quan; ghi phiên mới nối tiếp, không xóa lịch sử hoặc finding cũ.
- Ghi branch, `git rev-parse HEAD`, `git status --short`, phạm vi diff; nếu dirty, mô tả chính xác snapshot/diff, không tự stash/reset công việc của người khác. Ưu tiên commit ổn định hoặc worktree/branch riêng; tránh hai agent chỉnh cùng file cùng lúc.
- Claude ghi phần developer response; Codex ghi finding, evidence, verification. Nếu chỉ một agent khả dụng, ghi rõ self-review, không gọi là audit độc lập.
- Repo công khai: không ghi lời thư, kỷ niệm riêng, ảnh cá nhân, bí mật, URL token, save thật hay spoiler chưa phát hành. Evidence nhạy cảm chỉ lưu local trong `.audit-local/` hoặc `docs/private/` (đã ignore); ghi tham chiếu đã làm sạch. Không dùng `git add -f` cho dữ liệu private. Ignore không xóa dữ liệu từng commit.

## Kiểm thử và bằng chứng

- `npm run typecheck`, `npm test`, `npm run build`; ghi lệnh, kết quả, lỗi và check chưa chạy. Dùng save giả/profile tách biệt; không reset save thật.
- Kiểm tra desktop/mobile dọc/ngang, touch, keyboard, âm thanh, reduced motion, offline/PWA và lịch nếu liên quan. Với art/emotion: cần screenshot hoặc quan sát runtime, mô tả trạng thái/viewport; với animation/audio cần quan sát chuyển động/nghe âm thanh. Nếu không có browser/audio, ghi N/A; không suy diễn phản ứng người nhận.
- Phân biệt observed facts, hypotheses, taste và người nhận phản hồi thực tế. Score theo `game-critique`; không tính điểm tổng cuối cùng nếu thiếu một trong hai tiêu chí chính.
- Release gate: không phát hành khi còn lỗi nghiêm trọng chưa xử lý về privacy, mất dữ liệu, luồng chính bị chặn; owner duyệt cuối cùng. Nếu thiếu kiểm chứng, ghi rõ HOLD/CONDITIONAL thay vì PASS vô căn cứ.

## Prompt ngắn

Claude Code: "Đọc AGENTS.md, CLAUDE.md và docs/WORKFLOW.md. Thực hiện vai trò Lead Developer & Creative Director; đọc handoff, phản biện findings và triển khai phần đã duyệt. Ghi kết quả bàn giao; không push/deploy."

Codex: "Đọc AGENTS.md và docs/WORKFLOW.md. Thực hiện Independent Full Game Audit theo trọng số 35/35/10/10/10. Phản biện có bằng chứng, ghi audit report và findings. Không sửa source, không push/deploy."
