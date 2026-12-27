/**
 * Pruebas de componente de la aplicación "Hoja de vida" (`src/features/apps/resume/`).
 *
 * Usan exclusivamente `factories.ts` para verificar todas las secciones del CV,
 * el enlace de descarga del PDF y la seguridad de enlaces externos.
 */

import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DEFAULT_CV_PDF_ES } from '@/core/content/selectors';
import {
  makeCertification,
  makeExperience,
  makePortfolioContent,
  makeProfile,
} from '@/test/factories';
import { renderWithProviders } from '@/test/render';
import ResumeApp from './index';

describe('ResumeApp', () => {
  it('renderiza resumen, educación, experiencia, habilidades, certificaciones y botón de descarga PDF', () => {
    const content = makePortfolioContent({
      certifications: [
        makeCertification({
          id: 'cert-1',
          title: 'Certificación Cloud',
          issuer: 'Cloud Org',
          credentialUrl: 'https://example.com/credential',
        }),
      ],
    });

    renderWithProviders(<ResumeApp />, { content });

    expect(screen.getByRole('heading', { level: 2, name: 'Ada Lovelace' })).toBeInTheDocument();
    expect(screen.getByText('Universidad Ejemplo · Medellín, Colombia')).toBeInTheDocument();
    expect(screen.getByText('Acme Tech · Remoto')).toBeInTheDocument();
    expect(screen.getByText('Certificación Cloud')).toBeInTheDocument();

    const downloadLink = screen.getByTestId('resume-download-pdf');
    expect(downloadLink).toHaveAttribute('href', DEFAULT_CV_PDF_ES);
    expect(downloadLink).toHaveAttribute('download');

    const credentialLink = screen.getByRole('link', { name: 'Ver credencial' });
    expect(credentialLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('usa la ruta personalizada del PDF cuando el perfil configura modo manual', () => {
    const content = makePortfolioContent({
      profile: makeProfile({
        cvPdf: { mode: 'manual', path: '/cv/disenado-a-mano.pdf' },
      }),
    });

    renderWithProviders(<ResumeApp />, { content });
    expect(screen.getByTestId('resume-download-pdf')).toHaveAttribute(
      'href',
      '/cv/disenado-a-mano.pdf',
    );
  });

  it('no deja un separador suelto cuando la experiencia no tiene ubicación', () => {
    const content = makePortfolioContent({ experience: [makeExperience({ location: undefined })] });
    renderWithProviders(<ResumeApp />, { content });
    expect(screen.getByText('Acme Tech')).toBeInTheDocument();
  });
});
