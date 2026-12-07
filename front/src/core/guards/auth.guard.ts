import {
  inject
} from '@angular/core';

import {
  CanActivateFn,
  Router
} from '@angular/router';

import { AuthService } from '../services/auth.service';

/** Permite la ruta solo si el servidor confirma que el token es válido; si no, envía a /login. */
export const authGuard: CanActivateFn = async () => {

  const router = inject(Router);

  const valida = await inject(AuthService).sesionValida();

  return valida ? true : router.createUrlTree(['/login']);
};
