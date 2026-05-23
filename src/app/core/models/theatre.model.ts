export interface ShowTime {
  id: string;
  showId?: string;
  startsAt: string;
  rawStartsAt?: string;
  screen: string;
  price: number;
  prices?: PriceTier[];
  filling: 'Fast filling' | 'Available' | 'Almost full';
}

export interface Theatre {
  id: string;
  name: string;
  city?: string;
  area: string;
  distanceKm: number;
  amenities: string[];
  showTimes: ShowTime[];
}

export interface PriceTier {
  seatType: 'gold' | 'platinum' | 'recliner';
  price: number;
}

export interface BackendTheater {
  _id: string;
  name: string;
  city: string;
  address: string;
  facilities: string[];
  screens?: Array<{ name: string; seats: BackendSeat[] }>;
}

export interface BackendShow {
  _id: string;
  movie: string | {
    _id: string;
    title: string;
    posterUrl?: string;
    language: string;
    durationMinutes: number;
    certificate: string;
  };
  theater: BackendTheater;
  screenName: string;
  startsAt: string;
  endsAt: string;
  prices: PriceTier[];
  status: 'scheduled' | 'running' | 'completed' | 'cancelled';
}

export interface BackendSeat {
  seat: string;
  row: string;
  number: number;
  type: 'gold' | 'platinum' | 'recliner';
  category: 'gold' | 'platinum' | 'recliner';
  isActive: boolean;
  status: 'available' | 'held' | 'booked' | 'blocked';
}
