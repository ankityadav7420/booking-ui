import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
import { Movie } from '../../../../core/models/movie.model';
import { BackendSeat } from '../../../../core/models/theatre.model';
import { MovieService } from '../../../../core/services/movie.service';
import { TheatreService } from '../../../../core/services/theatre.service';
import { ShowTime, Theatre } from '../../../../core/models/theatre.model';
import { BookingService } from '../../../../core/services/booking.service';
import { SeatLayoutComponent } from '../../../../shared/components/seat-layout/seat-layout.component';

@Component({
  selector: 'app-booking-page',
  standalone: true,
  imports: [RouterLink, SeatLayoutComponent],
  templateUrl: './booking-page.component.html',
  styleUrl: './booking-page.component.scss',
})
export class BookingPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly movieService = inject(MovieService);
  private readonly theatreService = inject(TheatreService);
  private readonly bookingService = inject(BookingService);

  protected readonly movie = signal<Movie | null>(null);
  protected readonly theatres = signal<Theatre[]>([]);
  protected readonly selectedTheatre = signal<Theatre | null>(null);
  protected readonly selectedShow = signal<ShowTime | null>(null);
  protected readonly seatMap = signal<BackendSeat[]>([]);
  protected readonly selectedSeats = signal<string[]>([]);
  protected readonly error = signal('');
  protected readonly isHolding = signal(false);
  protected readonly subtotal = computed(() => this.selectedSeats().reduce((total, seat) => total + this.priceForSeat(seat), 0));

  constructor() {
    const movieId = this.route.snapshot.paramMap.get('movieId');
    forkJoin({
      movie: this.movieService.getMovieById(movieId),
      theatres: this.theatreService.getShows({ movie: movieId ?? undefined }),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => {
          this.error.set('Could not load shows for this movie. Check that the backend is running and seeded.');
          return of({ movie: null, theatres: [] });
        }),
      )
      .subscribe(({ movie, theatres }) => {
        this.movie.set(movie);
        this.theatres.set(theatres);

        const firstTheatre = theatres[0] ?? null;
        const firstShow = firstTheatre?.showTimes[0] ?? null;
        this.selectedTheatre.set(firstTheatre);
        this.selectedShow.set(firstShow);

        if (firstShow) {
          this.loadSeats(firstShow.id);
        }
      });
  }

  protected chooseShow(theatre: Theatre, showTime: ShowTime): void {
    this.selectedTheatre.set(theatre);
    this.selectedShow.set(showTime);
    this.selectedSeats.set([]);
    this.loadSeats(showTime.id);
  }

  protected continueToCheckout(): void {
    if (this.isHolding()) {
      return;
    }

    const movie = this.movie();
    const theatre = this.selectedTheatre();
    const showTime = this.selectedShow();

    if (!movie || !theatre || !showTime || this.selectedSeats().length === 0) {
      return;
    }

    this.bookingService.setDraft({
      movie,
      theatre,
      showTime,
      seats: this.selectedSeats(),
      amount: this.subtotal(),
    });
    this.isHolding.set(true);
    this.bookingService
      .holdSeats(showTime.id, this.selectedSeats())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        switchMap(() => this.router.navigate(['/checkout'])),
        catchError((error) => {
          this.error.set(error?.error?.message ?? 'Those seats could not be held. Refresh the seat map and try again.');
          this.isHolding.set(false);
          this.loadSeats(showTime.id);
          return of(false);
        }),
      )
      .subscribe();
  }

  private loadSeats(showId: string): void {
    this.bookingService
      .getSeatMap(showId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => {
          this.error.set('Could not load seat availability.');
          return of([]);
        }),
      )
      .subscribe((seats) => this.seatMap.set(seats));
  }

  private priceForSeat(seatNo: string): number {
    const seat = this.seatMap().find((item) => item.seat === seatNo);
    const show = this.selectedShow();

    if (!seat || !show?.prices) {
      return show?.price ?? 0;
    }

    return show.prices.find((price) => price.seatType === seat.type)?.price ?? show.price;
  }
}
