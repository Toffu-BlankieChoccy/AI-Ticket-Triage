import { readFileSync, writeFileSync } from 'node:fs';
import { validateTicket } from '../schema.js';
import { frozen } from './protocol.js';

export function score(row, expected) {
  const flags = {json:false, schema:false, api:row.post === 201,
    persisted:row.persisted === true, priority:false, team:false, joint:false};
  let ticket;
  try {
    ticket = JSON.parse(row.response.message.content);
    flags.json = true;
    validateTicket(ticket);
    flags.schema = true;
  } catch { return { flags, actual:null }; }
  const { priority, team } = ticket;
  if (row.response.done && row.response.done_reason !== 'length') {
    flags.priority = priority === expected.priority;
    flags.team = team === expected.team;
    flags.joint = flags.priority && flags.team;
  }
  return {flags, actual:{priority,team}};
}

const labels = {
  json:'JSON hợp lệ', schema:'Qua validator P01', api:'Tạo ticket (HTTP 201)',
  persisted:'Đọc lại khớp API và SQLite', priority:'Priority', team:'Team', joint:'Cả hai nhãn'
};
const pair = item => item ? item.priority + ' / ' + item.team : 'Lỗi';
const mean = values => values.every(Number.isFinite) ?
  Math.round(values.reduce((a,b) => a+b, 0) / values.length) : null;

export function report(dir) {
  const config = JSON.parse(readFileSync(dir + '/config.json'));
  const rows = readFileSync(dir + '/raw.jsonl','utf8').trim().split(/\r?\n/).map(line => JSON.parse(line));
  const cases = frozen('evaluation');
  const n = cases.length;
  if (rows.length !== 2*n) throw new Error('Incomplete run');
  const results = {};
  const ablation = Boolean(config.variants?.C);
  const names = ablation ? ['C','D'] : ['zero-shot','few-shot'];
  const headers = ablation ? 'C (bỏ T05) | D (thêm mẫu 12 triệu)' : 'Zero-shot | Few-shot';
  for (const variant of names) {
    const batch = rows.filter(r => r.variant === variant);
    const details = cases.map(({id,input,expected},i) => {
      const row = batch[i];
      if (row?.id !== id || row.input !== input) throw new Error('Dataset mismatch: ' + id);
      return {id, expected, ...score(row, expected), error:row.error};
    });
    const totals = Object.fromEntries(Object.keys(labels).map(k =>
      [k, details.filter(d => d.flags[k]).length]));
    results[variant] = {n, totals, meanMs:mean(batch.map(r => r.elapsedMs)),
      meanInputTokens:mean(batch.map(r => r.response?.prompt_eval_count)), details};
  }
  const [a,b] = names.map(name => results[name]);
  const rate = x => x + '/' + n + ' (' + (100*x/n).toFixed(1) + '%)';
  const lines = ['# P02 · Kết quả thực nghiệm', '',
    config.started + ' · ' + config.model + ' · temperature ' + config.temperature + ' · dataset v1', '',
    '| Chỉ số | ' + headers + ' |', '|---|---:|---:|',
    ...Object.entries(labels).map(([k,label]) =>
      '| ' + label + ' | ' + rate(a.totals[k]) + ' | ' + rate(b.totals[k]) + ' |'),
    '| Trung bình mỗi ticket (ms) | ' + a.meanMs + ' | ' + b.meanMs + ' |',
    '| Token đầu vào trung bình | ' + (a.meanInputTokens ?? 'N/A') + ' | ' + (b.meanInputTokens ?? 'N/A') + ' |',
    '', 'Chấm khớp chính xác trên output hoàn chỉnh qua validator. Không có output hợp lệ vẫn tính vào mẫu số. API và lưu trữ được đo riêng. Thời gian gồm cả tạo, đọc lại và kiểm tra DB.', '',
    '| ID | Đáp án PO | ' + headers + ' | Cả hai nhãn |', '|---|---|---|---|---|'];
  a.details.forEach(({id,expected,actual,flags},i) => {
    const other = b.details[i];
    const status = flags.joint ? (other.flags.joint ? 'Cùng đúng' : 'Giảm') :
      (other.flags.joint ? 'Cải thiện' : 'Cùng sai');
    lines.push('| ' + [id,pair(expected),pair(actual),pair(other.actual),status].join(' | ') + ' |');
  });
  lines.push('', 'Mỗi prompt chạy một lượt trên cùng 15 ticket. ' + names[0] + ' chạy trước nên thời gian có thể gồm tải model. Cả hai dùng schema của Ollama. Không chấm nội dung title và reproduction_steps bằng so khớp chuỗi.', '',
    '[Cấu hình và prompt](config.json) · [Phản hồi gốc](raw.jsonl) · [Chi tiết điểm](metrics.json)');
  writeFileSync(dir + '/metrics.json', JSON.stringify(results,null,2));
  writeFileSync(dir + '/report.md', lines.join('\n') + '\n');
  console.log(a.totals,b.totals);
}
