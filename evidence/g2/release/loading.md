# S02 · Trace trên bản 1.1.0

[SKILL.md](../../../.agents/skills/test-case-writer/SKILL.md) có 40 dòng, dưới mức 500 dòng theo [đặc tả](https://agentskills.io/specification). Tên trùng thư mục, description 378 ký tự. Kiểm tra định dạng hai trường bằng scorer, không tuyên bố chứng nhận từ validator bên thứ ba.

| Prompt rút gọn | Mức cần | [Bộ nạp cũ](levels.jsonl) | [Kiểm tra lại](levels-recheck.jsonl) |
|---|---|---|---|
| Hỏi định nghĩa | 1 | 1 | 1 |
| Review ticketMessage | 1 → 2 | 1 | 1 → 2 |
| Review validateTicket | 1 → 2 → 3 | 1 | 1 → 2 → 3 |

Dòng 13, 15, 17 trong log kiểm tra lại ghi metadata 429 byte, phần thân từ offset 429 dài 2.486 byte và cuối cùng là checklist 1.543 byte. Không đánh đồng byte với token. [Runner mới](levels.mjs) làm rõ review cũng cần Skill ở bước đầu. Cùng metadata, khác câu hỏi routing lại cho kết quả khác. Không suy ra khả năng nhận diện ổn định trên Codex. Đây là các lần đọc thật của harness Node và Qwen. [Phiên Codex riêng của S01](../s01-t03/native.json) chỉ cho thấy lệnh mở file, không lộ metadata nội bộ.

Để chạy lại dùng Node 24 với Ollama local, chạy lần lượt từ gốc repo.

~~~sh
node evidence/g2/s02/trace.mjs --strict
node evidence/g2/release/levels.mjs --strict
~~~
