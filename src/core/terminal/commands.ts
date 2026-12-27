/**
 * Registro extensible de comandos puros para la Terminal de JuanjoOS.
 *
 * Cumple OCP: para añadir un comando nuevo basta con agregar una entrada en
 * `TERMINAL_COMMANDS` sin modificar el componente visual `TerminalApp`.
 */

import {
  getProjectBySlug,
  getSkillsByGroup,
  getSortedProjects,
  resolveLocalized,
} from '../content/selectors';
import type { AppId } from '../window-manager/types';
import type { TerminalCommand, TerminalContext, TerminalResult } from './types';

const OPENABLE_APPS = new Set<AppId>([
  'about',
  'projects',
  'resume',
  'contact',
  'assistant',
  'help',
  'settings',
  'terminal',
  'achievements',
]);

/**
 * Catálogo oficial de comandos disponibles en la Terminal interactiva.
 */
export const TERMINAL_COMMANDS: readonly TerminalCommand[] = [
  {
    name: 'help',
    description: 'Lista todos los comandos disponibles.',
    execute: () => ({
      lines: [
        'Comandos disponibles en JuanjoOS:',
        ...TERMINAL_COMMANDS.map((cmd) => `  ${cmd.name.padEnd(14)} ${cmd.description}`),
      ],
    }),
  },
  {
    name: 'whoami',
    description: 'Muestra el perfil resumido de Juan José.',
    execute: (_args, { content, locale }) =>
      [
        content.profile.fullName,
        resolveLocalized(content.profile.headline, locale),
        `${content.profile.location} · ${content.profile.email}`,
      ].reduce<TerminalResult>((acc, line) => ({ lines: [...acc.lines, line] }), { lines: [] }),
  },
  {
    name: 'ls',
    description: 'Lista proyectos (usa: ls projects).',
    execute: (args, { content }) => {
      const target = (args[0] ?? 'projects').toLowerCase();
      if (target !== 'projects') {
        return { lines: [`Carpeta desconocida: ${target}. Prueba con: ls projects`] };
      }
      const projects = getSortedProjects(content.projects);
      return {
        lines: [
          `Proyectos (${projects.length}):`,
          ...projects.map((p) => `  - ${p.slug.padEnd(28)} ${p.title}`),
          'Tip: escribe `cat <slug>` para ver detalles o `open projects` para abrir la galería.',
        ],
      };
    },
  },
  {
    name: 'cat',
    description: 'Muestra la ficha de un proyecto (usa: cat <slug>).',
    execute: (args, { content, locale }) => {
      const slug = args[0]?.toLowerCase();
      if (!slug) {
        return { lines: ['Indica un slug. Ejemplo: cat ascua'] };
      }
      const project = getProjectBySlug(content.projects, slug);
      if (!project) {
        return {
          lines: [`No existe el proyecto "${slug}". Usa \`ls projects\` para ver los slugs.`],
        };
      }
      return {
        lines: [
          `${project.title} (${project.status})`,
          resolveLocalized(project.summary, locale),
          `Stack: ${project.stack.join(', ')}`,
          ...(project.links.repo ? [`Repo: ${project.links.repo}`] : []),
          ...(project.links.demo ? [`Demo: ${project.links.demo}`] : []),
        ],
      };
    },
  },
  {
    name: 'open',
    description: 'Abre una app (ej. open resume, open projects).',
    execute: (args) => {
      const rawApp = args[0]?.toLowerCase() as AppId | undefined;
      if (!rawApp || !OPENABLE_APPS.has(rawApp)) {
        return {
          lines: [`App inválida. Opciones: ${Array.from(OPENABLE_APPS).join(', ')}`],
        };
      }
      return {
        lines: [`Abriendo ${rawApp}…`],
        effect: { type: 'open_app', appId: rawApp },
      };
    },
  },
  {
    name: 'skills',
    description: 'Lista habilidades técnicas agrupadas por área.',
    execute: (_args, { content, locale }) => ({
      lines: getSkillsByGroup(content.skills).map(
        (group) =>
          `${resolveLocalized(group.name, locale)}: ${group.items.map((item) => resolveLocalized(item.name, locale)).join(', ')}`,
      ),
    }),
  },
  {
    name: 'contact',
    description: 'Muestra correo, GitHub y LinkedIn.',
    execute: (_args, { content }) => ({
      lines: [
        `Email:    ${content.profile.email}`,
        `GitHub:   ${content.profile.links.github}`,
        `LinkedIn: ${content.profile.links.linkedin}`,
      ],
    }),
  },
  {
    name: 'theme',
    description: 'Cambia el tema (uso: theme claro | theme oscuro).',
    execute: (args) => {
      const value = args[0]?.toLowerCase();
      if (value === 'claro' || value === 'light') {
        return { lines: ['Tema cambiado a claro.'], effect: { type: 'set_theme', theme: 'light' } };
      }
      if (value === 'oscuro' || value === 'dark') {
        return { lines: ['Tema cambiado a oscuro.'], effect: { type: 'set_theme', theme: 'dark' } };
      }
      return { lines: ['Uso válido: theme claro | theme oscuro'] };
    },
  },
  {
    name: 'history',
    description: 'Muestra los comandos ejecutados en esta sesión.',
    execute: (_args, { history }) => ({
      lines:
        history.length === 0
          ? ['Aún no hay comandos en el historial.']
          : history.map((cmd, idx) => `  ${idx + 1}  ${cmd}`),
    }),
  },
  {
    name: 'clear',
    description: 'Limpia la salida visible de la terminal.',
    execute: () => ({ lines: [], effect: { type: 'clear' } }),
  },
];

/**
 * Parsea y ejecuta una línea introducida en la Terminal.
 *
 * @param rawInput  Texto escrito por la persona usuaria.
 * @param ctx       Contexto con contenido, idioma e historial.
 * @returns Líneas de salida y efecto opcional sobre la interfaz.
 */
export function runTerminalCommand(rawInput: string, ctx: TerminalContext): TerminalResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { lines: [] };
  }

  const [rawName = '', ...args] = trimmed.split(/\s+/);
  const name = rawName.toLowerCase();
  const command = TERMINAL_COMMANDS.find((cmd) => cmd.name === name);

  if (!command) {
    return {
      lines: [`Comando no reconocido: "${name}". Escribe \`help\` para ver la lista disponible.`],
    };
  }

  return command.execute(args, ctx);
}

/**
 * Autocompleta nombres de comando o slugs de proyecto al pulsar `Tab`.
 *
 * @param rawInput  Texto parcial en el campo de entrada.
 * @param content   Contenido actual para autocompletar slugs de proyectos.
 * @returns Entrada sugerida o la misma cadena si no hay coincidencia única.
 */
export function autocompleteTerminalInput(
  rawInput: string,
  content: TerminalContext['content'],
): string {
  const trimmed = rawInput.trimStart();
  if (!trimmed) {
    return rawInput;
  }

  if (trimmed.startsWith('cat ')) {
    const partialSlug = trimmed.slice(4).toLowerCase();
    const match = content.projects.find((p) => p.slug.startsWith(partialSlug));
    return match ? `cat ${match.slug}` : rawInput;
  }

  if (!trimmed.includes(' ')) {
    const partial = trimmed.toLowerCase();
    const match = TERMINAL_COMMANDS.find((cmd) => cmd.name.startsWith(partial));
    return match ? match.name : rawInput;
  }

  return rawInput;
}
