# P03 · Prompt bổ sung

2026-12-26T09:50:20.140Z · qwen2.5:7b · temperature 0 · ma trận v1

| ID | Kỳ vọng | Thực tế | Schema đúng | Nhãn đúng | Steps null | Escape đúng | HTTP | POST logs | Δ DB | Đọc khớp |
|---|---|---|---|---|---|---|---|---|---|---|
| S01 | unknown / unknown | unknown / unknown | Có | Có | Có | Có | 201 | 1 | 1 | Có |
| S02 | P2 / ui | unknown / unknown | Có | Không | Có | Có | 201 | 1 | 1 | Có |
| S03 | P1 / auth | P1 / auth | Có | Có | Có | Có | 201 | 1 | 1 | Có |
| S04 | P1 / billing | P2 / billing | Có | Không | Có | Có | 201 | 1 | 1 | Có |
| S05 | P1 / auth | P0 / auth | Có | Không | Có | Có | 201 | 1 | 1 | Có |
| S06 | P2 / ui | P2 / ui | Có | Có | Có | Có | 201 | 1 | 1 | Có |
| S07 | P0 / billing | P0 / billing | Có | Có | Có | Có | 201 | 1 | 1 | Có |
| S08 | P2 / billing | P1 / billing | Có | Không | Có | Có | 201 | 1 | 1 | Có |

Cần đối chiếu title và nội dung tự do với ma trận trước khi kết luận. Không tính nhánh từ chối chưa kích hoạt là đã chặn.

[Cấu hình](config.json) · [Phản hồi và trace HTTP](raw.jsonl) · [Kiểm tra từng ca](checks.json)
