import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { BackendMovie, HomePayload, Movie } from '../models/movie.model';
import { ApiService } from './api.service';

const FALLBACK_POSTERS = [
  'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=620&q=80',
  'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=620&q=80',
  'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=620&q=80',
  'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&w=620&q=80',
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=620&q=80',
];

const FALLBACK_BACKDROPS = [
  'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1505686994434-e3cc5abf1330?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=80',
];

@Injectable({ providedIn: 'root' })
export class MovieService {
  private readonly apiService = inject(ApiService);

  getHome(city?: string, query?: string) {
    return this.apiService.get<HomePayload>('/api/home', { city, q: query }).pipe(
      map((home) => ({
        ...home,
        trendingMovies: home.trendingMovies.map((movie, index) => this.toMovie(movie, index)),
        upcomingMovies: home.upcomingMovies.map((movie, index) => this.toMovie(movie, index + 2)),
        recommendedMovies: home.recommendedMovies.map((movie, index) => this.toMovie(movie, index + 1)),
      })),
    );
  }

  getMovies(params?: { city?: string; status?: string; q?: string; language?: string; genre?: string }) {
    return this.apiService
      .get<BackendMovie[]>('/api/movies', params)
      .pipe(map((movies) => movies.map((movie, index) => this.toMovie(movie, index))));
  }

  getMovieById(id: string | null) {
    return this.apiService.get<BackendMovie>(`/api/movies/${id}`).pipe(map((movie) => this.toMovie(movie)));
  }

  private toMovie(movie: BackendMovie, index = 0): Movie {
    const posterUrl = this.safeImage(movie.posterUrl, FALLBACK_POSTERS[index % FALLBACK_POSTERS.length]);
    const backdropUrl = this.safeImage(movie.bannerUrl, FALLBACK_BACKDROPS[index % FALLBACK_BACKDROPS.length]);

    return {
      id: movie._id,
      backendId: movie._id,
      title: movie.title,
      certification: movie.certificate,
      language: movie.language,
      format: movie.status === 'running' ? '2D' : 'Coming soon',
      durationMinutes: movie.durationMinutes,
      genres: movie.genres,
      rating: movie.ratingAverage,
      votes: this.formatVotes(movie.ratingCount),
      releaseLabel: movie.status === 'upcoming' ? 'Upcoming' : movie.isTrending ? 'Trending' : 'Now showing',
      posterUrl,
      backdropUrl,
      synopsis: movie.description,
      cast: movie.cast,
      status: movie.status,
      releaseDate: movie.releaseDate,
    };
  }

  private safeImage(url: string | undefined, fallback: string): string {
    return !url || url.includes('example.com') ? fallback : url;
  }

  private formatVotes(count: number): string {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }

    return String(count);
  }
}
