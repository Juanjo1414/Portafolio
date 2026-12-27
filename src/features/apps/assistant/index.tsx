'use client';

/**
 * Aplicación "Asistente IA" (`src/features/apps/assistant/`).
 *
 * Conversa con `/api/chat` en streaming, ofrece preguntas sugeridas en chips,
 * valida longitud en cliente antes de enviar, anuncia respuestas con
 * `aria-live="polite"`, muestra un aviso claro de IA, incluye salida con
 * reintento y enlaces a Hoja de vida/Contacto ante errores, y ofrece como
 * botones las acciones `[[OPEN_APP:...]]` validadas contra `APPS_REGISTRY`.
 */

import { FileText, Mail, RefreshCw, Send, Sparkles } from 'lucide-react';
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { getAppById, toWindowAppSpec } from '@/config/apps';
import { parseAssistantActions } from '@/core/chat/system-prompt';
import type { AssistantAction, ChatMessage } from '@/core/chat/types';
import { toRequestHistory } from '@/core/chat/history';
import { MAX_CHAT_MESSAGE_LENGTH } from '@/core/chat/validation';
import type { AppId } from '@/core/window-manager/types';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';
import { useWindowStore } from '@/stores/window-store';
import { useUnlockAchievement } from '@/stores/useUnlockAchievement';
import { AssistantActions } from './AssistantActions';
import { SafeMarkdown } from './SafeMarkdown';

const SUGGESTION_KEYS = [
  'assistant.suggestion.projects',
  'assistant.suggestion.stack',
  'assistant.suggestion.contact',
  'assistant.suggestion.site',
] as const;

interface UiMessage extends ChatMessage {
  id: string;
  /** Destinos que la respuesta sugiere abrir. */
  actions?: AssistantAction[];
}

/** Callback opcional para registrar logros al interactuar con el asistente. */
export interface AssistantAppProps {
  /** Identificador de ventana (estándar del registro). */
  windowId?: string;
}

/**
 * Componente principal de la app Asistente IA.
 *
 * @returns Interfaz conversacional accesible con streaming y chips sugeridos.
 */
export default function AssistantApp(): ReactNode {
  const { locale, t } = useT();
  const unlockAchievement = useUnlockAchievement();
  const openApp = useWindowStore((s) => s.openApp);

  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const seqRef = useRef(1);
  const requestRef = useRef<AbortController | null>(null);

  // Al cerrar la ventana se cancela la respuesta en curso: nadie la va a leer.
  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    if (typeof endRef.current?.scrollIntoView === 'function') {
      endRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isLoading]);

  const handleOpenApp = (appId: AppId, props?: Record<string, unknown>): void => {
    const app = getAppById(appId);
    if (!app) return;
    openApp(toWindowAppSpec(app, locale), props ? { props } : undefined);
  };

  const sendPrompt = async (rawText: string, appendUserMessage = true): Promise<void> => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    if (trimmed.length > MAX_CHAT_MESSAGE_LENGTH) {
      setErrorMsg(t('assistant.errorTooLong'));
      setLastFailedPrompt(null);
      return;
    }

    setErrorMsg(null);
    setLastFailedPrompt(null);

    const nextHistory: UiMessage[] = appendUserMessage
      ? [...messages, { id: `u-${seqRef.current++}`, role: 'user', content: trimmed }]
      : [...messages];

    const assistantId = `a-${seqRef.current++}`;
    setMessages([...nextHistory, { id: assistantId, role: 'assistant', content: '' }]);
    setInput('');
    setIsLoading(true);
    const request = new AbortController();
    requestRef.current = request;

    /** Quita la respuesta vacía y deja la pregunta lista para reintentar. */
    const discardAnswer = (): void => {
      setMessages((prev) => prev.filter((msg) => msg.id !== assistantId));
      setLastFailedPrompt(trimmed);
    };

    try {
      const payloadMessages = toRequestHistory(nextHistory);

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: payloadMessages }),
        signal: request.signal,
      });

      if (!response.ok) {
        setErrorMsg(
          t(response.status === 429 ? 'assistant.errorRateLimited' : 'assistant.errorGeneric'),
        );
        discardAnswer();
        return;
      }

      if (!response.body) {
        throw new Error('La respuesta llegó sin contenido.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        const { cleanText, actions } = parseAssistantActions(accumulated);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: cleanText, actions } : msg,
          ),
        );
      }

      unlockAchievement('ai-chatted');
    } catch {
      if (request.signal.aborted) return;
      setErrorMsg(t('assistant.errorGeneric'));
      discardAnswer();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    void sendPrompt(input, true);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
        <p className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('assistant.disclaimer')}</span>
        </p>
      </div>

      <div
        role="log"
        aria-live="polite"
        aria-label={t('apps.assistant.title')}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto p-4 sm:p-5"
      >
        {messages.length === 0 && (
          <div className="my-auto space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {t('assistant.greetingTitle')}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">{t('assistant.greetingBody')}</p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SUGGESTION_KEYS.map((key) => {
                const question = t(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => void sendPrompt(question, true)}
                    className="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-left text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
                  >
                    {question}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <article
            key={msg.id}
            data-testid={`assistant-message-${msg.role}`}
            className={cn(
              'max-w-[90%] rounded-2xl px-4 py-3 text-sm [overflow-wrap:anywhere]',
              msg.role === 'user'
                ? 'ml-auto bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'mr-auto border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)]',
            )}
          >
            {msg.role === 'assistant' ? (
              msg.content || msg.actions?.length ? (
                <>
                  {msg.content && <SafeMarkdown content={msg.content} />}
                  <AssistantActions actions={msg.actions ?? []} onOpen={handleOpenApp} />
                </>
              ) : (
                <span className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent)]" />
                  {t('assistant.thinking')}
                </span>
              )
            ) : (
              <p className="whitespace-pre-wrap">{msg.content}</p>
            )}
          </article>
        ))}

        {errorMsg && (
          <div
            role="alert"
            data-testid="assistant-error"
            className="space-y-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs text-[var(--text-primary)]"
          >
            <p className="font-medium">{errorMsg}</p>
            <div className="flex flex-wrap gap-2">
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => void sendPrompt(lastFailedPrompt, false)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 font-semibold text-[var(--accent-contrast)]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('assistant.retry')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleOpenApp('resume')}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1.5 font-medium"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('desktop.openResumeCta')}</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenApp('contact')}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1.5 font-medium"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('about.ctaContact')}</span>
              </button>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-titlebar)] p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          aria-label={t('assistant.inputLabel')}
          placeholder={t('assistant.inputPlaceholder')}
          disabled={isLoading}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3.5 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-60 sm:text-sm"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          aria-label={t('assistant.send')}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t('assistant.send')}</span>
        </button>
      </form>
    </div>
  );
}
