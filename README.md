# P01 — Phân loại ticket với Ollama

Mini app nhận báo lỗi tiếng Việt, dùng LLM chạy trên máy để phân loại, kiểm tra JSON và lưu ticket vào SQLite qua API tạo log.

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
