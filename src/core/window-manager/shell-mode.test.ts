/**
 * Pruebas unitarias de `resolveShellMode` y sus puntos de quiebre.
 */

import { describe, expect, it } from 'vitest';
import { MOBILE_MAX_WIDTH, resolveShellMode, TABLET_MAX_WIDTH } from './shell-mode';

describe('Resolución del modo de interfaz (shell-mode)', () => {
  it('selecciona mobile en teléfonos pequeños y hasta 767 px inclusive', () => {
    expect(resolveShellMode(360, true)).toBe('mobile');
    expect(resolveShellMode(390, true)).toBe('mobile');
    expect(resolveShellMode(MOBILE_MAX_WIDTH, false)).toBe('mobile');
  });

  it('selecciona tablet entre 768 px y 1023 px sin importar el tipo de puntero', () => {
    expect(resolveShellMode(768, false)).toBe('tablet');
    expect(resolveShellMode(768, true)).toBe('tablet');
    expect(resolveShellMode(TABLET_MAX_WIDTH, false)).toBe('tablet');
    expect(resolveShellMode(TABLET_MAX_WIDTH, true)).toBe('tablet');
  });

  it('selecciona tablet en pantallas táctiles de 1024 px pero desktop en escritorio con ratón', () => {
    expect(resolveShellMode(1024, true)).toBe('tablet');
    expect(resolveShellMode(1024, false)).toBe('desktop');
  });

  it('selecciona desktop en pantallas amplias como 1440 px', () => {
    expect(resolveShellMode(1440, false)).toBe('desktop');
    expect(resolveShellMode(1440, true)).toBe('desktop');
  });
});
