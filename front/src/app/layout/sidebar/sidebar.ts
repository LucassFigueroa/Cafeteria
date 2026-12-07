import {
  Component,
  inject
} from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',

  standalone: true,

  imports: [
    RouterLink,
    RouterLinkActive
  ],

  templateUrl: './sidebar.html',

  styleUrl: './sidebar.scss'
})
export class Sidebar {

  private readonly router =
    inject(Router);

  private readonly auth =
    inject(AuthService);

  cerrarSesion(): void {

    this.auth.cerrarSesion();

    this.router.navigate([
      '/login'
    ]);
  }
}