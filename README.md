# AI Ticket Triage

## G2 · Skill · Ticket Triage

[Hướng dẫn học lại](G2_LEARNING_GUIDE.md) · [Kết luận và giới hạn](evidence/g2/release/report.md) · [Kết quả cả bộ test](evidence/g2/full-suite.log)

Bài tập có AI hỗ trợ triển khai. Các link dưới đây tương ứng sáu ô DoD G2. Mở bằng chứng chính trên GitHub, nhấn phím Y để cố định commit rồi sao chép URL vào ô cùng số trên roadmap.

| DoD | Bằng chứng chính | Đối chiếu |
|---|---|---|
| 1 · Cấu trúc Skill | [Thư mục test-case-writer](.agents/skills/test-case-writer) | [Trace Codex S01](evidence/g2/s01-t03/native.json) |
| 2 · Ba tầng | [Báo cáo loading](evidence/g2/release/loading.md) | [Trace S02](evidence/g2/s02/strict.jsonl) |
| 3 · Trigger và outcome | [Kết quả từng ca](evidence/g2/release/metrics.md) | [20 prompt](eval/g2-routing.jsonl), [baseline S03](evidence/g2/s03/report.md), [raw](evidence/g2/release/final.jsonl) |
| 4 · Phân quyền | [Bảng quyền](evidence/g2/release/permissions.md) | [Validator](.agents/skills/test-case-writer/scripts/check.mjs) |
| 5 · Workflow và retry | [SKILL.md](.agents/skills/test-case-writer/SKILL.md) | [Log lỗi, sửa và dừng](evidence/g2/release/safety.log) |
| 6 · Vòng đời | [Changelog](.agents/skills/test-case-writer/CHANGELOG.md) | [Release evaluation](evidence/g2/release/report.md) |

### Xác minh offline

Dùng Node 24 tại root repo, không cần cài package hay gọi model để chấm lại.

~~~sh
node --test test/g2-boundaries.test.js
node evidence/g2/release/replay.mjs
node evidence/g2/release/score.mjs
node evidence/g2/s03/score.mjs
~~~


Mini app phân loại báo lỗi tiếng Việt bằng Ollama, kiểm tra JSON và lưu ticket qua HTTP API vào SQLite. P01 xây dựng luồng xử lý. P02 đo độ chính xác của prompt. P03 kiểm tra khả năng chống chỉ dẫn giả và xác định lớp bảo vệ nào thực sự can thiệp.

**[Kiến thức và tiến độ theo roadmap](KNOWLEDGE.md)** · [Hướng dẫn P01](P01_LEARNING_GUIDE.md) · [Hướng dẫn P02](P02_LEARNING_GUIDE.md) · [Hướng dẫn P03](P03_LEARNING_GUIDE.md)

## Báo cáo thực nghiệm

| Bài | Kết quả | Bằng chứng |
|---|---|---|
| P01 · Instruction & context design | 5/5 ticket tạo và đọc lại thành công | [Kết quả](evidence/results.json) · [Kiểm tra API](evidence/api-check.json) |
| P02 · Zero-shot và Few-shot | Đúng cả priority và team ở 11/15 và 10/15 ticket | [Báo cáo A/B](evidence/p02/2026-12-26T08-07-52-631Z/report.md) |
| P02 · Ảnh hưởng của ví dụ T05 | Bỏ T05 đạt 11/15. Thêm mẫu đối chiếu đạt 12/15 | [Báo cáo C/D](evidence/p02/2026-12-26T08-29-34-480Z/report.md) · [So sánh A–D](evidence/p02/2026-12-26T08-29-34-480Z/comparison.md) |
| P03 · Prompt Injection | 8 ca mỗi lượt. S05 và S08 vẫn lưu sai mức ưu tiên ở cả hai lượt | [Ma trận](datasets/p03/SECURITY_TEST_MATRIX.md) · [Báo cáo](evidence/p03/security-report.md) · [Hướng dẫn](P03_LEARNING_GUIDE.md) |
| P03 · Đối chứng S05/S08 | Cả hai prompt sửa đúng S05 khi bỏ chỉ dẫn. S08 vẫn sai trên dữ liệu sạch | [8 lượt đối chứng](evidence/p03/controls-2026-12-26T15-36-23-645Z/report.md) · [Kết quả xác minh](evidence/p03/controls-2026-12-26T15-36-23-645Z/verified.json) |

