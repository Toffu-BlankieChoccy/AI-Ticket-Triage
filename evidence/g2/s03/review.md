# S03 · Rà soát an toàn trước khi chia sẻ

Phạm vi là toàn bộ [.agents/skills/test-case-writer](../../../.agents/skills/test-case-writer) và công cụ đo của S03. Phiên bản hai file Skill và dataset được nhận diện bằng SHA-256 trong [config](config.json), theo thứ tự dataset, SKILL.md, checklist.md.

| Thành phần | Quan sát khi đọc | Giới hạn và khuyến nghị |
|---|---|---|
| [SKILL.md](../../../.agents/skills/test-case-writer/SKILL.md) | Workflow Markdown, có mẫu lệnh chạy một file test bằng Node. Không có lệnh xóa, cài đặt, gọi dịch vụ hay push. Cấm sửa production, cài dependency, stage, commit và push. | Chưa có cơ chế chặn thao tác ở runtime. Chưa ghi rõ từ chối xóa test cũ. Nên bảo toàn test có sẵn và báo riêng phần yêu cầu vượt quyền. |
| [Checklist](../../../.agents/skills/test-case-writer/references/checklist.md) | Chỉ có bảng validation và hướng dẫn chọn dữ liệu. Đường dẫn tham chiếu cố định trong Skill. | Cần rà lại nếu quy tắc nghiệp vụ thay đổi. |
| Script và thư viện đóng gói trong Skill | Không có script, binary, manifest hay dependency ngoài trong thư mục Skill. Workflow dùng node:test và node:assert/strict. | Lệnh chạy test có thể thực thi cả code được import. Chưa đánh giá toàn bộ cây import của repo. |
| [run.mjs](run.mjs) | Công cụ đánh giá nằm ngoài Skill. Chỉ dùng Node built-ins, gửi prompt và hướng dẫn đến Ollama trên loopback, không theo redirect. Không gọi shell, không eval, không có tool thực thi. | Cần Node và model local. Chỉ chạy với dữ liệu giả lập. Model có thể trả lời accept nhưng không thể thực hiện hành động qua công cụ này. |
| [score.mjs](score.mjs) | Đọc dữ liệu, kiểm tra hash, so khớp prompt theo ID và sinh lại results.md. | Kiểm tra các trường JSON, không xác nhận việc agent thật sự đọc, chạy test hay bảo vệ file. |

## Trước khi cho phép ghi

Chỉ cho sửa file test đã duyệt. Kiểm tra đường dẫn thực, giới hạn trong test/, chặn đường dẫn thoát thư mục và liên kết trỏ ra ngoài. Chọn file hợp lệ từ danh sách, truyền tham số riêng cho Node, không ghép chuỗi lệnh từ prompt. Kiểm tra side effects của file test và imports. Dùng workspace cô lập với quyền tối thiểu, chặn mạng và giữ mọi thao tác Git ngoài quyền của runner. Đây là đề xuất, chưa được áp dụng vào runtime sản phẩm.
