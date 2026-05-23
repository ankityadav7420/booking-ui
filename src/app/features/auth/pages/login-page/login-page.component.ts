import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
})
export class LoginPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly emailOrMobile = signal('user@example.com');
  protected readonly password = signal('password123');
  protected readonly error = signal('');
  protected readonly isSigningIn = signal(false);

  protected signIn(): void {
    this.isSigningIn.set(true);
    this.authService
      .login(this.emailOrMobile(), this.password())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        switchMap(() => this.router.navigate(['/'])),
        catchError(() => {
          this.error.set('Login failed. Seeded demo user is user@example.com / password123.');
          this.isSigningIn.set(false);
          return of(false);
        }),
      )
      .subscribe();
  }
}
