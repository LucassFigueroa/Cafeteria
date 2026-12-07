import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';

import { Login } from './login';
import { renderizar } from '../../../../testing/renderizar';

/** PI-02 - Integracion Login (formulario reactivo + Router + localStorage) (RF-01, RF-02). */
describe('PI-02 Login', () => {

  let fixture: ComponentFixture<Login>;
  let componente: Login;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({ imports: [Login], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    fixture = TestBed.createComponent(Login);
    componente = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    renderizar(fixture);
  });

  it('PI-02.0 el formulario inicia vacio: no hay usuario ni contraseña precargados ni caja "Usuario demo" (DEF-06)', () => {
    expect(componente.form.getRawValue()).toEqual({ usuario: '', password: '' });
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('1234');
    expect((fixture.nativeElement as HTMLElement).querySelector('.demo')).toBeNull();
  });

  it('PI-02.1 credenciales validas piden el token al servidor, lo guardan y navegan a /dashboard', async () => {
    const http = TestBed.inject(HttpTestingController);
    componente.form.setValue({ usuario: 'admin', password: '1234' });

    const proceso = componente.ingresar();
    const peticion = http.expectOne(r => r.url.endsWith('/auth/login'));
    expect(peticion.request.body).toEqual({ usuario: 'admin', password: '1234' });
    peticion.flush({ token: 'jwt.de.prueba', usuario: 'admin' });
    await proceso;

    expect(sessionStorage.getItem('coffeeflow_token')).toBe('jwt.de.prueba');
    expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('PI-02.2 credenciales invalidas (401) muestran el error en pantalla y no crean sesion', async () => {
    const http = TestBed.inject(HttpTestingController);
    componente.form.setValue({ usuario: 'admin', password: '0000' });

    const proceso = componente.ingresar();
    http.expectOne(r => r.url.endsWith('/auth/login'))
      .flush({ mensaje: 'x' }, { status: 401, statusText: 'Unauthorized' });
    await proceso;
    renderizar(fixture);

    const error = fixture.nativeElement.querySelector('.login-error') as HTMLElement;
    expect(error.textContent?.trim()).toBe('Usuario o contraseña incorrectos.');
    expect(sessionStorage.getItem('coffeeflow_token')).toBeNull();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('PI-02.3 campos vacios invalidan el formulario y no se llama al servidor', async () => {
    const http = TestBed.inject(HttpTestingController);
    componente.form.setValue({ usuario: '', password: '' });

    await componente.ingresar();
    http.expectNone(() => true);

    expect(componente.form.invalid).toBe(true);
    expect(componente.form.controls.usuario.touched).toBe(true);
    expect(componente.error()).toBe('');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('PI-02.4 el campo contraseña se renderiza oculto (type=password) (RNF-06)', () => {
    const campo = fixture.nativeElement.querySelector('#password') as HTMLInputElement;

    expect(campo.type).toBe('password');
  });

  it('PI-02.5 el error del servidor aparece solo, sin forzar la deteccion de cambios (app zoneless)', async () => {
    const http = TestBed.inject(HttpTestingController);
    componente.form.setValue({ usuario: 'admin', password: 'mala' });

    const proceso = componente.ingresar();
    http.expectOne(r => r.url.endsWith('/auth/login')).flush({}, { status: 401, statusText: 'Unauthorized' });
    await proceso;
    await fixture.whenStable();

    const error = fixture.nativeElement.querySelector('.login-error') as HTMLElement | null;
    expect(error?.textContent?.trim()).toBe('Usuario o contraseña incorrectos.');
  });
});
