'use client';

/**
 * Aplicación "Terminal" (`src/features/apps/terminal/`).
 *
 * Consola opcional pensada para visitantes técnicos y entrevistadores. Ejecuta
 * comandos puros registrados en `src/core/terminal/commands.ts`, soporta
 * historial (`↑` / `↓`), autocompletado (`Tab`) y dispara efectos seguros como
 * abrir apps o cambiar el tema visual.
 */

import { type FormEvent, type KeyboardEvent, type ReactNode, useRef, useState } from 'react';
import { getAppById, toWindowAppSpec } from '@/config/apps';
import { autocompleteTerminalInput, runTerminalCommand } from '@/core/terminal/commands';
import { useT } from '@/shared/i18n/useT';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useSettingsStore } from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';
import { useUnlockAchievement } from '@/stores/useUnlockAchievement';

interface LogEntry {
  id: number;
  command?: string;
  lines: string[];
}

const QUICK_COMMANDS = ['help', 'whoami', 'ls projects', 'skills', 'contact'] as const;

/**
 * Componente principal de la app Terminal.
 *
 * @returns Consola interactiva con historial, autocompletado y comandos rápidos.
 */
export default function TerminalApp(): ReactNode {
  const { locale, t } = useT();
  const unlockAchievement = useUnlockAchievement();
  const content = usePortfolioContent();
  const openApp = useWindowStore((s) => s.openApp);
  const setTheme = useSettingsStore((s) => s.setTheme);

  const [entries, setEntries] = useState<LogEntry[]>([{ id: 0, lines: [t('terminal.subtitle')] }]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [input, setInput] = useState('');
  const seqRef = useRef(1);

  const execute = (raw: string): void => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const result = runTerminalCommand(trimmed, {
      content,
      locale,
      history: commandHistory,
    });

    setCommandHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);
    setInput('');
    unlockAchievement('terminal-used');

    if (result.effect?.type === 'clear') {
      setEntries([]);
      return;
    }

    if (result.effect?.type === 'open_app') {
      const app = getAppById(result.effect.appId);
      if (app) {
        openApp(toWindowAppSpec(app, locale), { props: result.effect.props });
      }
    } else if (result.effect?.type === 'set_theme') {
      setTheme(result.effect.theme);
    }

    setEntries((prev) => [
      ...prev,
      { id: seqRef.current++, command: trimmed, lines: result.lines },
    ]);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    execute(input);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Tab') {
      event.preventDefault();
      setInput(autocompleteTerminalInput(input, content));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx =
        historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(commandHistory[nextIdx] ?? '');
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= commandHistory.length) {
        setHistoryIndex(-1);
        setInput('');
        return;
      }
      setHistoryIndex(nextIdx);
      setInput(commandHistory[nextIdx] ?? '');
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#050811] font-mono text-xs text-slate-200 sm:text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/90 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <h2 className="mr-2 text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
            {t('apps.terminal.title')}
          </h2>
          <span className="mr-1 text-[11px] text-slate-400">{t('terminal.quickHeading')}:</span>
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => execute(cmd)}
              className="min-h-8 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-sky-300 transition-colors hover:border-sky-400"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      <div
        role="log"
        aria-live="polite"
        data-testid="terminal-output"
        className="min-h-0 flex-1 space-y-3 overflow-x-hidden overflow-y-auto p-4"
      >
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            {entry.command && (
              <p className="text-emerald-400">
                <span className="select-none">guest@juanjoos:~$ </span>
                <span>{entry.command}</span>
              </p>
            )}
            {entry.lines.map((line, index) => (
              <p key={index} className="break-words whitespace-pre-wrap text-slate-200">
                {line}
              </p>
            ))}
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-slate-800 bg-slate-950 p-3"
      >
        <span aria-hidden="true" className="hidden text-emerald-400 sm:inline">
          guest@juanjoos:~$
        </span>
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          aria-label={t('terminal.inputLabel')}
          placeholder={t('terminal.placeholder')}
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />
        <button
          type="submit"
          className="min-h-11 shrink-0 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
        >
          {t('terminal.run')}
        </button>
      </form>
    </div>
  );
}
