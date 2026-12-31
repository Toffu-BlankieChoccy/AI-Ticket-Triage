# G2-S02 · Ba mức nạp
Theo [AIM DoD G2 mục 2](https://aim-training-tan.vercel.app/dod?m=m2). Tab S1+S2 chỉ có chi tiết S01. Các ca do AI thiết kế. SKILL.md 38 dòng tính cả metadata, dưới 500 theo [Agent Skills](https://agentskills.io/specification). Không đo token.

Chạy từ gốc repo với Ollama qwen2.5:7b cục bộ bằng `node evidence/g2/s02/trace.mjs` (A), thêm `--strict` cho B. Mỗi ca một lần mỗi cấu hình, temperature 0, seed 42.

| Ca | Kỳ vọng | [A](run.jsonl) | [B](strict.jsonl) |
|---|---|---|---|
| Định nghĩa | 1 | 1 | 1 |
| ticketMessage | 1 → 2 | 1 → 2 → 3 | 1 → 2 |
| validateTicket | 1 → 2 → 3 | 1 → 2 → 3 | 1 → 2 → 3 |

[Script](trace.mjs) cố định Skill đích. Đọc header 281 byte rồi hỏi Qwen apply/skip. Nếu apply, đọc tiếp thân 1692 byte rồi hỏi load/skip. Nếu load, đọc checklist 1211 byte tại máy, không gửi checklist cho model hay chạy review. B yêu cầu đối chiếu hàm và file trước khi nạp tài liệu. Không đổi Skill. Dùng lại mẫu cũ nên chưa chứng minh khái quát hóa.

[Codex S01](../s01-t03/native.json) phiên guided đọc thân và checklist riêng, english đọc cùng lệnh. Trace đó không cho thấy cách Codex đọc metadata nội bộ. S02 đo script riêng.
