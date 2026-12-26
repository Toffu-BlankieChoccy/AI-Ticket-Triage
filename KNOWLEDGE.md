# P01–P02 · Kiến thức và bằng chứng theo roadmap

Ngày đối chiếu 26/12/2026 · [README](README.md) · [Hướng dẫn P01](P01_LEARNING_GUIDE.md) · [Hướng dẫn P02](P02_LEARNING_GUIDE.md)

## Từ phân loại ticket đến đánh giá prompt

**P01 · Instruction & context design.** Tách luật khỏi báo lỗi trong thẻ XML, escape ký tự đặc biệt, yêu cầu bốn trường JSON và kiểm tra trước khi lưu. [Prompt](src/prompt.js) và [validator](src/schema.js) giải quyết hai việc khác nhau. Validator chấp nhận cả P1 và P2, nên JSON hợp lệ vẫn có thể sai nghiệp vụ. [Năm ticket demo](evidence/results.json) đi qua API và SQLite. Một số bước tái hiện còn lẫn triệu chứng.

**P02 · Few-shot examples.** T01–T05 làm mẫu, T06–T20 dùng để chấm. [Ground truth](datasets/p02/evaluation.v1.json) là nhãn chuẩn đã duyệt. [Evaluation](src/p02/report.js) là quá trình đối chiếu dự đoán với nhãn chuẩn. Mỗi trường được chấm riêng và joint chỉ đúng khi cả hai cùng đúng. Một ticket sai làm tỷ lệ thay đổi 6,67 điểm phần trăm.

| Quan sát từ [bốn thí nghiệm](evidence/p02/2026-12-26T08-29-34-480Z/comparison.md) | Bài học |
|---|---|
| A đúng 11/15, B đúng 10/15. B sửa T19 nhưng làm sai T10 và T13. | Khi thay prompt, kiểm tra cả trường hợp tiến bộ và hồi quy. |
| C bỏ T05, sửa được T10. D bổ sung ví dụ đối chiếu, sửa T10 và T09 so với B. | So sánh từng trường hợp để kiểm tra giả thuyết. T09 thuộc domain khác nên chưa thể quy toàn bộ mức tăng cho cách xử lý số tiền. |
| Chỉ A xử lý đúng T13 tại đúng 20 triệu. T11 và T14 sai ở cả bốn phiên bản. | Test giá trị biên, phân biệt domain và kiểm tra khi nào cần trả unknown. |
| Cả 60 phản hồi qua validator. T13 của A vẫn thêm bước đăng nhập không có trong nguồn. | Điểm phân loại không đo độ trung thực của tiêu đề và bước tái hiện. |

## Đối chiếu AIM · G1 Prompting

Đây là đối chiếu bằng chứng với các tiêu chí liên quan trong DoD, chưa phải kết quả chấm của mentor.

| Tiêu chí | Bằng chứng hiện có | Phần còn thiếu |
|---|---|---|
| #1 · P01 | [System và user message](src/llm.js), thẻ ticket, [output contract](src/ticket.schema.json) và [test escape](test/app.test.js) | Chờ mentor duyệt P01. |
| #2 · P02 | [Năm ví dụ](datasets/p02/few-shot.v1.json), bộ đề cố định và [so sánh ban đầu](evidence/p02/2026-12-26T08-07-52-631Z/report.md) | Đạt một phần. B chưa vượt A. D dùng 6 mẫu và được thiết kế sau khi xem kết quả. Cần chốt prompt rồi đánh giá trên tập độc lập chưa dùng để tinh chỉnh để chứng minh cải thiện. |
| #4 · Structured output | [Kiểm tra trước khi lưu](src/server.js) và [test dữ liệu sai](test/app.test.js) | Có bằng chứng kỹ thuật trong mini app. |
| #3 · P03 | Đã có kiểm tra escape thẻ | Chưa có ma trận prompt injection và phân tích biện pháp được code thực thi. |

## Năng lực người học

| Mức | Bằng chứng đến nay |
|---|---|
| Understand | Người học giải thích được vì sao phải giữ nguyên model khi so prompt, nhận ra rò rỉ đáp án và phân biệt JSON hợp lệ với phân loại đúng. |
| Implement | Người học quyết định quy tắc về hóa đơn và team, duyệt dữ liệu. AI triển khai runner, scorer và chạy kiểm thử. Chưa có bằng chứng người học tự sửa logic cốt lõi. |
| Evaluate | Người học tự tính đúng 3/5 priority, 3/5 team và 2/5 joint trong bài luyện, đề xuất kiểm tra ảnh hưởng T05. Phân tích A–D có AI hỗ trợ. Cần tự giải thích giới hạn của thử nghiệm để đánh giá độc lập. |

## Liên hệ AI BA Assistant

Đối chiếu Project Plan V2 (§3, §4.5–4.6, §9, §12), roadmap 20 ngày và Learning Protocol §5. Bằng chứng của bài tập được theo dõi riêng với nghiệm thu MVP.

| Module và task liên quan | Có thể áp dụng | Còn phải chứng minh trên sản phẩm |
|---|---|---|
| G1 Prompting · D01-T3, T4, T6, Day 2 | Chuẩn bị nhãn, so prompt trên cùng dữ liệu, kiểm tra schema | Requirement Analyzer chạy trên tài liệu Expense Reimbursement, đối chiếu facts, gaps và nguồn. |
| G7 Workflow và G8 Harness · Day 5, 14–15 | Luồng gọi API, timeout, log từng ticket, kiểm tra kết quả và lỗi | Luồng BA hoàn chỉnh, kiểm thử nhánh lỗi, retry giới hạn và trace. |
| Evaluation xuyên module · Day 10, 16–18 | Đóng băng dữ liệu, lưu raw output và phân tích hồi quy | Tách tập phát triển và nghiệm thu, đo precision, recall, F1, citation và abstention theo kế hoạch. |
| G2 Skill, G3 Tool Calling & MCP, G4 Agent, G5 Multi-agent, G6 Orchestrator, G9 RAG | P01–P02 chưa chứng minh các module này | Cần bằng chứng thực thi riêng. Việc ứng dụng gọi HTTP chưa chứng minh model tự chọn tool hoặc dùng MCP. |

Chưa dùng P01–P02 để ghi nhận hoàn thành ngày, module hoặc milestone nào của AI BA Assistant.
