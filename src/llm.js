import { systemPrompt, ticketMessage } from './prompt.js';
import { ticketSchema, validateTicket } from './schema.js';

export const ollamaUrl = 'http://127.0.0.1:11434';
export const ollamaModel = process.env.OLLAMA_MODEL || 'qwen2.5:7b';

export async function checkOllama() {
  let response;
  try {
    response = await fetch(`${ollamaUrl}/api/tags`, { redirect: 'error', signal: AbortSignal.timeout(5000) });
  } catch {
    throw new Error('Không kết nối được Ollama. Hãy mở Ollama hoặc chạy ollama serve.');
  }
  if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
  const body = await response.json();
  const model = body.models?.find(m => m.name === ollamaModel);
  if (!model)
    throw new Error(`Chưa có model ${ollamaModel}. Chạy ollama pull ${ollamaModel}.`);
  return model.digest;
}

export async function classifyTicket(raw, prompt = systemPrompt, observe, observeRequest) {
  const payload = {
    model: ollamaModel,
    stream: false,
    format: ticketSchema,
    options: { temperature: 0 },
    messages: [
      { role: 'system', content: prompt + '\nJSON Schema: ' + JSON.stringify(ticketSchema) },
      { role: 'user', content: ticketMessage(raw) }
    ]
  };
  const bodyText = JSON.stringify(payload);
  observeRequest?.(JSON.parse(bodyText));
  let response;
  try {
    response = await fetch(`${ollamaUrl}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: AbortSignal.timeout(300000),
      redirect: 'error',
      body: bodyText
    });
  } catch {
    throw new Error('Không kết nối được Ollama hoặc đã hết thời gian chờ.');
  }
  if (!response.ok) throw new Error(`Ollama HTTP ${response.status}. Kiểm tra model ${ollamaModel}.`);
  const body = await response.json();
  observe?.(body);
  if (body.message?.tool_calls?.length) throw new Error('Tool calls are not allowed');
  if (!body.done || body.done_reason === 'length' || !body.message?.content)
    throw new Error('Ollama không trả về ticket hoàn chỉnh');
  return validateTicket(JSON.parse(body.message.content));
}
