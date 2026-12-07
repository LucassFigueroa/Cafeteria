import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE } from '../config/api.config';

export const TOKEN_KEY = 'coffeeflow_token';

export type ResultadoLogin =
  | { ok: true }
  | { ok: false; mensaje: string };

interface LoginRespuesta {
  token: string;
  usuario: string;
}

/**
 * Autenticación contra el backend. Las credenciales ya no existen en el JavaScript del cliente
 * (DEF-06) y la sesión solo es válida si el servidor acepta el token firmado (DEF-05).
 * El token vive en sessionStorage: se descarta al cerrar la pestaña.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly http = inject(HttpClient);

  async iniciarSesion(usuario: string, password: string): Promise<ResultadoLogin> {
    try {
      const r = await firstValueFrom(
        this.http.post<LoginRespuesta>(`${API_BASE}/auth/login`, { usuario, password })
      );
      sessionStorage.setItem(TOKEN_KEY, r.token);
      return { ok: true };
    } catch (e) {
      return { ok: false, mensaje: this.mensajeDe(e) };
    }
  }

  /** Pregunta al servidor si el token guardado sigue vigente. Ante cualquier duda, deniega. */
  async sesionValida(): Promise<boolean> {
    const token = this.token();
    if (!token) {
      return false;
    }
    try {
      await firstValueFrom(
        this.http.get(`${API_BASE}/auth/sesion`, {
          headers: new HttpHeaders({ Authorization: `Bearer ${token}` })
        })
      );
      return true;
    } catch {
      this.cerrarSesion();
      return false;
    }
  }

  token(): string | null {
    try {
      return sessionStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }

  cerrarSesion(): void {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      /* almacenamiento no disponible: no hay sesión que cerrar */
    }
  }

  private mensajeDe(e: unknown): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 401) {
        return 'Usuario o contraseña incorrectos.';
      }
      if (e.status === 429) {
        return 'Demasiados intentos fallidos. Espera un minuto e inténtalo nuevamente.';
      }
    }
    return 'No se pudo conectar con el servidor. Intenta nuevamente en unos minutos.';
  }
}
