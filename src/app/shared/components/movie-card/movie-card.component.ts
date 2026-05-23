import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Movie } from '../../../core/models/movie.model';
import { DurationPipe } from '../../pipes/duration.pipe';

@Component({
  selector: 'app-movie-card',
  standalone: true,
  imports: [DurationPipe, RouterLink],
  templateUrl: './movie-card.component.html',
  styleUrl: './movie-card.component.scss',
})
export class MovieCardComponent {
  @Input({ required: true }) movie!: Movie;
}
