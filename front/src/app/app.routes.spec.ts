import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { AuthService } from '../core/services/auth.service';

/**
 * PI-01 - Integracion Router + guard + layout (RF-01, RF-04, RNF-05).
 * Se usa la configuracion real de rutas (app.routes.ts).
 */
describe('PI-01 rutas protegidas (app.routes)', () => {

  let harness: RouterTestingHarness;
  let sesionValida = false;

  beforeEach(async () => {
    localStorage.clear();
    sesionValida = false;
    // el guard consulta al servidor: se simula la respuesta de AuthService.sesionValida()
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: AuthService, useValue: { sesionValida: async () => sesionValida, cerrarSesion: () => undefined } }
      ]
    });
    harness = await RouterTestingHarness.create();
  });

  it('PI-01.1 con sesion activa /productos carga el modulo Productos', async () => {
    sesionValida = true;

    await harness.navigateByUrl('/productos');

    expect(TestBed.inject(Router).url).toBe('/productos');
    expect(harness.routeNativeElement?.textContent).toContain('Productos');
  });

  it('PI-01.2 una ruta desconocida redirige a /login', async () => {
    await harness.navigateByUrl('/no-existe');

    expect(TestBed.inject(Router).url).toBe('/login');
  });

  it.each(['/dashboard', '/productos', '/ventas', '/reportes'])(
    'PI-01.3 sin sesion %s redirige a /login',
    async ruta => {
      await harness.navigateByUrl(ruta);

      expect(TestBed.inject(Router).url).toBe('/login');
    }
  );
});
