import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { AuthLayoutComponent } from './layout/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    component: AuthLayoutComponent,
    children: [
      {
        path: '',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./features/auth/pages/login-page/login-page.component').then((m) => m.LoginPageComponent),
      },
    ],
  },
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'movies',
        loadComponent: () =>
          import('./features/movies/pages/movies-page/movies-page.component').then((m) => m.MoviesPageComponent),
      },
      {
        path: 'movies/:movieId',
        loadComponent: () =>
          import('./features/movies/pages/movie-details-page/movie-details-page.component').then(
            (m) => m.MovieDetailsPageComponent,
          ),
      },
      {
        path: 'booking/:movieId',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/booking/pages/booking-page/booking-page.component').then((m) => m.BookingPageComponent),
      },
      {
        path: 'checkout',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/booking/pages/checkout-page/checkout-page.component').then((m) => m.CheckoutPageComponent),
      },
      {
        path: 'profile',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/profile/pages/profile-page/profile-page.component').then((m) => m.ProfilePageComponent),
      },
      {
        path: '**',
        loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
      },
    ],
  },
];
