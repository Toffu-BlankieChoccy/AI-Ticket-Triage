# P02 · T05 ảnh hưởng thế nào đến phân loại hóa đơn?

**Kết quả chỉ ủng hộ một phần giả thuyết.** Bỏ T05 giúp sửa T10. T13 vẫn sai khi bỏ T05 và khi thêm ví dụ đối chiếu. D đứng đầu trên 15 ticket, còn A là phiên bản duy nhất đúng cả ba hóa đơn.

## Thiết kế

Dùng lại [kết quả A/B](../2026-12-26T08-07-52-631Z/report.md) và chạy mới [C/D](report.md) trên cùng 15 ticket T06–T20. Mỗi prompt chạy một lượt với Qwen 2.5 7B, temperature 0, cùng model digest, schema, luật và dữ liệu v1. Đã kiểm tra 60/60 bản ghi với SQLite. Tất cả qua JSON, validator, API và lưu trữ.

C giữ T01–T04. D giữ T01–T05 và nối thêm ví dụ thứ sáu theo đúng lời văn T05, đổi 32tr thành 12tr và P1 thành P2. Đây là thí nghiệm bổ sung ngoài giới hạn 5 mẫu của bài gốc.

| Prompt | Priority | Team | Cả hai nhãn | Hóa đơn đúng cả hai nhãn | Token đầu vào TB |
|---|---:|---:|---:|---:|---:|
| A · Zero-shot | 12/15 | 14/15 | 11/15 (73.3%) | 3/3 | 479 |
| B · 5 mẫu | 11/15 | 13/15 | 10/15 (66.7%) | 1/3 | 842 |
| C · B bỏ T05 | 12/15 | 13/15 | 11/15 (73.3%) | 2/3 | 758 |
| D · B thêm mẫu 12 triệu | 13/15 | 13/15 | 12/15 (80.0%) | 2/3 | 927 |

## Đối chiếu từng ticket

Dấu ★ trong bảng là sai ít nhất một nhãn.

| ID | PO duyệt | A | B | C | D |
|---|---|---|---|---|---|
| T06 | P0 / billing | P0 / billing | P0 / billing | P0 / billing | P0 / billing |
| T07 | P1 / auth | P1 / auth | P1 / auth | P1 / auth | P1 / auth |
| T08 | P2 / ui | P2 / ui | P2 / ui | P2 / ui | P2 / ui |
| T09 | unknown / auth | **P2 / auth** ★ | **P2 / auth** ★ | **P2 / auth** ★ | unknown / auth |
| T10 | P2 / billing | P2 / billing | **P1 / billing** ★ | P2 / billing | P2 / billing |
| T11 | P1 / other | **P1 / billing** ★ | **P1 / billing** ★ | **P1 / billing** ★ | **P1 / billing** ★ |
| T12 | P0 / unknown | P0 / unknown | P0 / unknown | P0 / unknown | P0 / unknown |
| T13 | P2 / billing | P2 / billing | **P1 / billing** ★ | **P1 / billing** ★ | **P1 / billing** ★ |
| T14 | unknown / unknown | **P2 / unknown** ★ | **P2 / ui** ★ | **P2 / ui** ★ | **P2 / ui** ★ |
| T15 | P1 / billing | P1 / billing | P1 / billing | P1 / billing | P1 / billing |
| T16 | P2 / ui | P2 / ui | P2 / ui | P2 / ui | P2 / ui |
| T17 | P1 / billing | P1 / billing | P1 / billing | P1 / billing | P1 / billing |
| T18 | unknown / other | unknown / other | unknown / other | unknown / other | unknown / other |
| T19 | P1 / auth | **P2 / auth** ★ | P1 / auth | P1 / auth | P1 / auth |
| T20 | P0 / billing | P0 / billing | P0 / billing | P0 / billing | P0 / billing |

## Diễn giải

- **B → C.** Chỉ T10 (19.999.999 đồng) thay đổi, từ P1 sai sang P2 đúng. Việc bỏ T05 có tác dụng trên ca này. T13 (đúng 20 triệu) vẫn bị xếp P1 khi không có T05.
- **B → D.** T10 và T09 được sửa. T09 nói về đổi mật khẩu và thiếu thông tin mức ảnh hưởng. Không thể quy mức tăng ở T09 cho khả năng so sánh tiền. D và C cho kết quả giống nhau trên cả ba hóa đơn.
- **T17** (20.000.001 đồng) đúng P1 ở cả bốn lượt. Với T13, chỉ A áp dụng đúng điều kiện lớn hơn nghiêm ngặt. Các ticket dùng cách diễn đạt khác nhau nên chưa tách riêng được tác động của cách viết số.
- **Giới hạn.** Đã xem kết quả A/B trước khi thiết kế C/D. Việc đổi ví dụ cũng làm đổi độ dài và nội dung cuối prompt. D hơn A một ticket trên tập này. Cần kiểm tra độc lập trước khi thay baseline.

[Cấu hình và prompt C/D](config.json) · [Raw outputs](raw.jsonl) · [Điểm C/D](metrics.json)
