import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { BackendShow, BackendTheater, Theatre } from '../models/theatre.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class TheatreService {
  private readonly apiService = inject(ApiService);

  getTheatres(city?: string) {
    return this.apiService
      .get<BackendTheater[]>('/api/theaters', { city })
      .pipe(map((theaters) => theaters.map((theater) => this.toTheatre(theater))));
  }

  getShows(params?: { movie?: string; theater?: string; city?: string; date?: string }) {
    return this.apiService.get<BackendShow[]>('/api/shows', params).pipe(map((shows) => this.groupShowsByTheatre(shows)));
  }

  private groupShowsByTheatre(shows: BackendShow[]): Theatre[] {
    const grouped = new Map<string, Theatre>();

    for (const show of shows) {
      const theater = show.theater;
      const existing = grouped.get(theater._id) ?? this.toTheatre(theater);
      const minimumPrice = Math.min(...show.prices.map((price) => price.price));

      existing.showTimes.push({
        id: show._id,
        showId: show._id,
        startsAt: this.formatTime(show.startsAt),
        rawStartsAt: show.startsAt,
        screen: show.screenName,
        price: minimumPrice,
        prices: show.prices,
        filling: 'Available',
      });
      grouped.set(theater._id, existing);
    }

    return [...grouped.values()];
  }

  private toTheatre(theater: BackendTheater): Theatre {
    return {
      id: theater._id,
      name: theater.name,
      city: theater.city,
      area: theater.address,
      distanceKm: 0,
      amenities: theater.facilities,
      showTimes: [],
    };
  }

  private formatTime(value: string): string {
    return new Intl.DateTimeFormat('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(value));
  }
}
