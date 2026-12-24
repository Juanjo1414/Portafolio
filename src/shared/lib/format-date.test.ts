/**
 * Pruebas unitarias de `formatYearMonth` y `formatDateRange`.
 */

import { describe, expect, it } from 'vitest';
import { formatDateRange, formatYearMonth } from './format-date';

describe('format-date', () => {
  it('formatea fechas AAAA-MM en español e inglés y tolera cadenas fuera de formato', () => {
    expect(formatYearMonth('2025-03', 'es')).toBe('mar 2025');
    expect(formatYearMonth('2025-03', 'en')).toMatch(/Mar 2025/i);
    expect(formatYearMonth('sin-formato', 'es')).toBe('sin-formato');
  });

  it('construye rangos en curso, rangos cerrados y colapsa inicio/fin idénticos', () => {
    expect(formatDateRange('2025-01', undefined, 'es')).toContain('Actualidad');
    expect(formatDateRange('2025-01', undefined, 'en')).toContain('Present');
    expect(formatDateRange('2024-01', '2025-06', 'es')).toContain('–');
    expect(formatDateRange('2025-05', '2025-05', 'es')).not.toContain('–');
  });
});
