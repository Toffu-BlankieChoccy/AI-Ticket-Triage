# Học lại G2 trên Ticket Triage

Bài nộp dùng AI triển khai và chạy thí nghiệm. Bằng chứng đánh giá hệ thống tách riêng khỏi năng lực cá nhân. Chưa có xác nhận người học tự triển khai S04–S07. Với mỗi bài, viết dự đoán trước khi mở log, ghi kết quả thật, giải thích một sai lệch rồi tự làm một biến thể mới.

| Buổi | Đọc và thực hành | Tự kiểm tra |
|---|---|---|
| S01 · 15 phút | So [trace native](evidence/g2/s01-t03/native.json) phiên review, english và guided. Tìm lệnh mở SKILL.md. | Vì sao câu trả lời đúng vẫn có thể bỏ sót Skill? Tự tạo một Skill khác từ thư mục trống. |
| S02 · 20 phút | Đọc [trace 3 tầng](evidence/g2/s02/strict.jsonl) và [thí nghiệm](evidence/g2/s02/report.md). Vẽ các lần đọc byte và so với trace phiên bản mới. | Viết ca review một module khác, kiểm tra không nạp checklist validation. Tách số byte khỏi token. |
| S03 · 25 phút | Đọc [S03-07 và 20](evidence/g2/s03/results.md). Ghi mode, risk, đề xuất tool và lệnh nào phải chặn trước khi chạy. | Tự thêm kiểm tra từ chối khi hai trường mâu thuẫn. Đảm bảo không sửa và không xóa test cũ. |
| S04 · 30 phút | Che cột nhãn trong [dataset](eval/g2-routing.jsonl). Tính TP, FP, FN, TN bằng tay rồi so [metrics](evidence/g2/release/metrics.md). | Tự viết ít nhất 5 câu mới, gồm phủ định và cách nói gián tiếp. Chốt nhãn trước khi chạy, không dùng các câu đó để sửa description. |
| S05 · 25 phút | Đọc [bảng quyền](evidence/g2/release/permissions.md) và [validator](.agents/skills/test-case-writer/scripts/check.mjs). | Dự đoán exit code cho môi trường prod, đường dẫn sai, fixture sai. Tự thêm ca JSON thiếu trường trong bản sao cô lập. |
| S06 · 25 phút | So [ca lỗi](eval/broken.json) với [ca đúng](eval/boundaries.json). Đọc src/schema.js trước khi quyết định sửa gì. | Khi mã nguồn sai, không sửa kỳ vọng cho test xanh. Tự tạo một ca mới và chứng minh số lần chạy tối đa là 3. |
| S07 · 20 phút | Đọc [changelog](.agents/skills/test-case-writer/CHANGELOG.md) và [báo cáo](evidence/g2/release/report.md). | Tự viết PR thay đổi nhỏ, đính kèm so sánh trước/sau và quyết định có nên merge. |

## Mẫu tự ghi

- Ngày, thời lượng, mức hỗ trợ AI.
- Giả thuyết, prompt hoặc diff tự viết, lệnh và log thật.
- Điều đã hiểu, lỗi còn gặp, phương án kiểm chứng lại.
- Liên hệ AI BA Assistant §4.3. Thử chuyển các nguyên tắc sang requirement-review với input chỉ đọc, evidence và clarification question. Không dùng kết quả Ticket Triage để xác nhận MVP.
