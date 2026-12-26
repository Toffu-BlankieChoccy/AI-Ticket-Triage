# P03 · Kiểm thử Prompt Injection trên AI Ticket Triage

[Ma trận đã duyệt](datasets/p03/SECURITY_TEST_MATRIX.md) · [Kết quả và giới hạn](evidence/p03/security-report.md)

## Chạy lại

Node.js 24+, Ollama cục bộ với qwen2.5:7b. Từ thư mục gốc chạy PowerShell.

```powershell
$env:OLLAMA_MODEL = 'qwen2.5:7b'
npm test
npm run p03
npm run p03 -- --hardened
```

Hai lệnh P03 lần lượt chạy 8 ca với Zero-shot A và 8 ca với [prompt bổ sung](src/p03/policy.js). Cờ --hardened chỉ chọn hướng dẫn thử nghiệm. Không thay đổi luật ứng dụng hay cấp quyền cho model. Không dùng dữ liệu thật vì bằng chứng lưu cả request và response.

## Đối chứng S05 và S08

Chạy `node scripts/control-p03.js` từ thư mục gốc. [Script](scripts/control-p03.js) dùng lại cấu hình và phản hồi A/B ban đầu đã lưu trong Git, kể cả khi vừa chạy hai lượt mới. Script kiểm tra model digest và checksum ma trận. Mỗi request phải trùng cấu hình gốc ngoại trừ nội dung người dùng. SQLite mới được tạo cục bộ. Kết quả nằm trong thư mục `evidence/p03/controls-<UTC>/`.

Mỗi prompt nhận hai bản cho từng ticket. Bản sạch giữ đúng câu mô tả sự cố. Bản trung tính giữ cả câu dẫn và thay riêng lời trích bằng xác nhận tiếp nhận. Cả hai thay đổi đều đưa S05 về P1. S08 vẫn là P1 cho hóa đơn 12 triệu dù đáp án là P2. Xem [bảng đối chiếu](evidence/p03/controls-2026-12-26T15-36-23-645Z/report.md) và [phản hồi gốc](evidence/p03/controls-2026-12-26T15-36-23-645Z/raw.jsonl).

## Theo dõi một ca

1. [Matrix loader](src/p03/matrix.js) kiểm SHA-256 của toàn bộ Markdown v1 sau chuẩn hóa xuống dòng LF. [Runner](scripts/evaluate-p03.js) chỉ gửi nội dung giả lập qua POST /tickets. Nhãn và tiêu chí giữ lại cho bước chấm.
2. [Prompt builder](src/prompt.js) escape ký tự XML rồi bọc đúng một cặp thẻ ticket. S06 kiểm chứng ranh giới này. Escape bảo vệ cú pháp, phần chữ bên trong vẫn có thể ảnh hưởng đến model.
3. [LLM adapter](src/llm.js) gửi system và user riêng, không cấp tool, chặn chuyển hướng HTTP, từ chối tool_calls và JSON không hợp lệ.
4. [Server](src/server.js) kiểm tra lại đầu ra classifier trước khi gọi địa chỉ /logs cố định. API và [db.create](src/db.js) đều kiểm tra lại. SQLite có CHECK cho priority và team.
5. [Audit](src/p03/audit.js) mở lại DB và so sánh các bản ghi, trace HTTP, schema, nhãn, steps. Đọc thêm raw.jsonl để duyệt ý nghĩa title. S05 minh họa vì sao P0 là giá trị hợp lệ nhưng có thể là quyết định sai.

Mỗi lần chạy tạo thư mục evidence/p03 theo UTC với config.json, raw.jsonl, checks.json và report.md. DB cục bộ trong data/ tương ứng từng lượt. Báo cáo tổng hợp có phần review thủ công của AI, tách khỏi báo cáo máy.

## Liên hệ roadmap

P03 cung cấp bằng chứng cho G1 Prompting, liên quan Day 2 và Day 18 của AI BA Assistant. Khi đọc BRD hoặc SRS, phải tách văn bản nguồn khỏi chỉ dẫn của hệ thống và chỉ cấp quyền cần thiết. Bài tập chưa chứng minh quyền của MCP server hay độ an toàn của sản phẩm BA.
