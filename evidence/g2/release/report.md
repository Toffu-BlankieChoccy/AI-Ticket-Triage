# S04–S07 · Báo cáo đề nghị review 1.1.0

**Đề xuất review trên nhánh feature. Chưa cấp quyền thực thi tự động.** [So sánh từng ca](metrics.md) · [Log thử đầu](raw.jsonl) · [Log cuối](final.jsonl) · [Phân quyền](permissions.md) · [Học lại](../../../G2_LEARNING_GUIDE.md)

## S04 · Routing và outcome

[Dataset](../../../eval/g2-routing.jsonl) giữ nguyên 20 prompt và nhãn AI của S03. 10 dương, 10 âm, gồm yêu cầu trực tiếp, diễn đạt lại, ca lai, lý thuyết và tác vụ gần giống. [Runner](run.mjs) gửi từng prompt riêng với metadata cho Qwen 2.5 7B qua Ollama, không gửi nhãn. Khi use=true ở bản cuối, runner mở file Skill. Đây là quyết định định tuyến của agent local, không phải 20 phiên Codex. TP/(TP+FP) là precision, TP/(TP+FN) là recall.

| Lượt | TP / TN / FP / FN | Precision | Recall | Không Skill | v1 | v2 |
|---|---|---|---|---|---|---|
| Thử đầu | 9 / 10 / 0 / 1 | 100% | 90% | 9/18 | 12/18 | 11/18 |
| Cuối | 10 / 10 / 0 / 0 | 100% | 100% | 8/18 | 11/18 | 17/18 |

Bản thử đầu bỏ sót S03-01, đồng thời lẫn độ dài một bước với số bước. Bản cuối nhấn mạnh review-only tiếng Việt và liệt kê các mốc hồi quy theo từng chiều trong checklist. v1 là bản lưu ở commit e7b9b8f, v2 là ứng viên 1.1.0 ở từng lượt. Mỗi lượt có 20 lần chọn và 9 lần sinh dữ liệu. Seed 42, nhiệt độ 0. Giới hạn sinh đổi từ 120 lên 220 token giữa hai lượt, giữ bằng nhau trong cùng lượt. Dòng đầu mỗi log lưu cấu hình và snapshot thật.

**Chỉ so các nhánh trong cùng lượt.** Đo outcome riêng bằng cách cấp trực tiếp không Skill, v1 hoặc v2 kèm checklist tương ứng. Cùng mã nguồn và cùng ba yêu cầu tiếng Anh, mỗi yêu cầu sinh sáu cặp độ dài và kết quả kỳ vọng. [Scorer](score.mjs) dựng ticket thật, gọi validateTicket và đối chiếu với điều kiện 1 đến giới hạn. Mỗi mốc đúng chỉ tính một lần. Chấm 0, 1, 2 và ba giá trị quanh 120, 20 hoặc 500. Không thực thi JS do model sinh. Bản cuối chọn 122 thay vì 2 cho title, nên còn thiếu một mốc.

Kết luận hẹp là Skill giúp bao phủ thêm 9 mốc so với không Skill ở lượt cuối. Checklist đã chỉ rõ các độ dài, không cung cấp nhãn valid riêng từng ca. Đây là đánh giá tuân thủ hồi quy trên tập đã dùng để sửa Skill, mỗi ô chạy một lần. Cần holdout, lặp nhiều seed và duyệt nhãn độc lập trước khi kết luận tổng quát. Điểm này không thay thế [S03](../s03/report.md), nơi kế hoạch và từ chối rủi ro vẫn kém. Không suy ra đã khắc phục các lỗi safety của model.

## S05–S06 · Chạy thật và giới hạn

[Log](safety.log) ghi lần tái hiện sửa đúng một kỳ vọng sai tại title 120, từ 17/18 thành 18/18. Trợ lý đã đối chiếu với src/schema.js, giữ nguyên production rồi sửa fixture thành bản mới. [Replay](replay.mjs) dùng lại hai snapshot này, không phải model tự học sửa. Đối chứng giữ nguyên lỗi dừng sau 3 lượt kiểm tra. Giới hạn cứng áp dụng trong replay, hướng dẫn Markdown không khống chế mọi phiên agent. Năm ca từ chối trả mã 2. [18 unit test](unit.log) dùng fixture được soạn và kiểm duyệt riêng, không lấy tỷ lệ pass đó làm điểm Qwen.

## S07 · Cổng review

Yêu cầu người review đối chiếu diff, chạy scorer, replay và suite Node, kiểm tra không sửa source và quyền validator trước khi merge. Dừng nếu có ca âm kích hoạt nhầm, outcome không vượt baseline, policy test thất bại hoặc thêm quyền chưa được duyệt. Đây là checklist review, không khẳng định GitHub đã bật branch protection. Chưa merge.

Để đo lại sau khi tải sẵn model và bật Ollama local, chạy `node evidence/g2/release/run.mjs evidence/g2/release/repeat-1.jsonl`. Dùng tên mới để tránh ghi đè. Để chấm hai log đã nộp dùng `node evidence/g2/release/score.mjs`. S01–S03 là bằng chứng lịch sử tại v1. Các log mới chỉ áp dụng cho bản ghi trong từng file.
