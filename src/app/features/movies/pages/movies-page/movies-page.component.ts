import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { Movie } from '../../../../core/models/movie.model';
import { MovieService } from '../../../../core/services/movie.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { MovieCardComponent } from '../../../../shared/components/movie-card/movie-card.component';
import { SearchBarComponent } from '../../../../shared/components/search-bar/search-bar.component';

@Component({
  selector: 'app-movies-page',
  standalone: true,
  imports: [EmptyStateComponent, MovieCardComponent, SearchBarComponent],
  templateUrl: './movies-page.component.html',
  styleUrl: './movies-page.component.scss',
})
export class MoviesPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly movieService = inject(MovieService);
  protected readonly query = signal('');
  protected readonly movies = signal<Movie[]>([]);
  protected readonly error = signal('');

  constructor() {
    this.loadMovies();
  }

  protected searchMovies(query: string): void {
    this.query.set(query);
    this.loadMovies();
  }

  private loadMovies(): void {
    this.movieService
      .getMovies({ q: this.query() })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => {
          this.error.set('Could not load movies from the backend.');
          return of([]);
        }),
      )
      .subscribe((movies) => {
        this.movies.set(movies);
        this.error.set('');
      });
  }
}
