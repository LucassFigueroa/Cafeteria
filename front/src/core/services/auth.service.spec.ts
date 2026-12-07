import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AuthService } from './auth.service';

/** PU-07 - AuthService: credenciales y sesion se resuelven en el servidor (RF-01, RF-02, DEF-05, DEF-06). */
describe('PU-07 AuthService', () => {

  let servicio: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  it('PU-07.1 un login correcto guarda el token en sessionStorage (no en localStorage)', async () => {
    const p = servicio.iniciarSesion('admin', '1234');
    http.expectOne(r => r.url.endsWith('/auth/login')).flush({ token: 'abc', usuario: 'admin' });

    expect(await p).toEqual({ ok: true });
    expect(sessionStorage.getItem('coffeeflow_token')).toBe('abc');
    expect(localStorage.getItem('coffeeflow_token')).toBeNull();
  });

  it('PU-07.2 401 devuelve el mensaje de credenciales incorrectas', async () => {
    const p = servicio.iniciarSesion('admin', 'x');
    http.expectOne(r => r.url.endsWith('/auth/login')).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(await p).toEqual({ ok: false, mensaje: 'Usuario o contraseña incorrectos.' });
  });

  it('PU-07.3 429 informa el bloqueo temporal por intentos fallidos', async () => {
    const p = servicio.iniciarSesion('admin', 'x');
    http.expectOne(r => r.url.endsWith('/auth/login')).flush({}, { status: 429, statusText: 'Too Many Requests' });

    const r = await p;
    expect(r.ok).toBe(false);
    expect(r.ok ? '' : r.mensaje).toContain('Demasiados intentos');
  });

  it('PU-07.4 sin conexion con el servidor se informa un error distinto de credenciales', async () => {
    const p = servicio.iniciarSesion('admin', '1234');
    http.expectOne(r => r.url.endsWith('/auth/login')).error(new ProgressEvent('error'));

    const r = await p;
    expect(r.ok ? '' : r.mensaje).toContain('No se pudo conectar');
  });

  it('PU-07.5 cerrarSesion elimina el token', () => {
    sessionStorage.setItem('coffeeflow_token', 'abc');

    servicio.cerrarSesion();

    expect(servicio.token()).toBeNull();
  });

  it('PU-07.6 el codigo compilado del servicio no contiene credenciales embebidas (DEF-06)', () => {
    const codigo = AuthService.toString() + servicio.iniciarSesion.toString() + servicio.sesionValida.toString();
    expect(codigo).not.toMatch(/1234|admin/);
  });
});
