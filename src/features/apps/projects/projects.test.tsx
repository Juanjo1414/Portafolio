/**
 * Pruebas de componente de la aplicación "Proyectos" (`src/features/apps/projects/`).
 *
 * Usan exclusivamente datos sintéticos de `factories.ts` para verificar galería,
 * filtros por tecnología, buscador, estado vacío con salida, vista de detalle y
 * apertura directa por `props.projectSlug`.
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { makePortfolioContent, makeProject } from '@/test/factories';
import { renderWithProviders } from '@/test/render';
import ProjectsApp from './index';

const CONTENT = makePortfolioContent({
  projects: [
    makeProject({
      slug: 'visor-datos',
      title: 'Visor de Datos',
      featured: true,
      order: 1,
      stack: ['TypeScript', 'Next.js', 'Docker', 'PostgreSQL', 'Redis'],
      links: {
        repo: 'https://github.com/example/visor',
        demo: 'https://example.com/visor',
      },
    }),
    makeProject({
      slug: 'motor-grafos',
      title: 'Motor de Grafos',
      featured: false,
      order: 2,
      stack: ['Python', 'NetworkX'],
      links: {},
    }),
  ],
});

describe('ProjectsApp', () => {
  it('muestra destacados y otros proyectos, filtra por tecnología y maneja el estado vacío', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProjectsApp windowId="proj-1" />, { content: CONTENT });

    expect(screen.getByText('Proyectos destacados')).toBeInTheDocument();
    expect(screen.getByText('Más proyectos')).toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox'), 'Python');
    expect(screen.getByTestId('project-card-motor-grafos')).toBeInTheDocument();
    expect(screen.queryByTestId('project-card-visor-datos')).not.toBeInTheDocument();

    const searchInput = screen.getByRole('searchbox', { name: 'Buscar proyectos' });
    await user.type(searchInput, 'inexistente-xyz');
    expect(screen.getByText('No encontramos proyectos con ese filtro')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ver todos los proyectos' }));
    expect(screen.getByTestId('project-card-visor-datos')).toBeInTheDocument();
    expect(screen.getByTestId('project-card-motor-grafos')).toBeInTheDocument();
  });

  it('abre el detalle con enlaces seguros y permite volver a la lista', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProjectsApp windowId="proj-2" />, { content: CONTENT });

    await user.click(screen.getByTestId('project-card-visor-datos'));

    expect(screen.getByRole('heading', { level: 2, name: 'Visor de Datos' })).toBeInTheDocument();
    const repoLink = screen.getByRole('link', { name: 'Ver código' });
    expect(repoLink).toHaveAttribute('rel', 'noopener noreferrer');

    await user.click(screen.getByRole('button', { name: 'Volver a proyectos' }));
    expect(screen.getByTestId('project-card-motor-grafos')).toBeInTheDocument();
  });

  it('abre directamente el detalle cuando recibe props.projectSlug', () => {
    renderWithProviders(<ProjectsApp windowId="proj-3" props={{ projectSlug: 'motor-grafos' }} />, {
      content: CONTENT,
    });

    expect(screen.getByRole('heading', { level: 2, name: 'Motor de Grafos' })).toBeInTheDocument();
  });
});