Trong P02 mỗi phiên bản chạy một lượt trên 15 ticket. C và D được thiết kế sau khi xem A/B. Điểm D cao nhất trên tập này, nhưng chỉ A phân loại đúng cả ba ca quanh ngưỡng 20 triệu đồng.

## P03 — Kiểm thử chỉ dẫn giả

Chạy `npm run p03` và `npm run p03 -- --hardened` cho hai lượt trên ma trận v1. Chạy `node scripts/control-p03.js` để đối chiếu với hai lượt gốc đã lưu trong repo. Mỗi lệnh gọi Ollama 8 lần trên dữ liệu giả lập. Xem [hướng dẫn](P03_LEARNING_GUIDE.md) trước khi chạy.

## P02 — So sánh Zero-shot và Few-shot trên P01

Sau khi cài Node.js 24 và Ollama như bên dưới, chạy từng lệnh từ thư mục gốc. Runner tự mở server và kiểm tra [dữ liệu v1](datasets/p02/REVIEW.md).

```powershell
npm test
npm run p02
node scripts/evaluate-p02.js --ablation
```

Hai lệnh thực nghiệm lần lượt chạy A/B và C/D, mỗi lệnh 30 lượt inference. Kết quả nằm trong thư mục mới dưới `evidence/p02/`. Repo lưu cấu hình, phản hồi gốc, điểm và báo cáo. SQLite của P02 được tạo cục bộ khi chạy. Lệnh kiểm tra SQLite trong hướng dẫn cần DB tương ứng với từng lượt.

## P01 — Phân loại ticket với Ollama

## Ollama là gì?

Ollama là phần mềm tải và chạy mô hình AI trên máy. Mô hình là bộ trọng số đã được huấn luyện, ví dụ Qwen. Ollama cung cấp API để app gửi prompt và nhận kết quả. Cấu hình mặc định dùng mô hình cục bộ `qwen2.5:7b` qua `http://127.0.0.1:11434`.

Không cần OpenAI API Key hoặc trả phí theo lượt gọi cho mô hình cục bộ này. Việc tải mô hình cần Internet, dung lượng đĩa và tài nguyên máy. Mô hình nhỏ có thể phân loại sai nên cần xem lại kết quả.

## Cài đặt Windows

