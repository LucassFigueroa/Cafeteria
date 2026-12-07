import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  Router
} from '@angular/router';

import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login',

  standalone: true,

  imports: [
    ReactiveFormsModule
  ],

  templateUrl: './login.html',

  styleUrl: './login.scss'
})
export class Login {

  private readonly fb =
    inject(FormBuilder);

  private readonly router =
    inject(Router);

  private readonly auth =
    inject(AuthService);

  // signals: la app es zoneless y estos valores cambian después de un await (respuesta del servidor)
  readonly error = signal('');

  readonly enProceso = signal(false);

  form =
    this.fb.nonNullable.group({

      usuario: [
        '',
        Validators.required
      ],

      password: [
        '',
        Validators.required
      ]

    });

  async ingresar(): Promise<void> {

    this.error.set('');

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      return;
    }

    const datos =
      this.form.getRawValue();

    this.enProceso.set(true);

    const resultado =
      await this.auth.iniciarSesion(
        datos.usuario.trim(),
        datos.password
      );

    this.enProceso.set(false);

    if (resultado.ok) {

      this.router.navigate([
        '/dashboard'
      ]);

      return;
    }

    this.error.set(resultado.mensaje);
  }
}
