# P02 · Zero-shot và Few-shot trên app phân loại ticket P01

**Câu hỏi thực nghiệm** — Với cùng model và luật nghiệp vụ, thêm năm ví dụ có giúp phân loại đúng cả priority và team trên 15 ticket mới?

[Bảng điểm từng ticket](evidence/p02/2026-12-26T08-07-52-631Z/report.md) · [Dữ liệu PO duyệt](datasets/p02/REVIEW.md) · [Cấu hình lần chạy](evidence/p02/2026-12-26T08-07-52-631Z/config.json)

## Chạy lại

Dùng Node.js 24 trở lên, Ollama đang chạy trên máy với qwen2.5:7b. Từ thư mục dự án, dùng PowerShell.

```powershell
node --version
ollama list
node --test test/*.test.js
$env:OLLAMA_MODEL = 'qwen2.5:7b'
node scripts/evaluate-p02.js
```

Nếu thiếu model, chạy `ollama pull qwen2.5:7b` trước. Mỗi lần chạy tạo thư mục theo thời gian UTC và một DB mới dưới data/. Không cần mở server P01 riêng. Nếu có lỗi ở một ticket, chương trình ghi lỗi và tiếp tục. Chỉ dùng dữ liệu giả lập vì log lưu cả nội dung ticket.

Để kiểm tra lại lần chạy đầu trên máy này mà không gọi model, dùng lệnh dưới đây. Với lần chạy khác, thay đường dẫn bằng thư mục được in ở đầu phiên. DB cục bộ được .gitignore loại khỏi Git nên cần giữ tệp SQLite tương ứng để chạy bước này.

```powershell
node scripts/verify-p02.js evidence/p02/2026-12-26T08-07-52-631Z
```

## Một ticket đi qua hệ thống như thế nào?

1. [protocol.js](src/p02/protocol.js) kiểm SHA-256 của hai tệp đã duyệt trước khi chạy. Đổi một byte sẽ làm dừng thí nghiệm. Nếu sửa dữ liệu, hãy tạo phiên bản mới. T01–T05 có input và output đầy đủ. T06–T20 có hai nhãn chuẩn và lý do.
2. Zero-shot dùng luật và hợp đồng JSON. Few-shot nối thêm năm cặp input và output mẫu vào cùng phần luật. Model sử dụng ví dụ trong context của từng request. Trọng số model giữ nguyên.
3. [Runner](scripts/evaluate-p02.js) chỉ gửi text của một ticket qua POST /tickets. Mỗi request có system prompt và một user message bọc trong thẻ ticket. Không gửi nhãn chuẩn, lý do hoặc lịch sử chat. Tên variant do runner chọn khi tạo server.
4. [LLM adapter](src/llm.js) lưu phản hồi Ollama trước khi parse, sau đó chạy validator P01. Server gọi POST /logs. Runner đối chiếu ticket gốc với kết quả tạo, GET /logs/{id} và dòng trong SQLite.
5. [Scorer](src/p02/report.js) ghép kết quả theo variant, ID và nội dung. Chỉ sau khi có đầu ra mới so từng trường với nhãn chuẩn. File raw.jsonl giữ phản hồi từng request. metrics.json giữ điểm và lỗi. report.md hiển thị bảng so sánh.

## Đọc điểm

Hai trường có tập nhãn đóng nên chấm exact match trực tiếp, không cần LLM chấm. Mỗi tỷ lệ có mẫu số 15, kể cả khi model lỗi. Một ticket tương ứng 6,67 điểm phần trăm.

| Chỉ số | Điều kiện được tính đúng |
|---|---|
| JSON | Parse được nội dung model trả về |
| Schema | Qua validator P01 gồm cả kiểm tra độ dài và enum |
| API | POST /tickets trả 201 sau khi tạo log |
| Persistence | Nội dung model, bản ghi tạo, đọc lại qua API và DB khớp |
| Priority hoặc Team | Output hoàn chỉnh qua validator và trường tương ứng đúng nhãn |
| Joint Accuracy | Cả hai nhãn đúng trên cùng ticket |

Ví dụ, với T11, nếu model dự đoán P1/billing thay vì P1/other, chỉ cột Priority được điểm trong ba chỉ số phân loại. Có thể chấm đúng nhãn nhưng lưu DB lỗi nên điểm kỹ thuật được tính riêng.

## Kiểm tra ảnh hưởng của T05

[So sánh A, B, C và D](evidence/p02/2026-12-26T08-29-34-480Z/comparison.md) dùng lại bằng chứng A/B ban đầu. C giữ T01–T04. D giữ T01–T05 và thêm ví dụ giống T05 về cách diễn đạt nhưng đổi 32 triệu thành 12 triệu, P1 thành P2. D dùng 6 ví dụ cho thí nghiệm bổ sung, ngoài giới hạn 3–5 ví dụ của bài gốc. Không thay đổi hai tệp v1.

Để chạy lại riêng C và D, dùng `node scripts/evaluate-p02.js --ablation`. Runner đối chiếu cấu hình gốc trước khi gọi model 30 lần. Thư mục mới chứa báo cáo C/D. Để kiểm tra lại bằng chứng C/D đã lưu, dùng `node scripts/verify-p02.js evidence/p02/2026-12-26T08-29-34-480Z`.

## Giới hạn

Chỉ một lượt cho mỗi prompt, thứ tự cố định. Kiểm tra thời gian tải model và cache trước khi diễn giải latency. Schema do Ollama áp dụng ở cả hai lượt. Các nhãn đúng không đảm bảo title và reproduction_steps bám sát nguồn. Nếu tinh chỉnh prompt dựa vào các lỗi đã thấy, cần bộ kiểm tra độc lập mới để đánh giá khả năng khái quát.

P02 là bài luyện Prompting và Evaluation liên quan Day 1, 16–17 của AI BA Assistant. PO đã duyệt nhãn. AI viết implementation và chạy kiểm thử. Bằng chứng này được theo dõi riêng với tiến độ MVP và năng lực tự triển khai của người học.
