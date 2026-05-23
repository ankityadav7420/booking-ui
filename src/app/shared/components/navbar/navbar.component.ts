import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { APP_NAME, DEFAULT_CITY } from '../../../core/constants/app.constants';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  private readonly authService = inject(AuthService);

  protected readonly appName = APP_NAME;
  protected readonly city = DEFAULT_CITY;
  protected readonly user = this.authService.currentUser;
}
