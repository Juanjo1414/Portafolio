/**
 * Pruebas unitarias exhaustivas (TDD) del gestor de ventanas y su geometría.
 *
 * Cubren todas las reglas de `docs/PLAN_IMPLEMENTACION.md` (sección 7.2) con
 * objetivo de cobertura ≥ 95 % sobre `window-manager.ts` y `layout.ts`.
 */

import { describe, expect, it } from 'vitest';
import {
  CASCADE_STEP_PX,
  cascadePosition,
  clampSizeToViewport,
  clampToViewport,
  DEFAULT_TASKBAR_HEIGHT,
  getWorkArea,
  MIN_VISIBLE_TITLEBAR_PX,
} from './layout';
import type { ViewportConstraints, WindowAppSpec } from './types';
import {
  BASE_Z_INDEX,
  clampAllWindowsToViewport,
  closeWindow,
  createInitialWindowsState,
  focusWindow,
  minimizeWindow,
  moveWindow,
  openWindow,
  resizeWindow,
  toggleMaximize,
  toggleWindowFromTaskbar,
  Z_INDEX_NORMALIZATION_THRESHOLD,
} from './window-manager';

const DESKTOP: ViewportConstraints = {
  viewport: { width: 1440, height: 900 },
  taskbarHeight: DEFAULT_TASKBAR_HEIGHT,
};

const ABOUT_APP: WindowAppSpec = {
  id: 'about',
  title: 'Sobre mí',
  defaultSize: { width: 720, height: 520 },
  minSize: { width: 420, height: 320 },
  singleton: true,
};

const PROJECTS_APP: WindowAppSpec = {
  id: 'projects',
  title: 'Proyectos',
  defaultSize: { width: 860, height: 580 },
  minSize: { width: 480, height: 360 },
  singleton: true,
};

const TERMINAL_APP: WindowAppSpec = {
  id: 'terminal',
  title: 'Terminal',
  defaultSize: { width: 640, height: 420 },
  minSize: { width: 380, height: 260 },
  singleton: false,
};

describe('layout geométrico de ventanas', () => {
  it('calcula el área útil descontando la barra de tareas y aplica un mínimo seguro', () => {
    expect(getWorkArea(DESKTOP)).toEqual({ width: 1440, height: 900 - DEFAULT_TASKBAR_HEIGHT });
    expect(getWorkArea({ viewport: { width: 100, height: 100 } })).toEqual({
      width: 320,
      height: 240,
    });
  });

  it('acota el tamaño respetando el mínimo de la app pero nunca superando el viewport', () => {
    expect(clampSizeToViewport({ width: 200, height: 100 }, ABOUT_APP.minSize, DESKTOP)).toEqual(
      ABOUT_APP.minSize,
    );

    expect(clampSizeToViewport({ width: 2000, height: 1500 }, ABOUT_APP.minSize, DESKTOP)).toEqual({
      width: 1440,
      height: 900 - DEFAULT_TASKBAR_HEIGHT,
    });
  });

  it('mantiene siempre la barra de título accesible al acotar posiciones extremas', () => {
    const topLeftOut = clampToViewport(
      { x: -2000, y: -500 },
      ABOUT_APP.defaultSize,
      ABOUT_APP.minSize,
      DESKTOP,
    );
    expect(topLeftOut.position.x).toBe(-ABOUT_APP.defaultSize.width + MIN_VISIBLE_TITLEBAR_PX);
    expect(topLeftOut.position.y).toBe(0);

    const bottomRightOut = clampToViewport(
      { x: 5000, y: 5000 },
      ABOUT_APP.defaultSize,
      ABOUT_APP.minSize,
      DESKTOP,
    );
    expect(bottomRightOut.position.x).toBe(1440 - MIN_VISIBLE_TITLEBAR_PX);
    expect(bottomRightOut.position.y).toBe(900 - DEFAULT_TASKBAR_HEIGHT - MIN_VISIBLE_TITLEBAR_PX);
  });

  it('desplaza en cascada las ventanas nuevas respecto a las visibles existentes', () => {
    const first = openWindow(createInitialWindowsState(), ABOUT_APP, DESKTOP);
    const secondPos = cascadePosition(first.windows, ABOUT_APP.defaultSize, DESKTOP);
    const firstWin = first.windows[0]!;

    expect(secondPos.x).toBe(firstWin.position.x + CASCADE_STEP_PX);
    expect(secondPos.y).toBe(firstWin.position.y + CASCADE_STEP_PX);
  });
});

