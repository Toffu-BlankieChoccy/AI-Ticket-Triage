import { mkdirSync, writeFileSync } from 'node:fs';
import { openDatabase } from '../src/db.js';
import { createApp } from '../src/server.js';
import { checkOllama, ollamaModel } from '../src/llm.js';

const tickets = [
  'Mình vừa bấm thanh toán bằng thẻ Visa thì app bị treo màn hình trắng, tiền đã bị trừ rồi mà đơn vẫn hiện chưa thanh toán!',
  'Sau khi nhập đúng email và mật khẩu rồi bấm Đăng nhập, trang cứ quay mãi và không vào được tài khoản.',
  'Mình dùng app mấy hôm nay, nhìn chung ổn. Có cái nút ở trang hồ sơ bị lệch sang phải một chút trên điện thoại, vẫn bấm lưu được.',
  'Có lỗi, nhờ kiểm tra giúp mình với.',
  'Khi mở mục hóa đơn và chọn tháng trước, hệ thống báo lỗi nên tôi không xem được hóa đơn. Tôi chưa bị trừ tiền thêm.'
];

try {
  await checkOllama();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
mkdirSync('evidence', { recursive: true });
const db = openDatabase('data/demo.sqlite');
const server = createApp(db);
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const results = [];
try {
  for (const text of tickets) {
    const response = await fetch(`${base}/tickets`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text })
    });
    const created = await response.json();
    if (response.status !== 201) throw new Error(`POST /tickets ${response.status}: ${JSON.stringify(created)}`);
    const read = await fetch(`${base}/logs/${created.id}`);
    const persisted = await read.json();
    if (!read.ok || JSON.stringify(created) !== JSON.stringify(persisted) ||
        JSON.stringify(db.get(created.id)) !== JSON.stringify(persisted))
      throw new Error('API/DB verification failed');
    results.push({ input: text, create_status: response.status, read_status: read.status, record: persisted });
    console.log(JSON.stringify(results.at(-1)));
  }
  writeFileSync('evidence/results.json', JSON.stringify({
    run_at: new Date().toISOString(), provider: 'ollama-local', model: ollamaModel,
    database: 'data/demo.sqlite', results
  }, null, 2));
  console.log('Đã xác minh 5 bản ghi. Xem evidence/results.json và data/demo.sqlite.');
} finally {
  await new Promise(resolve => server.close(resolve));
  db.close();
}
