import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { BackendSeat, PriceTier } from '../../../core/models/theatre.model';

interface Seat {
  id: string;
  type: 'gold' | 'platinum' | 'recliner';
  status: 'available' | 'held' | 'booked' | 'blocked';
}

@Component({
  selector: 'app-seat-layout',
  standalone: true,
  templateUrl: './seat-layout.component.html',
  styleUrl: './seat-layout.component.scss',
})
export class SeatLayoutComponent {
  @Input() set seatMap(value: BackendSeat[] | null) {
    this.seats.set(
      (value ?? []).map((seat) => ({
        id: seat.seat,
        type: seat.type,
        status: seat.status,
      })),
    );
    this.selectedSeats.set([]);
    this.seatsChange.emit([]);
  }

  @Input() prices: PriceTier[] | undefined;
  @Output() seatsChange = new EventEmitter<string[]>();

  protected readonly seats = signal<Seat[]>([]);
  protected readonly selectedSeats = signal<string[]>([]);

  protected toggleSeat(seat: Seat): void {
    if (seat.status !== 'available') {
      return;
    }

    this.selectedSeats.update((seats) =>
      seats.includes(seat.id) ? seats.filter((id) => id !== seat.id) : [...seats, seat.id],
    );
    this.seatsChange.emit(this.selectedSeats());
  }

  protected isSelected(seat: Seat): boolean {
    return this.selectedSeats().includes(seat.id);
  }

  protected priceFor(seatType: string): number {
    return this.prices?.find((price) => price.seatType === seatType)?.price ?? 0;
  }
}
