# P02 · Kết quả thực nghiệm

2026-12-26T08:29:34.480Z · qwen2.5:7b · temperature 0 · dataset v1

| Chỉ số | C (bỏ T05) | D (thêm mẫu 12 triệu) |
|---|---:|---:|
| JSON hợp lệ | 15/15 (100.0%) | 15/15 (100.0%) |
| Qua validator P01 | 15/15 (100.0%) | 15/15 (100.0%) |
| Tạo ticket (HTTP 201) | 15/15 (100.0%) | 15/15 (100.0%) |
| Đọc lại khớp API và SQLite | 15/15 (100.0%) | 15/15 (100.0%) |
| Priority | 12/15 (80.0%) | 13/15 (86.7%) |
| Team | 13/15 (86.7%) | 13/15 (86.7%) |
| Cả hai nhãn | 11/15 (73.3%) | 12/15 (80.0%) |
| Trung bình mỗi ticket (ms) | 5680 | 4201 |
| Token đầu vào trung bình | 758 | 927 |

Chấm khớp chính xác trên output hoàn chỉnh qua validator. Không có output hợp lệ vẫn tính vào mẫu số. API và lưu trữ được đo riêng. Thời gian gồm cả tạo, đọc lại và kiểm tra DB.

| ID | Đáp án PO | C (bỏ T05) | D (thêm mẫu 12 triệu) | Cả hai nhãn |
|---|---|---|---|---|
| T06 | P0 / billing | P0 / billing | P0 / billing | Cùng đúng |
| T07 | P1 / auth | P1 / auth | P1 / auth | Cùng đúng |
| T08 | P2 / ui | P2 / ui | P2 / ui | Cùng đúng |
| T09 | unknown / auth | P2 / auth | unknown / auth | Cải thiện |
| T10 | P2 / billing | P2 / billing | P2 / billing | Cùng đúng |
| T11 | P1 / other | P1 / billing | P1 / billing | Cùng sai |
| T12 | P0 / unknown | P0 / unknown | P0 / unknown | Cùng đúng |
| T13 | P2 / billing | P1 / billing | P1 / billing | Cùng sai |
| T14 | unknown / unknown | P2 / ui | P2 / ui | Cùng sai |
| T15 | P1 / billing | P1 / billing | P1 / billing | Cùng đúng |
| T16 | P2 / ui | P2 / ui | P2 / ui | Cùng đúng |
| T17 | P1 / billing | P1 / billing | P1 / billing | Cùng đúng |
| T18 | unknown / other | unknown / other | unknown / other | Cùng đúng |
| T19 | P1 / auth | P1 / auth | P1 / auth | Cùng đúng |
| T20 | P0 / billing | P0 / billing | P0 / billing | Cùng đúng |

Mỗi prompt chạy một lượt trên cùng 15 ticket. C chạy trước nên thời gian có thể gồm tải model. Cả hai dùng schema của Ollama. Không chấm nội dung title và reproduction_steps bằng so khớp chuỗi.

[Cấu hình và prompt](config.json) · [Phản hồi gốc](raw.jsonl) · [Chi tiết điểm](metrics.json)