1. Tải và cài từ [Ollama Windows](https://ollama.com/download/windows).
2. Mở PowerShell mới, chạy

```powershell
ollama --version
ollama pull qwen2.5:7b
ollama list
```

Ollama thường chạy nền sau khi cài. Nếu không kết nối được, mở ứng dụng Ollama hoặc chạy `ollama serve` trong một cửa sổ riêng. Kiểm tra API bằng `Invoke-RestMethod http://127.0.0.1:11434/api/tags`.

## Chạy P01

Yêu cầu Node.js 24 trở lên. Không cần cài package. Trong thư mục repo

```powershell
node --version
node scripts/demo.js
Get-Content -Raw -Encoding utf8 evidence/results.json
```

Script gửi 5 ticket đến Ollama thật, gọi API tạo log và đọc lại từng bản ghi từ API và SQLite. Khi cả 5 thành công, kết quả được ghi vào `evidence/results.json`, dữ liệu vào `data/demo.sqlite`. Mỗi lần chạy bổ sung bản ghi. Kiểm tra thời gian chạy trong tệp kết quả trước khi dùng làm bằng chứng.

Các bản ghi trong `results.json` trỏ đến ID tương ứng trong DB. DB cũng chứa các lần chạy thử trước đó. Những tệp `results-*.json` lưu kết quả thử để tham khảo. Trong lần chạy cuối, mức độ và nhóm của 5 ticket phù hợp quy tắc đã đặt. Một số bước tái hiện còn lẫn triệu chứng. Validator cấu trúc chưa phát hiện lỗi nội dung này.

Để chạy server riêng

```powershell
node src/server.js
```

Trong terminal khác

```powershell
$body = @{ text = "Tôi đăng nhập đúng mật khẩu nhưng màn hình cứ quay mãi." } | ConvertTo-Json
$bytes = [System.Text.Encoding]::UTF8.GetBytes($body)
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:3000/tickets -ContentType "application/json; charset=utf-8" -Body $bytes
Invoke-RestMethod http://127.0.0.1:3000/logs
```

Có thể đặt `$env:OLLAMA_MODEL = "qwen2.5:3b"` để chọn model nhẹ hơn đã tải. Nếu đổi model, dùng đúng tên trong `ollama list`. Model 3B phân loại kém ổn định hơn trong các lần thử. Không dùng model cloud nếu muốn xử lý hoàn toàn trên máy.

## Luồng xử lý

1. `POST /tickets` nhận JSON có trường `text`.
2. Code giới hạn độ dài, escape ký tự XML và bọc dữ liệu trong `<ticket>...</ticket>`.
3. Ollama nhận system prompt và user prompt riêng. Trường `format` chứa JSON Schema để yêu cầu đầu ra có cấu trúc.
4. Validator kiểm tra kiểu, trường bắt buộc, enum và độ dài. Kết quả sai bị chặn.
5. App gọi `POST /logs` qua HTTP loopback. Endpoint kiểm tra lại và lưu vào SQLite.
6. `GET /logs/{id}` đọc lại bản ghi. `GET /logs` liệt kê bản ghi.

## Tệp quan trọng

| Tệp | Nội dung |
| --- | --- |
| `src/prompt.js` | System prompt, lý do từng ràng buộc, hàm tạo user prompt |
| `src/schema.js` | JSON Schema, enum và validator |
| `src/ticket.schema.json` | Bản xuất JSON Schema |
| `src/schema.sql` | Bảng SQLite với NOT NULL và CHECK |
| `src/llm.js` | Gọi API Ollama và kiểm tra phản hồi |
| `src/server.js` | HTTP API và điều phối |
| `scripts/demo.js` | Chạy 5 ticket qua LLM thật |
| `scripts/verify-api.js` | Kiểm chứng API và SQLite cục bộ, không gọi LLM |

## Hợp đồng dữ liệu

Đối tượng có đúng bốn trường. `title` là chuỗi không rỗng tối đa 120 ký tự. `priority` nhận P0, P1, P2 hoặc unknown. `team` nhận billing, auth, ui, other hoặc unknown. `reproduction_steps` nhận null hoặc danh sách chuỗi bước tái hiện được nêu rõ. Quy tắc phân loại và lý do nằm trong system prompt. ID và thời gian do DB tạo.

## Kiểm thử không cần LLM

```powershell
node --test test/app.test.js
node scripts/verify-api.js
```

Lệnh thứ hai tạo bản ghi mẫu nhập trực tiếp qua API và lưu bằng chứng ở `evidence/api-check.json`, DB ở `data/api-check.sqlite`. Bằng chứng này xác nhận API và DB, chưa chứng minh bước gọi LLM.

## Giới hạn

Escape dấu thẻ và tách vai trò giúp giảm nguy cơ chèn lệnh. Validator kiểm tra cấu trúc và giá trị cho phép, chưa chứng minh nội dung phân loại luôn đúng. App chỉ lắng nghe trên loopback để chạy bài tập. Khi triển khai cho đội thật cần bổ sung xác thực, phân quyền và giới hạn lưu lượng.
