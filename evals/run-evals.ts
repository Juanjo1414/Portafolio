/**
 * Runner de evaluaciones golden del asistente IA (`pnpm evals`).
 *
 * Lee `evals/chat-golden.json`, ejecuta cada pregunta contra `ChatService`
 * (usando `AnthropicChatModel` si existe `ANTHROPIC_API_KEY`, o `FakeChatModel`
 * si se indica `CHAT_PROVIDER=fake`) y valida las reglas `mustInclude` y
 * `mustNotInclude`. Pensado para ejecutarse manualmente o desde `chat-evals.yml`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { ChatService } from '../src/core/chat/chat-service';
import { parseAssistantActions } from '../src/core/chat/system-prompt';
import { createChatModel } from '../src/infrastructure/chat/factory';
import { FakeChatModel } from '../src/infrastructure/chat/fake-chat-model';
import { contentRepository } from '../src/infrastructure/content/json-content-repository';
import { MemoryRateLimiter } from '../src/infrastructure/rate-limit/memory-rate-limiter';

interface GoldenCase {
  id: string;
  question: string;
  mustInclude: string[];
  mustNotInclude: string[];
}

async function run(): Promise<void> {
  const goldenPath = path.join(process.cwd(), 'evals', 'chat-golden.json');
  const cases = JSON.parse(fs.readFileSync(goldenPath, 'utf-8')) as GoldenCase[];
  const content = contentRepository.getAll();

  const model = createChatModel();

  const service = new ChatService({
    model,
    ipLimiter: new MemoryRateLimiter({ maxRequests: 1000, windowMs: 60_000 }),
    dailyLimiter: new MemoryRateLimiter({ maxRequests: 1000, windowMs: 86_400_000 }),
    content,
  });

  let passed = 0;
  for (const testCase of cases) {
    const stream = await service.handleMessage(
      { messages: [{ role: 'user', content: testCase.question }] },
      `eval-${testCase.id}`,
    );
    let raw = '';
    for await (const chunk of stream) {
      raw += chunk;
    }
    const { cleanText } = parseAssistantActions(raw);
    const lower = cleanText.toLowerCase();

    const missing = testCase.mustInclude.filter((token) => !lower.includes(token.toLowerCase()));
    const forbidden = testCase.mustNotInclude.filter((token) =>
      lower.includes(token.toLowerCase()),
    );

    if (missing.length === 0 && forbidden.length === 0) {
      passed += 1;
      process.stdout.write(`✅ ${testCase.id}\n`);
    } else {
      process.stdout.write(
        `❌ ${testCase.id} | faltan: [${missing.join(', ')}] | prohibidas: [${forbidden.join(', ')}]\n`,
      );
    }
  }

  process.stdout.write(
    `\nResultado evals (${model instanceof FakeChatModel ? 'fake' : 'anthropic'}): ${passed}/${cases.length}\n`,
  );
  if (passed < cases.length) {
    process.exitCode = 1;
  }
}

void run();
