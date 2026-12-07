import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';

import { authGuard } from './auth.guard';

/** PU-06 - Guard de autenticacion: ahora el servidor decide si la sesion es valida (RF-04, RNF-05, DEF-05). */
describe('PU-06 authGuard (core/guards)', () => {

  const ejecutar = () => TestBed.runInInjectionContext(
    () => authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
  ) as Promise<boolean | UrlTree>;

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  });

  it('PU-06.1 con token que el servidor acepta permite el acceso', async () => {
    sessionStorage.setItem('coffeeflow_token', 'token.valido');

    const proceso = ejecutar();
    const peticion = TestBed.inject(HttpTestingController).expectOne(r => r.url.endsWith('/auth/sesion'));
    expect(peticion.request.headers.get('Authorization')).toBe('Bearer token.valido');
    peticion.flush({ usuario: 'admin' });

    expect(await proceso).toBe(true);
  });

  it('PU-06.2 sin token redirige a /login sin consultar al servidor', async () => {
    const resultado = await ejecutar();

    TestBed.inject(HttpTestingController).expectNone(() => true);
    expect(resultado).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(resultado as UrlTree)).toBe('/login');
  });

  it('PU-06.3 la bandera antigua coffeeflow_logged="true" ya no da acceso (DEF-05)', async () => {
    localStorage.setItem('coffeeflow_logged', 'true');

    expect(await ejecutar()).toBeInstanceOf(UrlTree);
  });

  it('PU-06.4 un token falsificado (el servidor responde 401) deniega y borra el token', async () => {
    sessionStorage.setItem('coffeeflow_token', 'token.falso');

    const proceso = ejecutar();
    TestBed.inject(HttpTestingController).expectOne(r => r.url.endsWith('/auth/sesion'))
      .flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(await proceso).toBeInstanceOf(UrlTree);
    expect(sessionStorage.getItem('coffeeflow_token')).toBeNull();
  });

  it('PU-06.5 si el servidor no responde se deniega el acceso (falla cerrada)', async () => {
    sessionStorage.setItem('coffeeflow_token', 'token.cualquiera');

    const proceso = ejecutar();
    TestBed.inject(HttpTestingController).expectOne(r => r.url.endsWith('/auth/sesion')).error(new ProgressEvent('error'));

    expect(await proceso).toBeInstanceOf(UrlTree);
  });
});
