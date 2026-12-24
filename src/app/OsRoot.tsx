'use client';

/**
 * Composition root en el cliente de JuanjoOS (`OsRoot`).
 *
 * Conecta las implementaciones concretas de infraestructura (`BrowserStorage`)
 * con los stores de Zustand, sincroniza los atributos `data-theme`, `data-accent`,
 * `data-wallpaper` y `lang` en el documento HTML, y orquesta las fases del
 * sistema operativo (`BootScreen`, `LoginScreen`, `Desktop`, `WindowLayer`,
 * `StartMenu`, `GuidedTour`, `Taskbar` y `NotificationCenter`).
 */

import { type ReactNode, useCallback, useEffect } from 'react';
import { getAppById, toWindowAppSpec } from '@/config/apps';
import type { PortfolioContent } from '@/core/content/types';
import { BootScreen } from '@/features/boot';
import { Desktop } from '@/features/desktop';
import { LoginScreen } from '@/features/login';
import { MobileShell } from '@/features/mobile-shell';
import { NotificationCenter } from '@/features/notifications';
import { GuidedTour } from '@/features/onboarding';
import { RecruiterView } from '@/features/recruiter';
import { StartMenu } from '@/features/start-menu';
import { Taskbar } from '@/features/taskbar';
import { WindowLayer } from '@/features/window';
import { BrowserStorage } from '@/infrastructure/storage/browser-storage';
import { useShellMode } from '@/shared/hooks/useShellMode';
import { LocaleProvider, translate } from '@/shared/i18n/useT';
import { PortfolioContentProvider } from '@/shared/ui/ContentProvider';
import { useAchievementsStore } from '@/stores/achievements-store';
import { useNotificationsStore } from '@/stores/notifications-store';
import { useSessionStore } from '@/stores/session-store';
import { useSettingsStore } from '@/stores/settings-store';
import { notifyUnlocked, useUnlockAchievement } from '@/stores/useUnlockAchievement';
import { useWindowStore } from '@/stores/window-store';
import { useAppearance } from './useAppearance';

/** Clave en `sessionStorage` para mostrar el arranque y login solo una vez por sesión. */
const BOOT_DONE_SESSION_KEY = 'juanjo-os:boot-done';

/** Propiedades de entrada del shell cliente principal. */
export interface OsRootProps {
  /** Contenido del portafolio cargado y validado en el servidor. */
  content: PortfolioContent;
}

function readBootCompletedInSession(): boolean {
  try {
    return window.sessionStorage.getItem(BOOT_DONE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markBootCompletedInSession(): void {
  try {
    window.sessionStorage.setItem(BOOT_DONE_SESSION_KEY, '1');
  } catch {
    // Degradación silenciosa cuando sessionStorage está restringido.
  }
}

/**
 * Raíz interactiva del sistema operativo JuanjoOS.
 *
 * @param props  Contenido validado inyectado desde el Server Component `page.tsx`.
 * @returns Experiencia completa de arranque, login o escritorio según la fase de sesión.
 */
export function OsRoot({ content }: OsRootProps): ReactNode {
  const locale = useSettingsStore((s) => s.locale);
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const shellMode = useShellMode();

  const phase = useSessionStore((s) => s.phase);
  const recruiterMode = useSessionStore((s) => s.recruiterMode);
  const setRecruiterMode = useSessionStore((s) => s.setRecruiterMode);
  const hydrateSession = useSessionStore((s) => s.hydrateSession);
  const finishBoot = useSessionStore((s) => s.finishBoot);
  const enterDesktop = useSessionStore((s) => s.enterDesktop);
  const markWelcomeSeen = useSessionStore((s) => s.markWelcomeSeen);
  const openApp = useWindowStore((s) => s.openApp);
  // Texto y no lista: así no se vuelve a dibujar todo al mover o enfocar una ventana.
  const openAppIds = useWindowStore((s) => s.windows.map((win) => win.appId).join(','));
  const setPreferMaximized = useWindowStore((s) => s.setPreferMaximized);
  const hydrateAchievements = useAchievementsStore((s) => s.hydrate);
  const unlockAchievement = useUnlockAchievement();
  const recordAppOpened = useAchievementsStore((s) => s.recordAppOpened);

  useEffect(() => {
    const storage = new BrowserStorage();
    hydrateSettings(storage);
    hydrateAchievements(storage);

    const params = new URLSearchParams(window.location.search);
    const skipIntro = params.get('skip') === '1';
    const bootCompletedInSession = readBootCompletedInSession();

    hydrateSession(storage, { skipIntro, bootCompletedInSession });
  }, [hydrateAchievements, hydrateSession, hydrateSettings]);

  // Registra las apps abiertas para desbloquear "Curioso" al explorar 3 distintas.
  useEffect(() => {
    if (openAppIds === '') return;
    for (const appId of openAppIds.split(',')) {
      notifyUnlocked(recordAppOpened(appId));
    }
  }, [openAppIds, recordAppOpened]);

  // Sincroniza el modo tablet para que toda app nueva se abra maximizada por defecto.
  useEffect(() => {
    setPreferMaximized(shellMode === 'tablet');
  }, [setPreferMaximized, shellMode]);

  useAppearance();
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const handleEnterDesktop = useCallback((): void => {
    markBootCompletedInSession();
    enterDesktop();
    unlockAchievement('entered-desktop');
    // En la primera visita ya saluda la tarjeta de Bienvenida; el aviso sería repetirlo.
    if (useSessionStore.getState().welcomeSeen) {
      useNotificationsStore.getState().notify({
        title: translate('notifications.welcomeTitle', locale),
        body: translate('notifications.welcomeBody', locale),
        tone: 'info',
        durationMs: 6000,
      });
    }
  }, [enterDesktop, locale, unlockAchievement]);

  const handleEnterRecruiterMode = useCallback((): void => {
    markBootCompletedInSession();
    enterDesktop();
    markWelcomeSeen();
    setRecruiterMode(true);
    unlockAchievement('recruiter-mode');
    const resumeApp = getAppById('resume');
    if (resumeApp) {
      openApp(toWindowAppSpec(resumeApp, locale), { maximized: true });
    }
  }, [enterDesktop, locale, markWelcomeSeen, openApp, setRecruiterMode, unlockAchievement]);

  return (
    <LocaleProvider locale={locale}>
      <PortfolioContentProvider content={content}>
        {phase === 'boot' && <BootScreen onComplete={finishBoot} />}
        {phase === 'login' && (
          <LoginScreen
            onEnter={handleEnterDesktop}
            onEnterRecruiterMode={handleEnterRecruiterMode}
          />
        )}
        {phase === 'desktop' && recruiterMode && (
          <>
            <RecruiterView onExit={() => setRecruiterMode(false)} />
            <NotificationCenter />
          </>
        )}
        {phase === 'desktop' && !recruiterMode && shellMode === null && (
          <BootScreen onComplete={finishBoot} />
        )}
        {phase === 'desktop' && !recruiterMode && shellMode === 'mobile' && (
          <>
            <MobileShell />
            <GuidedTour />
            <NotificationCenter />
          </>
        )}
        {phase === 'desktop' &&
          !recruiterMode &&
          (shellMode === 'tablet' || shellMode === 'desktop') && (
            <>
              <Desktop />
              <WindowLayer isTablet={shellMode === 'tablet'} />
              <StartMenu />
              <GuidedTour />
              <Taskbar />
              <NotificationCenter />
            </>
          )}
      </PortfolioContentProvider>
    </LocaleProvider>
  );
}
