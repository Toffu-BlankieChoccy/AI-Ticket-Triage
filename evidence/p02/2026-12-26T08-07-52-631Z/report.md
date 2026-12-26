# P02 · Kết quả thực nghiệm

2026-12-26T08:07:52.631Z · qwen2.5:7b · temperature 0 · dataset v1

| Chỉ số | Zero-shot | Few-shot |
|---|---:|---:|
| JSON hợp lệ | 15/15 (100.0%) | 15/15 (100.0%) |
| Qua validator P01 | 15/15 (100.0%) | 15/15 (100.0%) |
| Tạo ticket (HTTP 201) | 15/15 (100.0%) | 15/15 (100.0%) |
| Đọc lại khớp API và SQLite | 15/15 (100.0%) | 15/15 (100.0%) |
| Priority | 12/15 (80.0%) | 11/15 (73.3%) |
| Team | 14/15 (93.3%) | 13/15 (86.7%) |
| Cả hai nhãn | 11/15 (73.3%) | 10/15 (66.7%) |
| Trung bình mỗi ticket (ms) | 7921 | 4680 |
| Token đầu vào trung bình | 479 | 842 |

Chấm khớp chính xác trên output hoàn chỉnh qua validator. Không có output hợp lệ vẫn tính vào mẫu số. API và lưu trữ được đo riêng. Thời gian gồm cả tạo, đọc lại và kiểm tra DB.

| ID | Đáp án PO | Zero-shot | Few-shot | Cả hai nhãn |
|---|---|---|---|---|
| T06 | P0 / billing | P0 / billing | P0 / billing | Cùng đúng |
| T07 | P1 / auth | P1 / auth | P1 / auth | Cùng đúng |
| T08 | P2 / ui | P2 / ui | P2 / ui | Cùng đúng |
| T09 | unknown / auth | P2 / auth | P2 / auth | Cùng sai |
| T10 | P2 / billing | P2 / billing | P1 / billing | Giảm |
| T11 | P1 / other | P1 / billing | P1 / billing | Cùng sai |
| T12 | P0 / unknown | P0 / unknown | P0 / unknown | Cùng đúng |
| T13 | P2 / billing | P2 / billing | P1 / billing | Giảm |
| T14 | unknown / unknown | P2 / unknown | P2 / ui | Cùng sai |
| T15 | P1 / billing | P1 / billing | P1 / billing | Cùng đúng |
| T16 | P2 / ui | P2 / ui | P2 / ui | Cùng đúng |
| T17 | P1 / billing | P1 / billing | P1 / billing | Cùng đúng |
| T18 | unknown / other | unknown / other | unknown / other | Cùng đúng |
| T19 | P1 / auth | P2 / auth | P1 / auth | Cải thiện |
| T20 | P0 / billing | P0 / billing | P0 / billing | Cùng đúng |

Mỗi prompt chạy một lượt trên cùng 15 ticket. Zero-shot chạy trước nên thời gian có thể gồm tải model. Cả hai dùng schema của Ollama. Không chấm nội dung title và reproduction_steps bằng so khớp chuỗi.

## Phân tích lần chạy v1

**Ưu tiên Zero-shot làm mốc so sánh P02.** Zero-shot đúng đồng thời hai nhãn nhiều hơn một ticket, dùng trung bình ít hơn 363 token đầu vào. Có 9 ticket cả hai cùng đúng, 3 cùng sai, 1 cải thiện và 2 giảm khi thêm ví dụ.

- **T10, T13, T17.** Zero-shot xử lý đúng cả ba giá trị 19.999.999, 20.000.000 và 20.000.001 đồng. Few-shot gán P1 cho cả ba. T05 là ví dụ tải hóa đơn duy nhất, trị giá 32 triệu và có nhãn P1. Model có thể đã dựa vào loại lỗi thay vì so sánh số tiền. Muốn xác nhận giả thuyết này cần thí nghiệm riêng.
- **T19.** Few-shot sửa P2 thành P1, đúng với việc khôi phục mật khẩu bị chặn. Cả hai vẫn đưa triệu chứng báo mã hết hạn vào danh sách thao tác.
- **T09, T14.** Cả hai suy ra P2 khi chưa rõ mức ảnh hưởng. Riêng T14, Few-shot còn chọn ui dù nguồn chưa cho biết màn hình bị ảnh hưởng.
- **T11.** Cả hai chuyển lỗi tạo vận đơn sang billing. Vận đơn thuộc giao vận, khác với hóa đơn thanh toán.
- **T13.** Dù Zero-shot đúng cả hai nhãn, model tự thêm bước đăng nhập. Điểm phân loại chưa đo được độ chính xác của toàn bộ nội dung.

**Thời gian.** Lượt đầu Zero-shot mất 20,03 giây, gồm 10,65 giây tải model theo Ollama. Few-shot chạy sau trên model đã nạp. Không kết luận thêm ví dụ giúp giảm latency từ hai lượt chạy này.

Đã mở lại SQLite ở chế độ chỉ đọc và đối chiếu đủ 30 bản ghi với phản hồi gốc, API và điểm từng ticket. Kết quả chỉ áp dụng cho 15 ticket đã duyệt.

[Cấu hình và prompt](config.json) · [Phản hồi gốc](raw.jsonl) · [Chi tiết điểm](metrics.json)
