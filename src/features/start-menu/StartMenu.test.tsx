/**
 * Pruebas de componente de `StartMenu.tsx`.
 *
 * Usan `factories.ts` para verificar búsqueda por proyecto con `props.projectSlug`,
 * estado vacío sin coincidencias, apertura de app desde la cuadrícula, enlaces
 * externos seguros y cierre con tecla `Escape`.
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSessionStore } from '@/stores/session-store';
import { useWindowStore } from '@/stores/window-store';
import { makePortfolioContent, makeProject } from '@/test/factories';
import { renderWithProviders } from '@/test/render';
import { StartMenu } from './StartMenu';

const CONTENT = makePortfolioContent({
  projects: [
    makeProject({
      slug: 'aurora-demo',
      title: 'Aurora Demo',
      summary: { es: 'Sistema de monitoreo en nube' },
    }),
  ],
});

describe('StartMenu', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
    useSessionStore.getState().resetSessionState();
    useSessionStore.getState().setStartMenuOpen(true);
  });

  it('busca un proyecto y lo abre directamente en su detalle con projectSlug', async () => {
    const user = userEvent.setup();
    renderWithProviders(<StartMenu />, { content: CONTENT });

    const input = screen.getByRole('searchbox', { name: 'Buscar en JuanjoOS' });
    await user.type(input, 'aurora');

    const resultBtn = screen.getByRole('button', { name: /Aurora Demo/i });
    await user.click(resultBtn);

    const win = useWindowStore.getState().windows[0];
    expect(win?.appId).toBe('projects');
    expect(win?.props).toEqual({ projectSlug: 'aurora-demo' });
    expect(useSessionStore.getState().startMenuOpen).toBe(false);
  });

  it('muestra mensaje amable cuando no hay resultados y permite limpiar búsqueda', async () => {
    const user = userEvent.setup();
    renderWithProviders(<StartMenu />, { content: CONTENT });

    const input = screen.getByRole('searchbox', { name: 'Buscar en JuanjoOS' });
    await user.type(input, 'zzzz-inexistente');

    expect(screen.getByText('No encontramos coincidencias para esa búsqueda.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }));
    expect(screen.getByText('Aplicaciones')).toBeInTheDocument();
  });

  it('permite abrir apps, entrar en modo reclutador, verificar enlaces seguros y cerrar con Escape', async () => {
    const user = userEvent.setup();
    renderWithProviders(<StartMenu />, { content: CONTENT });

    const githubLink = screen.getByRole('link', { name: 'GitHub' });
    expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer');

    await user.click(screen.getByRole('button', { name: /Modo reclutador/i }));
    const resumeWin = useWindowStore.getState().windows[0];
    expect(resumeWin?.appId).toBe('resume');
    expect(resumeWin?.status).toBe('maximized');
    expect(useSessionStore.getState().startMenuOpen).toBe(false);

    useSessionStore.getState().setStartMenuOpen(true);
    await user.keyboard('{Escape}');
    expect(useSessionStore.getState().startMenuOpen).toBe(false);
  });
});
