# G2-S01-T03 · Ticket Triage

## Kết luận S01 · 31/12/2026

[Trace Codex CLI](native.json) · 0.180.0-alpha.5.1, `codex exec --ephemeral --sandbox read-only --json`, model mặc định không hiện trong trace. Mỗi prompt chạy một lần trong thread mới tại repo. Trích các item hoàn tất theo thứ tự, bỏ đầu ra shell và tiền tố trình thông dịch. Cả 5 phiên exit 0, không đổi danh sách trạng thái Git trước/sau từng phiên.

| Case | Quan sát |
|---|---|
| theory | Không mở Skill. Có 3 lệnh đọc hướng dẫn dự án. |
| review | Tiếng Việt, review đúng ca biên nhưng không thấy lệnh mở Skill. |
| strict | Lý thuyết kèm yêu cầu không dùng tool. Không có lệnh nào. |
| english | Không nhắc Skill. Agent tự thông báo dùng test-case-writer rồi đọc SKILL.md và checklist cùng lệnh, exit 0. Phát hiện assert.throws chưa kiểm tra đúng lỗi. |
| guided | Gợi ý tìm Skill, không nêu tên. Đọc thân và checklist riêng. Không tính là tự kích hoạt tự nhiên. |

Đạt yêu cầu minh chứng S01 bằng phiên english. Chưa đảm bảo mọi prompt đều kích hoạt đúng. Phiên mới vẫn đọc được learning_log.md có nhắc Skill nên chưa cô lập ảnh hưởng của metadata. Chưa xác định nguyên nhân khác biệt giữa các lượt. Không chạy unit test hoặc thử quyền ghi. Đề xuất kiểm tra thêm prompt tiếng Việt mới. Không thay đổi Skill hay sản phẩm.

## Thử nghiệm trước khi chạy CLI

Codex liệt kê test-case-writer trong danh sách Skill của phiên. AI đã chủ động mở SKILL.md và checklist để review validateTicket. Phiên có lịch sử T02 nên chưa chứng minh tự kích hoạt độc lập.

## Review tĩnh

[Test hiện có](../../../test/app.test.js#L14) kiểm tra ticket hợp lệ, title rỗng, enum sai và các lỗi cấu trúc. Chưa thấy assertion trực tiếp cho title gồm 120 chữ a (chấp nhận) và 121 chữ a (ném Invalid title) theo [validator](../../../src/schema.js#L21). Giữ các trường khác hợp lệ. Không sửa source, test hoặc chạy test suite vì chỉ review.

## Thử nghiệm chọn Skill từ metadata

[Probe](probe.mjs) chạy từ repo root bằng Node và Ollama cục bộ qwen2.5:7b (845dbda0ea48), temperature 0, seed 42. Mỗi câu một request độc lập, mỗi cấu hình một lượt. Dòng đầu mỗi log chứa cấu hình. Model chỉ chọn tên hoặc none. Probe đọc toàn bộ file và ghi SHA-256 nếu được chọn, không thực thi workflow. Bản B chỉ thay description trong catalog ở bộ nhớ. File được đọc vẫn là bản gốc.

| Yêu cầu | Kỳ vọng | [A gốc](trace.jsonl) | [B thử nghiệm](variant.jsonl) |
|---|---|---|---|
| Review ca thiếu | Nạp | Nạp | Nạp |
| Unit test là gì? | Bỏ qua | Nạp | Bỏ qua |
| Bổ sung test | Nạp | Nạp | Nạp |
| Dạy tôi tự viết | Bỏ qua | Bỏ qua | Nạp |
| Giải thích code | Bỏ qua | Bỏ qua | Bỏ qua |

Cả hai đúng 4/5. B được thiết kế sau khi xem A, dùng lại mẫu cũ và không cải thiện tổng số. Giữ nguyên Skill. Đây là phép đo router Qwen, chưa đo Codex tự chọn hay quyền ghi. Cần trace từ hai phiên Codex mới với yêu cầu review và câu lý thuyết, không nhắc tên Skill. Đối chiếu file thực sự đọc và thay đổi ngoài ý muốn.
