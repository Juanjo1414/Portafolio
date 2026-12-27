/**
 * Pruebas de las comprobaciones comunes de las rutas de API.
 */

import { describe, expect, it } from 'vitest';
import { getClientIp, readJsonBody } from './request-guards';

function makeRequest(body: string, headers: Record<string, string> = {}): Request {
  return new Request('http://localhost/api/chat', { method: 'POST', headers, body });
}

describe('Comprobaciones de peticiones', () => {
  it('usa la IP de Cloudflare e ignora la que declara el cliente', () => {
    expect(
      getClientIp(
        makeRequest('{}', { 'cf-connecting-ip': '1.1.1.1', 'x-forwarded-for': '9.9.9.9' }),
      ),
    ).toBe('1.1.1.1');
    expect(getClientIp(makeRequest('{}', { 'x-forwarded-for': '9.9.9.9' }))).toBe('local');
  });

  it('lee un cuerpo JSON normal', async () => {
    await expect(readJsonBody(makeRequest('{"a":"ñ"}'))).resolves.toEqual({ a: 'ñ' });
  });

  it('rechaza JSON inválido, cuerpos enormes y llamadas desde otros sitios', async () => {
    await expect(readJsonBody(makeRequest('{mal'))).rejects.toMatchObject({ status: 400 });
    await expect(readJsonBody(makeRequest('x'.repeat(70_000)))).rejects.toMatchObject({
      status: 413,
    });
    await expect(
      readJsonBody(makeRequest('{}', { 'sec-fetch-site': 'cross-site' })),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('cuenta como un solo cliente todas las direcciones IPv6 de la misma red /64', () => {
    const ipOf = (ip: string): string => getClientIp(makeRequest('{}', { 'cf-connecting-ip': ip }));

    expect(ipOf('2001:db8:1:2::1')).toBe(ipOf('2001:0DB8:1:2:aaaa:bbbb:cccc:dddd'));
    expect(ipOf('2001:db8::1')).toBe(ipOf('2001:db8:0:0:5::9'));
    expect(ipOf('2001:db8:1:2::1')).not.toBe(ipOf('2001:db8:1:3::1'));
  });
});
