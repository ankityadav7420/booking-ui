export interface Movie {
  id: string;
  backendId?: string;
  title: string;
  certification: string;
  language: string;
  format: string;
  durationMinutes: number;
  genres: string[];
  rating: number;
  votes: string;
  releaseLabel: string;
  posterUrl: string;
  backdropUrl: string;
  synopsis: string;
  cast: string[];
  status?: 'upcoming' | 'running' | 'ended';
  releaseDate?: string;
}

export interface BackendMovie {
  _id: string;
  title: string;
  description: string;
  durationMinutes: number;
  language: string;
  genres: string[];
  certificate: string;
  releaseDate: string;
  posterUrl?: string;
  bannerUrl?: string;
  trailerUrl?: string;
  cast: string[];
  crew: Array<{ name: string; role: string }>;
  ratingAverage: number;
  ratingCount: number;
  isTrending: boolean;
  isRecommended: boolean;
  status: 'upcoming' | 'running' | 'ended';
}

export interface HomePayload {
  selectedCity?: string;
  cities: string[];
  cityTheaterIds: string[];
  trendingMovies: BackendMovie[];
  upcomingMovies: BackendMovie[];
  recommendedMovies: BackendMovie[];
}
