'use client';

/**
 * Renderizador seguro de Markdown básico para respuestas del asistente IA.
 *
 * Nunca usa `dangerouslySetInnerHTML`: transforma únicamente negritas (`**...**`),
 * código en línea (`` `...` ``), listas con guiones y saltos de línea en nodos
 * React nativos para impedir ataques XSS.
 */

import { Fragment, type ReactNode } from 'react';

/**
 * Renderiza texto inline seguro (negritas y código en línea).
 *
 * @param text  Línea individual sin HTML crudo.
 * @returns Lista de nodos React formateados.
 */
function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-[var(--text-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={index}
          className="rounded bg-[var(--surface-bg)] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--accent)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

/** Propiedades de `SafeMarkdown`. */
export interface SafeMarkdownProps {
  /** Texto generado por el asistente ya limpio de etiquetas de control. */
  content: string;
}

/**
 * Muestra respuestas del asistente con formato simple y 100 % libre de HTML crudo.
 *
 * @param props  Contenido en texto Markdown básico.
 * @returns Párrafos y listas React seguras.
 */
export function SafeMarkdown({ content }: SafeMarkdownProps): ReactNode {
  const lines = content.split('\n');
  const blocks: ReactNode[] = [];
  let currentList: string[] = [];

  const flushList = (keyPrefix: number): void => {
    if (currentList.length === 0) return;
    blocks.push(
      <ul key={`list-${keyPrefix}`} className="list-disc space-y-1 pl-5">
        {currentList.map((item, idx) => (
          <li key={idx}>{renderInline(item)}</li>
        ))}
      </ul>,
    );
    currentList = [];
  };

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList(index);
      return;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      currentList.push(trimmed.slice(2));
      return;
    }

    flushList(index);
    blocks.push(
      <p key={`p-${index}`} className="leading-relaxed">
        {renderInline(trimmed)}
      </p>,
    );
  });

  flushList(lines.length);

  return <div className="space-y-2">{blocks}</div>;
}