describe('window-manager (lógica pura)', () => {
  it('abre una ventana nueva enfocada y le asigna zIndex inicial', () => {
    const initial = createInitialWindowsState();
    const state = openWindow(initial, ABOUT_APP, DESKTOP);

    expect(state.windows).toHaveLength(1);
    expect(state.focusedId).toBe(state.windows[0]?.id);
    expect(state.windows[0]?.zIndex).toBe(BASE_Z_INDEX);
    expect(state.windows[0]?.status).toBe('normal');
  });

  it('permite abrir maximizada por defecto (modo tablet)', () => {
    const state = openWindow(createInitialWindowsState(), ABOUT_APP, DESKTOP, {
      maximized: true,
    });
    expect(state.windows[0]?.status).toBe('maximized');
  });

  it('enfoca y restaura la ventana existente si la app es singleton, actualizando props si se envían', () => {
    let state = openWindow(createInitialWindowsState(), PROJECTS_APP, DESKTOP, {
      props: { projectSlug: 'juanjo-os' },
    });
    const projectWinId = state.windows[0]!.id;
    state = openWindow(state, ABOUT_APP, DESKTOP);
    state = minimizeWindow(state, projectWinId);

    const reopened = openWindow(state, PROJECTS_APP, DESKTOP, {
      props: { projectSlug: 'proyecto-ejemplo' },
    });

    expect(reopened.windows).toHaveLength(2);
    expect(reopened.focusedId).toBe(projectWinId);
    const projectWin = reopened.windows.find((w) => w.id === projectWinId);
    expect(projectWin?.status).toBe('normal');
    expect(projectWin?.props).toEqual({ projectSlug: 'proyecto-ejemplo' });
  });

  it('permite abrir múltiples instancias cuando singleton es false', () => {
    let state = openWindow(createInitialWindowsState(), TERMINAL_APP, DESKTOP);
    state = openWindow(state, TERMINAL_APP, DESKTOP);

    expect(state.windows).toHaveLength(2);
    expect(state.windows[0]?.id).not.toBe(state.windows[1]?.id);
  });

  it('enfoca la siguiente ventana con mayor zIndex al cerrar la ventana enfocada', () => {
    let state = openWindow(createInitialWindowsState(), ABOUT_APP, DESKTOP);
    const aboutId = state.windows[0]!.id;
    state = openWindow(state, PROJECTS_APP, DESKTOP);
    const projectsId = state.windows[1]!.id;

    state = closeWindow(state, projectsId);
    expect(state.windows).toHaveLength(1);
    expect(state.focusedId).toBe(aboutId);

    // Cerrar un ID inexistente no altera el estado
    expect(closeWindow(state, 'inexistente')).toBe(state);

    // Cerrar la última ventana deja focusedId en null
    state = closeWindow(state, aboutId);
    expect(state.windows).toHaveLength(0);
    expect(state.focusedId).toBeNull();
  });

  it('minimiza, restaura y alterna el estado correctamente desde la barra de tareas', () => {
    let state = openWindow(createInitialWindowsState(), ABOUT_APP, DESKTOP);
    const aboutId = state.windows[0]!.id;
    state = openWindow(state, PROJECTS_APP, DESKTOP);
    const projectsId = state.windows[1]!.id;

    // Al pulsar en la barra la ventana ya enfocada, se minimiza y el foco baja a About
    state = toggleWindowFromTaskbar(state, projectsId);
    expect(state.windows.find((w) => w.id === projectsId)?.status).toBe('minimized');
    expect(state.focusedId).toBe(aboutId);

    // Al volver a pulsar la minimizada, se restaura y recupera el foco
    state = toggleWindowFromTaskbar(state, projectsId);
    expect(state.windows.find((w) => w.id === projectsId)?.status).toBe('normal');
    expect(state.focusedId).toBe(projectsId);

    // Al pulsar una ventana visible pero en segundo plano, solo la trae al frente
    state = toggleWindowFromTaskbar(state, aboutId);
    expect(state.focusedId).toBe(aboutId);
    expect(state.windows.find((w) => w.id === aboutId)?.status).toBe('normal');

    // Casos borde: IDs inexistentes o minimizar una ya minimizada
    expect(toggleWindowFromTaskbar(state, 'no-existe')).toBe(state);
    expect(focusWindow(state, 'no-existe')).toBe(state);
    expect(focusWindow(state, aboutId)).toBe(state);
    const minimizedOnce = minimizeWindow(state, projectsId);
    expect(minimizeWindow(minimizedOnce, projectsId)).toBe(minimizedOnce);
  });

  it('alterna maximizar y restaurar una ventana', () => {
    let state = openWindow(createInitialWindowsState(), ABOUT_APP, DESKTOP);
    const id = state.windows[0]!.id;

    state = toggleMaximize(state, id);
    expect(state.windows[0]?.status).toBe('maximized');

    state = toggleMaximize(state, id);
    expect(state.windows[0]?.status).toBe('normal');

    expect(toggleMaximize(state, 'inexistente')).toBe(state);
  });

  it('mueve y redimensiona una ventana normal acotándola al viewport e ignora ventanas maximizadas', () => {
    let state = openWindow(createInitialWindowsState(), ABOUT_APP, DESKTOP);
    const id = state.windows[0]!.id;

    state = moveWindow(state, id, { x: 100, y: 80 }, DESKTOP);
    expect(state.windows[0]?.position).toEqual({ x: 100, y: 80 });

    state = resizeWindow(state, id, { width: 900, height: 600 }, DESKTOP, { x: 50, y: 50 });
    expect(state.windows[0]?.size).toEqual({ width: 900, height: 600 });
    expect(state.windows[0]?.position).toEqual({ x: 50, y: 50 });

    // Si está maximizada, mover o redimensionar no produce cambios
    const maximized = toggleMaximize(state, id);
    expect(moveWindow(maximized, id, { x: 10, y: 10 }, DESKTOP)).toBe(maximized);
    expect(resizeWindow(maximized, id, { width: 500, height: 500 }, DESKTOP)).toBe(maximized);
  });

  it('acota todas las ventanas abiertas cuando el navegador reduce su tamaño', () => {
    const empty = createInitialWindowsState();
    expect(clampAllWindowsToViewport(empty, DESKTOP)).toBe(empty);

    let state = openWindow(empty, PROJECTS_APP, DESKTOP);
    const id = state.windows[0]!.id;
    state = moveWindow(state, id, { x: 1200, y: 700 }, DESKTOP);

    const smallerViewport: ViewportConstraints = {
      viewport: { width: 800, height: 600 },
      taskbarHeight: DEFAULT_TASKBAR_HEIGHT,
    };
    const clamped = clampAllWindowsToViewport(state, smallerViewport);
    const win = clamped.windows[0]!;

    expect(win.size.width).toBeLessThanOrEqual(800);
    expect(win.size.height).toBeLessThanOrEqual(600 - DEFAULT_TASKBAR_HEIGHT);
    expect(win.position.x).toBeLessThanOrEqual(800 - MIN_VISIBLE_TITLEBAR_PX);
    expect(win.position.y).toBeLessThanOrEqual(
      600 - DEFAULT_TASKBAR_HEIGHT - MIN_VISIBLE_TITLEBAR_PX,
    );
  });

  it('normaliza los zIndex cuando superan el umbral preservando el orden de apilamiento', () => {
    let state = openWindow(createInitialWindowsState(), ABOUT_APP, DESKTOP);
    const aboutId = state.windows[0]!.id;
    state = openWindow(state, PROJECTS_APP, DESKTOP);
    const projectsId = state.windows[1]!.id;

    state = {
      ...state,
      nextZIndex: Z_INDEX_NORMALIZATION_THRESHOLD,
    };

    const focused = focusWindow(state, aboutId);
    const aboutWin = focused.windows.find((w) => w.id === aboutId)!;
    const projectsWin = focused.windows.find((w) => w.id === projectsId)!;

    expect(aboutWin.zIndex).toBeGreaterThan(projectsWin.zIndex);
    expect(focused.nextZIndex).toBeLessThan(Z_INDEX_NORMALIZATION_THRESHOLD);
    expect(projectsWin.zIndex).toBe(BASE_Z_INDEX);
    expect(aboutWin.zIndex).toBe(BASE_Z_INDEX + 1);
  });

  it('mantiene el foco actual al cerrar o minimizar una ventana en segundo plano y conserva props previas', () => {
    let state = openWindow(createInitialWindowsState(), ABOUT_APP, DESKTOP, {
      id: 'about-custom',
      props: { tab: 'bio' },
    });
    state = openWindow(state, PROJECTS_APP, DESKTOP);
    const projectsId = state.windows[1]!.id;

    // Reabrir singleton visible sin nuevas props conserva las props anteriores
    const refocusedAbout = openWindow(state, ABOUT_APP, DESKTOP);
    expect(refocusedAbout.windows.find((w) => w.id === 'about-custom')?.props).toEqual({
      tab: 'bio',
    });

    // Minimizar una ventana en segundo plano no cambia focusedId
    const minimizedBg = minimizeWindow(refocusedAbout, projectsId);
    expect(minimizedBg.focusedId).toBe('about-custom');

    // Cerrar una ventana en segundo plano tampoco cambia focusedId
    const closedBg = closeWindow(minimizedBg, projectsId);
    expect(closedBg.focusedId).toBe('about-custom');

    // Redimensionar sin pasar posición conserva la posición previa
    const resizedOnly = resizeWindow(
      closedBg,
      'about-custom',
      { width: 600, height: 480 },
      DESKTOP,
    );
    expect(resizedOnly.windows[0]?.size).toEqual({ width: 600, height: 480 });
    expect(resizedOnly.windows[0]?.position).toEqual(closedBg.windows[0]?.position);
  });

  it('una ventana maximizada vuelve maximizada después de minimizarla', () => {
    const opened = openWindow(createInitialWindowsState(), ABOUT_APP, DESKTOP, { maximized: true });
    const { id } = opened.windows[0]!;

    expect(focusWindow(minimizeWindow(opened, id), id).windows[0]?.status).toBe('maximized');
    expect(openWindow(minimizeWindow(opened, id), ABOUT_APP, DESKTOP).windows[0]?.status).toBe(
      'maximized',
    );
  });
});
