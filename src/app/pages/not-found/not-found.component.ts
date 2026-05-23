import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="not-found">
      <h1>Page not found</h1>
      <p>The show you are looking for is not on this screen.</p>
      <a routerLink="/">Go home</a>
    </section>
  `,
  styles: [
    `
      .not-found {
        display: grid;
        gap: 14px;
        justify-items: start;
        padding: 56px;
      }

      h1,
      p {
        margin: 0;
      }

      p {
        color: var(--muted);
      }

      a {
        color: var(--accent);
        font-weight: 900;
      }
    `,
  ],
})
export class NotFoundComponent {}
