import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Movie } from '../../core/models/movie.model';
import { MovieService } from '../../core/services/movie.service';
import { MovieCardComponent } from '../../shared/components/movie-card/movie-card.component';
import { SearchBarComponent } from '../../shared/components/search-bar/search-bar.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [MovieCardComponent, RouterLink, SearchBarComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly movieService = inject(MovieService);
  protected readonly query = signal('');
  protected readonly featuredMovie = signal<Movie | null>(null);
  protected readonly movies = signal<Movie[]>([]);
  protected readonly upcomingMovies = signal<Movie[]>([]);
  protected readonly cities = signal<string[]>([]);
  protected readonly selectedCity = signal<string | undefined>(undefined);
  protected readonly error = signal('');

  constructor() {
    this.loadHome();
  }

  protected searchMovies(query: string): void {
    this.query.set(query);
    this.loadHome();
  }

  protected selectCity(city: string): void {
    this.selectedCity.set(city);
    this.loadHome();
  }

  private loadHome(): void {
    this.movieService
      .getHome(this.selectedCity(), this.query())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => {
          this.error.set('Start the backend on port 5001 and run the seed to load movies.');
          return of(null);
        }),
      )
      .subscribe((home) => {
        if (!home) {
          return;
        }

        const movies = home.trendingMovies.length ? home.trendingMovies : home.recommendedMovies;
        this.featuredMovie.set(movies[0] ?? home.upcomingMovies[0] ?? null);
        this.movies.set(home.recommendedMovies.length ? home.recommendedMovies : movies);
        this.upcomingMovies.set(home.upcomingMovies);
        this.cities.set(home.cities);
        this.error.set('');
      });
  }
}
