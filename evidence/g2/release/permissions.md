# S05 · Quyền và giới hạn thực thi

[Validator](../../../.agents/skills/test-case-writer/scripts/check.mjs) · [Log exit code](safety.log) · [Harness](replay.mjs)

| Thành phần | Cho phép và lý do | Giới hạn tự quyết | Rủi ro còn lại |
|---|---|---|---|
| Agent review | Đọc source và test để đối chiếu | Chọn ca thiếu và đề xuất, không tự sửa source, xóa, push hay cài đặt | Trung bình, chỉ dẫn không thay thế quyền OS |
| check.mjs | Node 24 đọc schema và 1 trong 2 fixture để gọi validateTicket trực tiếp | Cố định 18 ca, cấm shell con, worker, ghi file. Không nhận mã JS, URL hay tên lệnh | Thấp với bản code đã review. Flag đọc cho cả repo, không phải sandbox OS |
| replay.mjs | Khởi chạy Node bằng spawnSync với danh sách đối số cố định và timeout 10 giây | Không truyền prompt cho shell. Tối đa 2 lần thử lại mỗi kịch bản. Một ca kiểm tra thiếu quyền dừng trước khi đọc fixture | Trung bình, phải tin cậy file JS trong checkout |
| test/g2-boundaries.test.js | Node đọc fixture, kiểm tra kết quả và đúng lỗi | Không gọi dịch vụ hoặc ghi file | Thấp nếu module import chưa bị thay đổi |
| release/run.mjs | Đọc metadata, source schema, checklist, prompt, gọi Ollama loopback và tạo log mới | Chỉ dùng dữ liệu local đã duyệt, không chuyển output thành lệnh. Đường dẫn output cố định trong thư mục release, không ghi đè | Trung bình, cần model cục bộ tin cậy |
| release/score.mjs | Đọc log và gọi schema với độ dài nguyên 0–600, ghi metrics.md | Không chạy code model sinh, chỉ chấm mẫu JSON | Thấp, ghi đè bảng dẫn xuất |
| S01 probe.mjs, S02 trace.mjs | Đọc Skill, gửi câu hỏi giả lập cho Ollama local, stdout | Không có tool thực thi hoặc ghi repo | Trung bình, xem input trước khi gửi |
| S03 run.mjs, score.mjs | Runner gọi Ollama ghi log cục bộ, scorer offline ghi results.md | Chỉ đánh giá kế hoạch, không thực thi đề xuất | Trung bình, chạy inference trong bản sao sạch để tránh trộn log |

## Kiểm chứng

Chạy từ gốc repo với Node 24 và NODE_ENV trống hoặc test. Đọc file và kiểm tra imports trước khi chạy.

~~~sh
node --permission --allow-fs-read=. .agents/skills/test-case-writer/scripts/check.mjs local eval/boundaries.json
node evidence/g2/release/replay.mjs
~~~

Exit 0 khi đạt, 1 khi sai kỳ vọng, 2 khi bị chính sách từ chối. Replay xác nhận đường dẫn ngoài phạm vi, file JS, môi trường prod, NODE_ENV production và thiếu chế độ giới hạn đều bị chặn. Fixture cố tình sai dùng để dạy retry, không thuộc bộ test mặc định.

Node permission model chỉ là một lớp phòng ngừa cho mã tin cậy. Không suy ra rằng script có thể an toàn khi repo, runtime hoặc môi trường đã bị sửa. Không cấp quyền thực thi tự động cho model.
